# interactive-mathematics-mcf

## Mean curvature flow

Open **mcf/index.html** in a modern desktop browser. This English edition includes the editor, solver, LaTeX renderer and fonts. Only reference links need a network connection. No upload or sign-in is required.

### Editing a talk

1. Select **Edit talk**. In **Methods & limits**, select **Edit page** to start at the current chapter. Double-click a note or a fixed title to edit it directly.
2. Select a block in the center and type in the right-hand panel. Insert inline math with dollar signs, for example `$H=2/R$`. Equation blocks take plain LaTeX without delimiters. KaTeX supports a subset of LaTeX. Invalid expressions are flagged before presenting or exporting. Check the mathematics yourself.
3. Add pages or blocks in Lecture notes. Drag by the dotted handle or use the arrow buttons. The first seven pages are navigation targets and cannot be deleted. Simulation panels have fixed positions. Their titles, explanatory prompts, captions and main formulas can be edited. Computed readings and model equations remain tied to the solver.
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
