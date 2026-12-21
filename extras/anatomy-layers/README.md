# Anatomy layers (parked)

The layered figure from the Movement Self-Check, with the Skin / Muscle / Bone slider still on.
It was taken off the live page (skin only for now) and kept here to reuse in another project.

- `engine.js`: the figure. Side view (`FIG.make`, `FIG.pose`) and back view (`FIG.BACK`).
  Every body part is drawn in layers: skin, bone, tendons, muscle, outline.
  `FIG.roles` tints muscles: orange working, gray steadying, blue stretching.
- `tests.js`: the moves (poses, picture choices, muscle roles).
- `app.js`: the page, including the layer slider.
- `demo-with-layers.html`: everything built into one page. Open it to see the layers.

To use it somewhere else: copy `engine.js`, add `FIG.DEFS` to the page once, make an `<svg class="fig2">`,
then `FIG.make(svg,false)` and `FIG.pose(figure, FIG.fk(pose))`. The layer CSS is in `shell.html`
(look for `.fig2`). In the live page, `const LAYERS=false` in app.js turns the slider off; set it to true to bring it back.
