<div align="center">

# Freya

**Generalized Fourier series, one term at a time.**

Fourier, Fourier–Legendre and Fourier–Bessel series, and the sampling theorem, right in the browser: on a computer, a tablet or a phone, in English or Portuguese, with nothing to install.

[![Tests and deploy](https://github.com/HumbertoGimenesMacedo/Freya/actions/workflows/pages.yml/badge.svg)](https://github.com/HumbertoGimenesMacedo/Freya/actions/workflows/pages.yml)
[![Paper: DOI 10.33448/rsd-v12i2.40312](https://img.shields.io/badge/paper-10.33448%2Frsd--v12i2.40312-1f4fbf)](https://doi.org/10.33448/rsd-v12i2.40312)
[![License: MIT](https://img.shields.io/badge/license-MIT-5b6271)](LICENSE)

### [Open Freya](https://humbertogimenesmacedo.github.io/Freya/)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/images/freya-dark.gif">
  <img src=".github/images/freya-light.gif" alt="Freya adding up the Fourier series of the square wave one term at a time, from N = 0 to N = 24: the partial sum, in blue, approaches f(x), the error curve, in orange, shrinks, and the spectrum on the right marks in blue the terms already added.">
</picture>

## What you can do

- **Watch a series converge.** Pick a series and one of its four examples, then move $`N`$ from 0 to 60 or press play to add one term at a time.
- **See the error.** The box in the legend turns on the error curve $`f(x)-S_N(x)`$, in orange. Next to it, the legend shows the norm of the error in the space of the series, in scientific notation.
- **Read the spectrum.** For the Fourier series, switch between the one-sided spectrum ($`A_n`$, $`\varphi_n`$) and the two-sided one ($`\lvert c_n\rvert`$, $`\arg\,c_n`$), between magnitude and phase, and between linear and log scales. For the other two series, the lower plot shows the coefficients $`c_n`$. Tap or drag on it to pick $`N`$.
- **Turn the sum around in 3D.** Every term gets its own plane behind $`S_N(x)`$, with one stem per term on the wall. Drag to turn the scene and scroll or pinch to zoom (see [3D view](#3d-view)).
- **Sample a signal.** The **Sampling** tab shows the sampling theorem, the Nyquist rate and aliasing (see [Sampling](#sampling)).
- **Follow the formulas.** The **Formulas** panel has the function, the partial sum, the coefficients and the error, with the exact coefficients of each example. Hover over a formula, or tap it, and the plot highlights what it describes.
- **Switch languages.** The **PT | EN** switch at the top changes the whole page, numbers included: decimal point in English, decimal comma in Portuguese. The choice is remembered.
- **Share an example.** Each example has its own address, such as [`#legendre-degrau`](https://humbertogimenesmacedo.github.io/Freya/#legendre-degrau) or [`#bessel-degrau`](https://humbertogimenesmacedo.github.io/Freya/#bessel-degrau); the sampling tab is at [`#amostragem`](https://humbertogimenesmacedo.github.io/Freya/#amostragem).

The plots fill the width and rearrange with the screen. On a laptop, where height is short, the spectrum moves to a column on the right; on wide screens, the formulas open beside the plots, and on phones they slide over the page. Dark mode follows the device, and all the mathematics on screen, axis numbers included, is LaTeX.

| Series | Interval | Basis | Examples |
| :-- | :-- | :-- | :-- |
| Fourier | $`({-\pi},\pi)`$ | $`1,\ \cos(nx),\ \sin(nx)`$ | square wave, sawtooth, triangle wave, pulse |
| Fourier–⁠Legendre | $`({-1},1)`$ | $`P_n(x)`$ | step, line, absolute value, pulse |
| Fourier–⁠Bessel | $`(0,1)`$, weight $`x`$ | $`J_0(\alpha_n x)`$ | constant, parabola $`1-x^2`$, step, quadratic $`x^2`$ |

<table>
  <tr>
    <td width="33%" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset=".github/images/phone-fourier-dark.png">
        <img width="270" src=".github/images/phone-fourier-light.png" alt="Phone: Fourier series of the sawtooth with N = 10 and the two-sided magnitude spectrum of c_n.">
      </picture>
      <br><sub>Fourier: sawtooth, two-sided spectrum</sub>
    </td>
    <td width="33%" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset=".github/images/phone-legendre-dark.png">
        <img width="270" src=".github/images/phone-legendre-light.png" alt="Phone: Fourier–Legendre series of the absolute value with N = 4 and the coefficients on a log scale.">
      </picture>
      <br><sub>Fourier–Legendre: absolute value</sub>
    </td>
    <td width="33%" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset=".github/images/phone-bessel-dark.png">
        <img width="270" src=".github/images/phone-bessel-light.png" alt="Phone: Fourier–Bessel series of the step with N = 12 and the coefficients on a log scale.">
      </picture>
      <br><sub>Fourier–Bessel: step</sub>
    </td>
  </tr>
</table>

## 3D view

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/images/freya-3d-dark.gif">
  <img src=".github/images/freya-3d-light.gif" alt="The 3D view of the square wave with N = 9: the plot turns from flat into the waterfall of terms, with one stem per term on the wall; the scene turns under the pointer, is seen from the side, where only the stems of the spectrum remain, zooms in on the wall, pans, and returns to the flat plot.">
</picture>

Each term of the sum sits in its own plane, lined up by the index $`n`$: $`A_n\cos(nx+\varphi_n)`$ for the Fourier series, $`c_n\,P_n(x)`$ for Fourier–Legendre and $`c_n\,J_0(\alpha_n x)`$ for Fourier–Bessel. The partial sum $`S_N(x)`$ stays in front, and the terms further back are drawn thinner and lighter. On the wall to the right, each term has a stem as tall as its amplitude, so from the side, at 90°, the curves fade out and only the spectrum remains. The **Grid** box adds the zero line of each plane. It starts off, which keeps the waterfall clean and leaves the plane of a zero term empty, as in the spectrum.

The scene turns as if it were in your hand: drag right and the front moves right, drag down and the top comes forward. While you drag, the scale stays put; when you let go, the frame settles on the new angle.

| | Mouse or trackpad | Touch screen | Keyboard |
| :-- | :-- | :-- | :-- |
| Turn | drag | one finger | arrow keys |
| Zoom | wheel or pinch | pinch | <kbd>+</kbd> <kbd>−</kbd> |
| Pan, when zoomed | <kbd>Shift</kbd> + drag, or right-drag | two fingers | <kbd>Shift</kbd> + arrows |
| Zoom in at a point, or back out | double-click | double-tap | <kbd>0</kbd> backs out |
| Back to the waterfall | **Waterfall** | **Waterfall** | <kbd>Home</kbd> |

The wheel and the pinch zoom around the pointer, up to 6×, and the keys work once the plot has focus. While zoomed, the frame holds still as you turn the scene or change $`N`$, so the part you zoomed in on doesn't run away. Panning stops at the edge of the box, so the scene never leaves the view. The **Waterfall** and **Side view** buttons, and the switch back to 2D, undo the zoom smoothly. In a short window, where the page scrolls, the wheel keeps scrolling the page and <kbd>Ctrl</kbd> + wheel zooms, so the plot never traps the scroll.

The switch from the flat plot to 3D is one continuous rotation: with the camera head-on, the 3D view coincides with the flat plot. On a landscape screen, the spectrum folds away in 3D and the plot takes the full height.

## Sampling

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/images/sampling-dark.gif">
  <img src=".github/images/sampling-light.gif" alt="The Sampling tab at the three rates of the abstract. At f_s = 4W and f_s = 2W, the sum of the interpolation formula, in blue, gives back the cosine g(t), and in the spectrum the copies stay outside the band |f| < f_s/2. At f_s = 3W/2, two copies enter the band, in orange, and the sum, also in orange, gives a 5 Hz cosine.">
</picture>

The **Sampling** tab follows the authors' abstract presented at the XL CNMAC[^cnmac], in its notation. The signal is the cosine $`g(t)=\cos(2\pi Wt)`$ with $`W=10`$ Hz, which is band-limited: $`G(f)=0`$ for $`\lvert f\rvert>W`$. Sampling with period $`T_s`$, at the rate $`f_s=1/T_s`$, keeps only the values $`g(nT_s)`$, and the spectrum of the sampled signal repeats $`G(f)`$ every $`f_s`$:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/formulas/sampled-spectrum-dark.svg">
    <img src=".github/formulas/sampled-spectrum-light.svg" alt="G_δ(f) = f_s Σ_{n=−∞}^{∞} G(f − n f_s).">
  </picture>
</p>

When $`f_s>2W`$, the Nyquist rate, the copies don't overlap. The copy $`n=0`$ is then the only one in the band $`\lvert f\rvert<f_s/2`$, and the interpolation formula gives the signal back:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/formulas/interpolation-dark.svg">
    <img src=".github/formulas/interpolation-light.svg" alt="g(t) = Σ_{n=−∞}^{∞} g(nT_s) sinc(t/T_s − n), where sinc(θ) = sin(πθ)/(πθ).">
  </picture>
</p>

Below the Nyquist rate, copies with $`n\neq 0`$ fall into the band, and the same sum returns a slower cosine. That is aliasing.

- **Choose the rate.** Move $`f_s`$ from 5 to 50 Hz on the slider, or press play to sweep it down to 5 Hz.
- **Compare the abstract's rates.** The buttons at the top jump to $`f_s=4W`$, where the sum gives back $`g(t)`$; to $`f_s=2W`$, the Nyquist rate itself; and to $`f_s=3W/2`$, where the sum returns $`\cos(2\pi\cdot 5\,t)`$.
- **Read the spectrum.** The lower plot shows the impulses of $`T_s\,G_\delta(f)`$: those of $`G(f)`$ in graphite, the copies in blue and, in orange, the copies that fall into the band. The legend says on which side of the Nyquist rate $`f_s`$ lies, and the sentence below the plot says what the sum returns.

In the formulas panel, the tab has equations (1) to (6) of the abstract, with the same numbers.

## The mathematics

In each series, $`f`$ is approximated by the partial sum $`S_N`$ in an orthogonal basis of an inner product space. The coefficients are the projections of $`f`$ onto the functions of the basis.

### Fourier series

In $`L^2({-\pi},\pi)`$, with the trigonometric basis $`1,\ \cos(nx),\ \sin(nx)`$,

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/formulas/fourier-sum-dark.svg">
    <img src=".github/formulas/fourier-sum-light.svg" alt="S_N(x) = a_0/2 + Σ_{n=1}^{N} (a_n cos(nx) + b_n sin(nx)) = Σ_{n=−N}^{N} c_n e^{inx},">
  </picture>
</p>

with the coefficients

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/formulas/fourier-coefficients-dark.svg">
    <img src=".github/formulas/fourier-coefficients-light.svg" alt="a_n = (1/π) ∫_{−π}^{π} f(x) cos(nx) dx, b_n = (1/π) ∫_{−π}^{π} f(x) sin(nx) dx, c_n = (1/(2π)) ∫_{−π}^{π} f(x) e^{−inx} dx, so that c_0 = a_0/2 and c_{±n} = (a_n ∓ i b_n)/2 for n ≥ 1.">
  </picture>
</p>

Writing the same sum with phase-shifted cosines gives the one-sided spectrum,

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/formulas/one-sided-spectrum-dark.svg">
    <img src=".github/formulas/one-sided-spectrum-light.svg" alt="S_N(x) = Σ_{n=0}^{N} A_n cos(nx + φ_n), with A_0 = |a_0|/2, A_n = √(a_n² + b_n²) = 2|c_n| for n ≥ 1, and φ_n = arg c_n,">
  </picture>
</p>

and the two-sided spectrum shows $`\lvert c_n\rvert`$ and $`\arg\,c_n`$ for $`-N\leq n\leq N`$, with $`c_{-n}=\overline{c_n}`$.

### Fourier–Legendre series

In $`L^2({-1},1)`$, with the Legendre polynomials $`P_n(x)`$,

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/formulas/legendre-dark.svg">
    <img src=".github/formulas/legendre-light.svg" alt="S_N(x) = Σ_{n=0}^{N} c_n P_n(x), with c_n = ⟨f, P_n⟩ / ⟨P_n, P_n⟩ in L²(−1,1), that is, c_n = ((2n+1)/2) ∫_{−1}^{1} f(x) P_n(x) dx.">
  </picture>
</p>

The polynomials come from the recurrence

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/formulas/legendre-recurrence-dark.svg">
    <img src=".github/formulas/legendre-recurrence-light.svg" alt="(n+1) P_{n+1}(x) = (2n+1) x P_n(x) − n P_{n−1}(x),">
  </picture>
</p>

starting from $`P_0(x)=1`$ and $`P_1(x)=x`$.

### Fourier–Bessel series

In $`L^2_x(0,1)`$, with the functions $`J_0(\alpha_n x)`$,

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/formulas/bessel-dark.svg">
    <img src=".github/formulas/bessel-light.svg" alt="S_N(x) = Σ_{n=1}^{N} c_n J_0(α_n x), with c_n = ⟨f, J_0(α_n x)⟩ / ⟨J_0(α_n x), J_0(α_n x)⟩ in L²_x(0,1), that is, c_n = (2/J_1(α_n)²) ∫_0^1 x f(x) J_0(α_n x) dx.">
  </picture>
</p>

Here the inner product carries the weight $`x`$, $`\langle g,h\rangle_{L^2_x(0,1)}=\int_0^1 x\,g(x)\,h(x)\,dx`$, and $`\alpha_1\approx 2.4048`$, $`\alpha_2\approx 5.5201`$, $`\alpha_3\approx 8.6537`$, … are the positive zeros of $`J_0`$.

### The error

By the orthogonality of the basis, the norm of the error follows from the coefficients:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/formulas/error-dark.svg">
    <img src=".github/formulas/error-light.svg" alt="Fourier: ‖f − S_N‖² = ‖f‖² − π (a_0²/2 + Σ_{n=1}^{N} (a_n² + b_n²)) in L²(−π,π). Fourier–Legendre: ‖f − S_N‖² = ‖f‖² − Σ_{n=0}^{N} 2c_n²/(2n+1) in L²(−1,1). Fourier–Bessel: ‖f − S_N‖² = ‖f‖² − Σ_{n=1}^{N} (J_1(α_n)²/2) c_n² in L²_x(0,1).">
  </picture>
</p>

These identities give Freya the norm of the error for every $`N`$ without integrating $`(f(x)-S_N(x))^2`$ again.

## How Freya computes

- **Integrals.** Gauss–Legendre quadrature with 200 nodes on each piece where $`f`$ is given by a single expression. The nodes are the zeros of $`P_{200}`$, found by Newton's method, and the weights are $`w_i=2\,(1-t_i^2)^{-1}\,P_{200}'(t_i)^{-2}`$.
- **Legendre polynomials.** By the recurrence above, at every quadrature node and every point of the plot.
- **Bessel functions.** $`J_0`$ and $`J_1`$ come from the [stdlib](https://github.com/stdlib-js/stdlib) library. The zeros $`\alpha_n`$ come from Newton's method, started from McMahon's asymptotic approximation[^mcmahon].
- **Partial sums.** Accumulated, $`S_N=S_{N-1}+(\text{term }N)`$, on a uniform grid that contains the break points of $`f`$, with about 1.25 points per pixel. During transitions, the next term comes in multiplied by a factor that goes from 0 to 1.
- **Error.** By the identities above, with Kahan's compensated summation[^kahan], which keeps digits from being lost when the norm of the error becomes much smaller than the norm of $`f`$.
- **Interpolation.** The sum of the interpolation formula is cut at 400 samples on each side of the window from 0 to 0.5 s. Since $`\sin(\pi(x-n))=({-1})^n\sin(\pi x)`$ with $`x=f_s t`$, each instant costs a single sine. The truncation error stays in the thousandths; only next to the Nyquist rate, where the series converges slowly, does it approach 1%.
- **Checks.** The tests compare the computed coefficients with the exact formulas of each example, verified with SymPy and mpmath: up to $`n=60`$, the difference stays below $`10^{-12}`$. They compare the error norm with the direct integral of $`(f(x)-S_N(x))^2`$, and the zeros of $`J_0`$ with the values from mpmath, to within $`10^{-11}`$. They also check the orthogonality of the bases, the Gibbs phenomenon (about 9% of the jump) and the convergence to the mean of the one-sided limits at jumps. For sampling, they check that the interpolation returns $`g(t)`$ above the Nyquist rate, the samples themselves at the instants $`nT_s`$ and, with $`f_s=3W/2`$, the cosine $`\cos(2\pi\cdot 5\,t)`$.

## Architecture: model, view and controller

```mermaid
flowchart TD
    gesture(["tap, drag, wheel or keyboard"]) --> C["controller · controlador/<br/>state and animation"]
    C -->|"example and N; sampling rate"| M["model · modelo/<br/>coefficients, partial sums,<br/>errors, spectra, interpolation"]
    M -->|"expansion and samples"| C
    C -->|"scene for each frame"| V["view · visao/<br/>plots, spectra and panels"]
```

The model knows nothing about the screen: it takes a piecewise function, or a sampling rate, and returns numbers. The view draws what it receives and decides nothing; to read the scene, it uses pure functions from the model, such as the spectra. The controllers hold the state (series, example, $`N`$ and spectrum mode; in the other tab, $`f_s`$), run the animation and ask the model only for what is missing. The address decides which tab is open, and the language switch and the formula highlights reach the controllers as page events.

The code is written in Portuguese, so the three folders are `modelo` (model), `visao` (view) and `controlador` (controller).

<details>
<summary><b>Files</b></summary>

```
src/
  modelo/              numbers, knowing nothing about the screen
    quadratura.ts        Gauss–Legendre nodes and weights; piecewise integrals
    expansao.ts          what the three series share; errors from Parseval's identity
    fourier.ts           coefficients a_n and b_n
    legendre.ts          Legendre polynomials and coefficients c_n
    bessel.ts            zeros of J_0 and coefficients c_n
    espectro.ts          one-sided (A_n, φ_n) and two-sided (|c_n|, arg c_n) spectra
    amostragem.ts        f(x) and S_N(x) on the plot grid, for every N
    exemplos.ts          the example functions and their exact coefficients
    exemplos-tex.ts      the formulas of each example, in LaTeX
    nyquist.ts           the sampling theorem: samples, interpolation, spectral copies
  visao/               drawing, deciding nothing
    cena.ts              what the series controller hands over each frame
    cena-amostragem.ts   the same, for the sampling tab
    tela.ts              canvas for the curves and SVG for the LaTeX labels
    grafico.ts           f(x), S_N(x) and the error curve
    grafico3d.ts         the 3D view: one plane per term, stems for the amplitudes
    espectro.ts          spectrum and coefficients, one stem per term
    grafico-amostras.ts  g(t), the samples and the interpolation sum
    espectro-amostrado.ts  the impulses of T_s G_δ(f) and the band |f| < f_s/2
    eixos.ts             axis ticks
    painel.ts            readouts and controls of the series tab
    botoes-exemplos.ts   the example buttons, also written into the page at build time
    painel-amostragem.ts readouts and controls of the sampling tab
    pagina.ts            the tabs, the formulas panel and its contents
    idioma.ts            Portuguese or English: accessible labels and program text
    tex.ts               LaTeX labels and numbers composed from TeX glyphs
  controlador/         gestures, state and animation
    series.ts            the series tab
    amostragem.ts        the sampling tab
    abas.ts              which tab to open, from the address
    notas.ts             the formulas panel, its contents and the highlights
    idioma.ts            the PT | EN switch
    gestos3d.ts          3D gestures: turn, zoom and pan
    zoom.ts              the zoom arithmetic, tested on its own
    animacao.ts          timing functions, tested on its own
tex/                   Vite plugin that renders the LaTeX and the starting example at build time
test/                  tests (Vitest)
```

</details>

## LaTeX without MathJax in the browser

At build time, the plugin [`tex/plugin-tex.ts`](tex/plugin-tex.ts) runs every formula through MathJax 4 with the New Computer Modern font and keeps each glyph only once; formulas and plot labels reuse the glyphs with `<use>`. The numbers that change with $`N`$ or $`f_s`$ are composed in the browser from the glyphs of the digits, the decimal point or comma, and the minus sign. Each formula with a sine is rendered twice, since Portuguese writes it as sen. The display formulas of this README come from the same MathJax and font, through [`tex/formulas-readme.mjs`](tex/formulas-readme.mjs), so they look the same on every system. The whole site transfers about 130 KB compressed, fonts included, and depends on no outside service. Body text uses the same family as LaTeX, Computer Modern.

## Run it locally

You need [Node.js](https://nodejs.org/) 22.12 or newer.

```sh
npm install
npm run dev      # local server that reloads on every change
npm test         # tests
npm run build    # type check, then the site in dist/
npm run readme:formulas   # the display formulas of this README, as SVG images
```

The workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) runs the tests and the build on every pull request and, on every push to `main`, publishes the site on GitHub Pages.

## How to cite

Freya began as a MATLAB tool, presented in this paper:

> Macedo, H. G., de Oliveira, V. K., Gomes, A. K. F., & Fernandes, F. C. R. (2023). Freya: An educational MATLAB GUI-based tool for generalized Fourier series. *Research, Society and Development*, *12*(2), e28712240312. https://doi.org/10.33448/rsd-v12i2.40312

The Sampling tab follows this abstract:

> Macedo, H. G., de Oliveira, V. K., & Gomes, A. K. F. (2021). Teorema da amostragem na reconstrução de sinais de tempo contínuo [The sampling theorem in the reconstruction of continuous-time signals]. *Proceeding Series of the Brazilian Society of Computational and Applied Mathematics*, *8*(1), 010304. Presented at the XL CNMAC. https://proceedings.sbmac.org.br/sbmac/article/view/133934

<details>
<summary><b>BibTeX</b></summary>

```bibtex
@article{Macedo2023Freya,
  author  = {Macedo, Humberto Gimenes and
             de Oliveira, Virginia Klausner and
             Gomes, Anna Karina Fontes and
             Fernandes, Francisco Carlos Rocha},
  title   = {Freya: An educational {MATLAB} {GUI}-based tool for generalized {Fourier} series},
  journal = {Research, Society and Development},
  volume  = {12},
  number  = {2},
  pages   = {e28712240312},
  year    = {2023},
  doi     = {10.33448/rsd-v12i2.40312},
  url     = {https://rsdjournal.org/index.php/rsd/article/view/40312}
}

@inproceedings{Macedo2021Sampling,
  author    = {Macedo, Humberto Gimenes and
               de Oliveira, Virginia Klausner and
               Gomes, Anna Karina Fontes},
  title     = {Teorema da amostragem na reconstru{\c{c}}{\~{a}}o de sinais de tempo cont{\'{\i}}nuo},
  booktitle = {Proceeding Series of the Brazilian Society of Computational and Applied Mathematics},
  volume    = {8},
  number    = {1},
  pages     = {010304},
  year      = {2021},
  note      = {Presented at the XL CNMAC},
  url       = {https://proceedings.sbmac.org.br/sbmac/article/view/133934}
}
```

</details>

> [!TIP]
> The **Cite this repository** button, in the right-hand column of this page, gives the paper's reference in APA and BibTeX. It comes from [`CITATION.cff`](CITATION.cff), which also lists the sampling abstract among its references.

## The MATLAB version

> [!NOTE]
> The version described in the paper, built with MATLAB App Designer, is kept in the [`v1-matlab`](https://github.com/HumbertoGimenesMacedo/Freya/tree/v1-matlab) tag.

## Roadmap

- A piecewise function typed in by the user, integrated with adaptive Gauss–Kronrod quadrature.

## Contributing

Bug reports and suggestions for examples are welcome in the [issues](https://github.com/HumbertoGimenesMacedo/Freya/issues/new/choose), which have their own forms. To work on the code, see the [contributing guide](.github/CONTRIBUTING.md).

## Credits and licenses

- **Code:** MIT license ([LICENSE](LICENSE)).
- **Text:** Computer Modern Unicode (CMU Serif), by Andrey V. Panov, based on the fonts by Donald E. Knuth and other authors, under the SIL Open Font License 1.1. The fonts were subset and renamed "Freya Texto", as the license requires ([public/fontes/OFL-CMU.txt](public/fontes/OFL-CMU.txt)).
- **Mathematics:** [MathJax](https://www.mathjax.org/) 4 (Apache-2.0), used only at build time, with the New Computer Modern font (GUST Font License). The site carries only the glyph outlines.
- **Bessel functions:** [`@stdlib/math-base-special-besselj0`](https://github.com/stdlib-js/math-base-special-besselj0) and [`besselj1`](https://github.com/stdlib-js/math-base-special-besselj1), from the stdlib library (Apache-2.0), which adapt code from the Boost library (Boost Software License 1.0).

[^cnmac]: H. G. Macedo, V. K. de Oliveira and A. K. F. Gomes, [*Teorema da amostragem na reconstrução de sinais de tempo contínuo*](https://proceedings.sbmac.org.br/sbmac/article/download/133934/3423) [The sampling theorem in the reconstruction of continuous-time signals], Proceeding Series of the Brazilian Society of Computational and Applied Mathematics, 8(1), 010304, 2021.
[^mcmahon]: J. McMahon, *On the roots of the Bessel and certain related functions*, Annals of Mathematics, 9, 1894–1895.
[^kahan]: W. Kahan, *Further remarks on reducing truncation errors*, Communications of the ACM, 8(1), 40, 1965.
