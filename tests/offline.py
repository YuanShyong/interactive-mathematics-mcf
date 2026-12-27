"""Optional Playwright smoke test. Run from the project root after building."""
from pathlib import Path
import json
import os
import tempfile

from playwright.sync_api import sync_playwright


def check(browser, destination):
    page = browser.new_page(viewport={"width": 1366, "height": 810})
    page.context.set_offline(True)
    page.set_default_timeout(75000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("dialog", lambda dialog: dialog.accept("Comparison"))
    page.goto(Path("mcf/index.html").resolve().as_uri())
    click, evaluate = page.click, page.evaluate

    def change(key):
        page.select_option("#model", key)
        page.wait_for_function("key => m.id === key && $('busy').hidden", arg=key)

    assert page.is_visible("#motionText")
    assert page.locator("#motionText .equationLine .katex").count() == 2
    active_note = "#pages article:not([hidden])"
    click("#introArea")
    assert evaluate("page===1") and "Cauchy" in page.inner_text(active_note)
    page.keyboard.press("Escape")
    page.wait_for_selector("#goMesh:enabled")
    assert not page.locator("#meshLines").count()
    globe = page.locator("#globe")
    old = globe.evaluate('node=>node.toDataURL()')
    click("#fieldToggle")
    assert evaluate("vectors && $('fieldToggle').getAttribute('aria-pressed')==='true'")
    assert old != globe.evaluate('node=>node.toDataURL()')
    assert evaluate("result.frames[0].H.some(x=>x>0) && result.frames[0].H.some(x=>x<0)")
    click("#goMesh")
    page.wait_for_function("idx>2")
    click("#goMesh")
    assert evaluate("idx>2 && vectors")
    page.locator("#meshTime").fill("120")
    assert evaluate("idx===120 && result.frames[idx].area<result.area0")
    box = globe.bounding_box()
    x,y = box['x'] + box['width']/2, box['y'] + box['height']/2
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x+70,y+24,steps=4)
    page.mouse.up()
    assert evaluate("vectors && yaw>0")
    click("#resetView")
    click("#rewind")
    assert globe.evaluate('node=>node.toDataURL()') != old
    click("#fieldToggle")
    assert evaluate('!vectors && idx===0 && selection===result.startPoint && yaw===-.53 && pitch===.15')
    assert globe.evaluate('node=>node.toDataURL()') == old
    click("#help")
    assert page.locator(".notebar button").last.inner_text() == "References"
    page.locator(".notebar button").last.click()
    links = page.locator(".bibliography a").evaluate_all("links=>links.map(a=>a.href)")
    assert len(set(links))==len(links)==14
    assert sum(url.startswith("https://doi.org/") for url in links)==8
    assert sum(url.startswith("https://arxiv.org/abs/") for url in links)==6
    assert page.is_disabled("#nextNote")
    page.keyboard.press("ArrowLeft")
    assert evaluate("page===7")
    click("#nextNote")
    assert page.is_visible("article.bibliography")
    assert evaluate("!document.querySelector('.texError')")
    page.keyboard.press("Escape")
    page.keyboard.press("PageDown")
    click("#tube")
    assert page.is_visible("#pinch [data-slot=tour-neck]")
    assert page.is_visible("#pinch [data-slot=tour-cylinder-law] .katex")
    assert not page.is_visible("#pinch [data-slot=tour-sphere-law]")
    click("#introCurvature")
    assert evaluate("page===2") and "diffusion" in page.inner_text(active_note)
    page.keyboard.press("Escape")
    click("#runExact")
    page.wait_for_function("Number($('clock').value)>0")
    click("#resetExact")
    page.locator("#clock").fill("500")
    assert float(page.inner_text("#radius")) == .1
    assert float(page.inner_text("#magnitude")) == 10
    click("#ball")
    assert float(page.inner_text("#magnitude")) == 20
    page.keyboard.press("PageDown")
    assert page.is_visible("#modelLead")
    for family in ("shrink", "translate", "expand", "oval"):
        click(f"#familyPick [data-f={family}]")
        assert page.is_visible(f"#watch [data-which={family}] strong")
        assert page.locator("#watch p:visible").count() == 1
    click("#fNotes")
    assert evaluate("page===6") and "Eternal" in page.inner_text(active_note)
    assert page.locator(active_note + " .katex .mtable").count()
    page.keyboard.press("Escape")
    page.keyboard.press("PageDown")
    assert page.locator("#story a").count()
    click("#editStory")
    click("#newResult")
    page.fill("#tabTitle", "Test entry")
    page.locator("#paper .chunk").nth(1).click()
    page.fill("#sourceText", "What happens to $H$?")
    page.locator("#paper .chunk").last.click()
    page.fill("#sourceURL", "https://arxiv.org/abs/2612.28756")
    click("#presentNow")
    assert page.is_visible("#story .katex")
    assert page.locator("#story a").first.get_attribute("href").endswith("2612.28756")
    click("#labSwitch")
    page.wait_for_function("!!$('baseQ').textContent")
    click("#cycle")
    page.wait_for_function("a.i === 1")
    assert evaluate("s === -1 && cycleId !== null")
    click("#play")
    page.wait_for_function("playing && s > -1")
    assert evaluate("cycleId === null")
    click("#play")
    click('[data-s="-1"]')
    click("#howto")
    assert page.locator("#qLaw .katex").count()
    page.keyboard.press("Escape")
    for panel in ["lawPanel", "ratePanel", "analysisPanel"]:
        click("#" + panel + " summary")
    click("#growthNotes")
    assert evaluate("page === 7 && !document.querySelector('.texError')")
    page.keyboard.press("Escape")
    click("#lawNotes")
    page.keyboard.press("Escape")
    page.wait_for_function("series.every(Boolean)")
    assert evaluate("rateRun.T > run.frames.at(-1).t && !rateRun.exact")
    for name in ["none", "sphere", "grim", "cylinder", "bowl"]:
        page.select_option("#reference", name)
        assert evaluate("localTest.key") == name
        assert evaluate("localTest.r.fit >= 0")
    click("#space")
    assert not page.is_visible("#refBox")
    click("#back")
    click("#sec")
    click("#editTalk")
    click("#newShot")
    with page.expect_download() as download:
        click("#saveHTML")
    out = destination / "talk.html"
    download.value.save_as(out)
    with page.expect_download() as download:
        click("#saveData")
    data = destination / "talk.json"
    download.value.save_as(data)
    assert json.loads(data.read_text())["views"][-1]["ref"] == "bowl"
    click("#presentNow")
    page.goto(out.as_uri())
    assert "Test entry" in page.locator("#papers button").first.text_content()
    assert page.locator("#story .katex").count()
    # Restore while the default solver may still be running.
    click("#labSwitch")
    page.select_option("#marks", "0")
    page.wait_for_function("$('busy').hidden && $('reference').value === 'bowl' && $('ratePanel').open")
    assert evaluate("$('lawPanel').open && $('analysisPanel').open && s === -1")
    change("circle")
    assert evaluate("rateRun.T === .5 && localTest.r.law < .001")
    assert evaluate("Math.abs((.5-a.t)*a.q*a.q-.5)<.001")
    click("#refine")
    page.wait_for_function("!!now.fine")
    assert evaluate("now.fine.d < .001 && now.fine.delta < .0001")
    change("oval")
    assert evaluate("rateRun.T === 0 && localTest.r.law < .00001")
    page.locator("#scales button").last.click()
    page.select_option("#reference", "cylinder")
    assert evaluate("localTest.r.law < .002")
    click("#ratePanel summary")
    page.set_viewport_size({"width": 390, "height": 844})
    assert evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.set_viewport_size({"width": 1366, "height": 810})
    for name in ["eight", "torus", "multi"]:
        change(name)
    assert evaluate("rateRun.T === undefined")
    click("#edit")
    page.select_option("#kind", "prod")
    page.fill("#x", "cos(u)")
    page.fill("#y", "sin(u)")
    click("#apply")
    page.wait_for_function("m.id === 'custom'")
    assert evaluate("!rateRun.exact && Math.abs(rateRun.T - .5) < .0001")
    assert not errors, errors
    print("PASS offline Chromium, vector field, bibliography, both playback modes, notes, all models, refinement and saved view")


with sync_playwright() as playwright, tempfile.TemporaryDirectory() as directory:
    chromium = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    try:
        check(chromium, Path(directory))
    finally:
        chromium.close()
