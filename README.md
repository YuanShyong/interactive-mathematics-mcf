# What is mean curvature flow?

An interactive introduction to mean curvature flow, designed together by **Yuan Shyong Ooi** and **GPT Astra 6.3**.

[Open the interactive presentation](https://yuanshyong.github.io/interactive-mathematics-mcf/)

Rotate a surface to see which way it moves, watch a sphere collapse, and zoom in on a singularity. The four chapters are designed for live talks and self-guided exploration.

## Running offline

Open **mcf/index.html** in a modern desktop browser. This English edition includes the editor, solver, LaTeX renderer and fonts. Only reference links need a network connection. No upload or sign-in is required.

### Presenting the introduction

Use Page Down and Page Up or the four chapter buttons. The introduction draws on [Tom Ilmanen’s lectures](https://arxiv.org/abs/2601.21952).

1. **Motion** asks how to decrease area. Follow a dent as it moves outward and check the first variation.
2. **Singularities** asks how a smoothing flow can develop unbounded curvature. Compare a whole sphere collapsing with the cylindrical model of a neck pinch.
3. **Special solutions** compares a fixed singular point with a moving tip. The expander illustrates evolution from a corner. The Angenent oval shows how an ancient solution can change shape.
4. **Results** asks which models occur and what changes for immersed surfaces.

Open **Methods & limits** for the derivations and references. **Analysis ↗** opens the full numerical tools. **← Introduction** returns to the last chapter.

In **Results**, select **Edit result** or choose **Edit talk → New result**. Give the entry a short menu name. Enter a date and publication status, a question, the conclusion with its assumptions, why it matters and an HTTPS paper link. Choose **Present** to review it, then **Export HTML** for an offline copy and **Save JSON** for the next update. New entries appear first. The list is curated manually. Export does not publish to GitHub.

Schema 5 keeps entries in `results` and supports backups from versions 1–4. The editor adds the new lecture blocks and refreshes earlier default wording only where the text still matches. It keeps your edited questions, notes and results.

**Curvature vectors** in Motion displays the projected normal velocity at a subset of mesh vertices. Click a point for its speed in three dimensions. A short arrow can mean the point is moving almost straight toward you. The initial radial graph has 18 bumps and dents. The earlier mesh toggle has been retired.

**Methods & limits → References** always comes last, including after adding a chapter. It groups the reading list by topic and includes links from Results automatically. Edit a result to update its citation. The supplied links were checked on 26 December 2026. They use journal DOIs where available and unversioned arXiv links for preprints and lecture notes.

### Editing a talk

1. Select **Edit talk**. In **Methods & limits**, select **Edit page** to start at the current chapter. Double-click a note or a fixed title to edit it directly.
2. Select a block in the center and type in the right-hand panel. Insert inline math with dollar signs, for example `$H=2/R$`. Equation blocks take plain LaTeX without delimiters. KaTeX supports a subset of LaTeX. Invalid expressions are flagged before presenting or exporting. Check the mathematics yourself.
3. Add pages or blocks in Lecture notes. Drag by the dotted handle or use the arrow buttons. The first eight pages are navigation targets and cannot be deleted. Simulation panels have fixed positions. Their titles, explanatory prompts, captions and main formulas can be edited. Computed readings and model equations remain tied to the solver.
4. Use **Present** to view the selected section. Escape closes the editor after validation. **Undo** and **Redo** work during the current session.
5. To return to a particular experiment, pause it, select **Edit talk**, then **Save current view**. Use **Saved views** at the top to replay. A bookmark stores camera and time settings, the selected vertex or model and basepoint, and the view mode. It does not embed simulation arrays or the optional refinement run. Changing models may require a fresh solve.

### Keeping your work

- **Export HTML** downloads an independent editable copy with the current content and saved views. This does not overwrite the file you opened.
- **Save JSON** backs up the editable project without the numerical code. Use **Import JSON** on compatible future releases, then export a new HTML. Import replaces the working content and is undoable. Incompatible schemas are rejected. Keep backups when upgrading.
- Browser drafts are best effort. File origins, private windows, cleared storage and browser settings can prevent restoration. A draft prompt offers a choice on reopening. Keep a downloaded copy for a real talk.
- Treat exported HTML and JSON as private if they contain unpublished material. Distribution includes all editable content.

### Development

The ready-to-use file is tracked. To rebuild it, run these commands from the project root with Node.js 20 or newer, npm and Python 3.10 or newer installed.

```sh
npm ci --ignore-scripts
python3 build.py
npm test
```

- `editor/` contains the editor layout, styles, content validation and persistence.
- `mcf/src/content.json` is the starting document. Preserve IDs and add migrations before changing required keys or the schema.
- `mcf/src/adapter.js` connects the presentation to the MCF viewer. The two kernels implement evolution and diagnostics independently of the content.
- `tests/check.cjs` runs scripted DOM checks with mocked browser services and independent numerical regression checks. It does not verify rendered pixels or prove convergence.
- Opening and editing the built file does not rewrite the source tree. To incorporate saved content in a new build, validate the JSON via Import JSON first and retain a backup of the original source document.

The closed mesh demonstration ends at t = 0.20. Entropy and rescaling use separate rotational and product examples. Finite time windows do not establish a singularity type or convergence to an ancient solution.

KaTeX 0.16.25 is bundled under its MIT license. Its notice is embedded in the generated file.

### Solitons and ancient flow

Open **03 → Two limits**. At a fixed rescaled time, move from **Same** to **Separate** to **Far apart**. The solid Angenent oval sections are centered at the right tip of each base slice. The dashed profiles show a translator on the left and a shrinking cylinder on the right. Rewind and play to compare motion across the interval. The horizontal gap uses only a local part of each right branch.

The past tip limit has bounded curvature scale. The finite-time extinction is Type I. The expander illustrates a forward evolution from a wedge. Use **Ancient oval** to see a changing aspect ratio and **Why these limits?** for derivations and references. Switch to **3D surface** to rotate both product surfaces together.

Version 2 imports version 1 project JSON by inserting the Solitons page after the six previous core pages. Export a JSON backup from the earlier HTML before switching versions. Browser-only drafts do not move between files.

### Working with chapter 02

Choose **Shrinking cylinder**, set s to −1 and select **Play scales**. This uses only basepoints with enough history and keeps s fixed. **Play time** instead holds one basepoint fixed. The left plot automatically fits the original slice, including a physical scale bar and a dashed outline at the base time. The cyan curve on the right is the selected rescaling. **Blow-down** needs negative time and **Local 3D** supports dragging.

Select an information button for definitions and limitations. **Research diagnostics** opens the entropy history, mesh comparison and table of basepoints. Adjacent-scale gaps and coarse–fine gaps measure different changes. Save a view to retain the open panel and the selected rescaling.

### Local geometry and curvature growth

In **Profiles**, set **Reference** to a cylinder, sphere, grim reaper cylinder or bowl translator. The last two move with speeds 1 and √2 in the rescaled coordinates. All four have curvature norm 1 at the selected origin at time zero. Alignment follows the negative curvature vector of the generating curve at the basepoint. It stays fixed as the rescaled time changes. Near inflections or branch switches, check the alignment manually. The numerical bowl is shown for s ≥ −64.

Open **Soliton comparison** to distinguish a one-way section gap from a surface equation defect. The best constant translation is estimated separately at each time. Check that the velocity as well as the error is consistent over a time interval. Observing one slice does not establish convergence to any soliton.

**Curvature growth** covers the whole physical run. The selected marker belongs to the base time, independent of s. The unit cylinder and the exact oval have known extinction times. Other examples may show a model-dependent extrapolation. We fit inverse squared curvature against time on three final windows with peak factors 1.5, 2 and 3. A tail needs at least ten frames per window, negative regression slope, coefficient of determination at least 0.98, a future zero, acceptable mesh resolution and a spread at most half the estimated remaining time. These heuristics do not bound the true singular time. The displayed envelope varies the extrapolation at fixed physical times. If the tail fails the checks, the charts switch to physical time and the T-free inverse secants. The final snapshot is never used as a singular time.

See **Methods & limits → Growth & solitons** for the mathematical definitions and limitations. Version 3 imports versions 1 and 2 by inserting the new notes before any additional user pages. The viewer can recognize the previous starter's draft in the same browser storage. Use Save JSON to transfer work across devices or local file paths.

### Verification

The numerical tests in `tests/analysis.cjs` cover the radial ODE and its step refinement, translator velocities, shrinking benchmarks, the rotational area quadrature and extrapolation guards. To test the built HTML with the network disabled, install Python Playwright and its Chromium distribution and run `python3 tests/offline.py`. To use a local Chromium binary, set `CHROMIUM_PATH` to its executable. The test creates only temporary downloads and checks the saved view after reopening the exported HTML.
