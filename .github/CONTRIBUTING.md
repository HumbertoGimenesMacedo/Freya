# Contributing to Freya

Thank you for your interest. This guide shows how to report a problem, suggest an example and work on the code.

## Report a problem or suggest an example

Use the [issue forms](https://github.com/HumbertoGimenesMacedo/Freya/issues/new/choose):

- **Report a problem**, for something that doesn't work or looks wrong.
- **Suggest an example or an improvement**, for a new function, a new series or a feature for teaching.

When the problem is in an example, paste the page address: it ends with the name of the example, such as `#legendre-degrau`.

## Run it locally

You need [Node.js](https://nodejs.org/) 22.12 or newer.

```sh
npm install
npm run dev      # local server at http://localhost:5173 that reloads on every change
npm test         # tests (Vitest)
npm run build    # type check, then the site in dist/
```

## Code layout

The code follows the model–view–controller pattern described in the [README](../README.md#architecture-model-view-and-controller):

- `src/modelo/` (model) only computes. It imports nothing from the view or the controller.
- `src/visao/` (view) only draws what it receives in the scene.
- `src/controlador/` (controller) holds the state, handles the gestures and runs the animation.

Names and comments in the code are in Portuguese.

## Add an example

1. In `src/modelo/exemplos.ts`, add an object to the list of the series, with:
   - `id`, which is also the address of the example (`#id`);
   - `nome` and `nomeEn`, the button text in Portuguese and in English;
   - `icone`, the button icon, drawn in a 28 × 16 box;
   - `trechos`, the piecewise function on the interval of the series;
   - `exato`, the exact formula of the coefficients.
2. In `src/modelo/exemplos-tex.ts`, write the function (`f`) and the coefficients (`c`) in LaTeX.
3. Run `npm test`. The tests compare the coefficients computed by quadrature with the exact formula up to $`n=60`$.
4. Check the example with `npm run dev` on a computer and, if you can, on a phone.

## LaTeX

All the mathematical text on the page is LaTeX, rendered at build time by the plugin `tex/plugin-tex.ts`:

- in `index.html`, `<tex>…</tex>` for inline formulas and `<texd>…</texd>` for display formulas;
- in the plots and readouts, the labels live in `tex/rotulos.ts`.

The build stops with an error if a formula has a LaTeX error. Write sines as `\sin`: the plugin renders them as sen on the Portuguese page.

The display formulas of the README are SVG images, typeset with the same MathJax and font. To change one, edit it in `tex/formulas-readme.mjs` and run `npm run readme:formulas`, which writes the light and dark versions to `.github/formulas/`. Inline math in the README stays as GitHub math; GitHub rejects some macros, such as `\operatorname`.

## Text in two languages

Page text comes in pairs, `<span lang="pt">…</span><span lang="en">…</span>`, and the page shows the one in its language. Accessible labels use `data-aria-pt` and `data-aria-en`, and tooltips `data-title-pt` and `data-title-en`. Text written by the program lives in `src/visao/idioma.ts`.

## Pull requests

- Open the pull request against `main`. The workflow runs the tests and the build on every pull request.
- Describe what changed and, if the change shows on screen, attach a screenshot.
- Keep one topic per pull request.
