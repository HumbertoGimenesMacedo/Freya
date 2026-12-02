// Display formulas of the README, typeset like the app: MathJax 4 with the New Computer Modern font, as SVG images
// in a light and a dark version (.github/formulas/<name>-light.svg and -dark.svg). GitHub draws its own math with
// the visitor's system fonts, which on many systems lack the large operators of display math; images look the same
// everywhere. Short inline math stays as GitHub math.
//
// Run with: npm run readme:formulas
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const PASTA = new URL("../.github/formulas/", import.meta.url);
/** Size of 1 em, in px: a little above GitHub's 16 px body text, since Computer Modern runs small. */
const EM = 17.5;
const TINTAS = { light: "#1f2328", dark: "#e6edf3" };

export const FORMULAS = {
  "sampled-spectrum": String.raw`G_\delta(f)=f_s\sum_{n=-\infty}^{\infty}G(f-nf_s).`,
  interpolation: String.raw`\begin{aligned}
g(t)&=\sum_{n=-\infty}^{\infty}g(nT_s)\operatorname{sinc}\Bigl(\frac{t}{T_s}-n\Bigr),\\[8pt]
\operatorname{sinc}(\theta)&=\frac{\sin(\pi\theta)}{\pi\theta}.
\end{aligned}`,
  "fourier-sum": String.raw`\begin{aligned}
S_N(x)&=\frac{a_0}{2}+\sum_{n=1}^{N}\bigl(a_n\cos(nx)+b_n\sin(nx)\bigr)\\[6pt]
&=\sum_{n=-N}^{N}c_n\,e^{inx},
\end{aligned}`,
  "fourier-coefficients": String.raw`\begin{aligned}
a_n&=\frac{1}{\pi}\int_{-\pi}^{\pi}f(x)\cos(nx)\,dx,\\[6pt]
b_n&=\frac{1}{\pi}\int_{-\pi}^{\pi}f(x)\sin(nx)\,dx,\\[6pt]
c_n&=\frac{1}{2\pi}\int_{-\pi}^{\pi}f(x)\,e^{-inx}\,dx,\\[8pt]
c_0&=\frac{a_0}{2},\qquad c_{\pm n}=\frac{a_n\mp i\,b_n}{2}\quad(n\geq 1).
\end{aligned}`,
  "one-sided-spectrum": String.raw`\begin{aligned}
S_N(x)&=\sum_{n=0}^{N}A_n\cos(nx+\varphi_n),\\[8pt]
A_0&=\frac{\lvert a_0\rvert}{2},\\[6pt]
A_n&=\sqrt{a_n^2+b_n^2}=2\,\lvert c_n\rvert\quad(n\geq 1),\\[6pt]
\varphi_n&=\arg c_n,
\end{aligned}`,
  legendre: String.raw`\begin{aligned}
S_N(x)&=\sum_{n=0}^{N}c_n\,P_n(x),\\[8pt]
c_n&=\frac{\langle f,P_n\rangle_{L^2(-1,1)}}{\langle P_n,P_n\rangle_{L^2(-1,1)}}\\[6pt]
&=\frac{2n+1}{2}\int_{-1}^{1}f(x)\,P_n(x)\,dx.
\end{aligned}`,
  "legendre-recurrence": String.raw`(n+1)\,P_{n+1}(x)=(2n+1)\,x\,P_n(x)-n\,P_{n-1}(x),`,
  bessel: String.raw`\begin{aligned}
S_N(x)&=\sum_{n=1}^{N}c_n\,J_0(\alpha_n x),\\[8pt]
c_n&=\frac{\langle f,J_0(\alpha_n x)\rangle_{L^2_x(0,1)}}{\langle J_0(\alpha_n x),J_0(\alpha_n x)\rangle_{L^2_x(0,1)}}\\[6pt]
&=\frac{2}{J_1(\alpha_n)^2}\int_0^1 x\,f(x)\,J_0(\alpha_n x)\,dx.
\end{aligned}`,
  error: String.raw`\begin{aligned}
\lVert f-S_N\rVert_{L^2(-\pi,\pi)}^2&=\lVert f\rVert_{L^2(-\pi,\pi)}^2-\pi\Bigl(\frac{a_0^2}{2}+\sum_{n=1}^{N}\bigl(a_n^2+b_n^2\bigr)\Bigr)\\[8pt]
\lVert f-S_N\rVert_{L^2(-1,1)}^2&=\lVert f\rVert_{L^2(-1,1)}^2-\sum_{n=0}^{N}\frac{2\,c_n^2}{2n+1}\\[8pt]
\lVert f-S_N\rVert_{L^2_x(0,1)}^2&=\lVert f\rVert_{L^2_x(0,1)}^2-\sum_{n=1}^{N}\frac{J_1(\alpha_n)^2}{2}\,c_n^2.
\end{aligned}`,
};

const MJ = await require("mathjax").init({ loader: { load: ["input/tex", "output/svg"] }, svg: { fontCache: "local" } });
await mkdir(PASTA, { recursive: true });
const escapa = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

for (const [nome, tex] of Object.entries(FORMULAS)) {
  const html = MJ.startup.adaptor.outerHTML(await MJ.tex2svgPromise(tex, { display: true }));
  if (/merror|data-mjx-error/.test(html)) throw new Error(`LaTeX error in ${nome}`);
  const m = html.match(/<svg([^>]*)>([\s\S]*)<\/svg>/);
  if (!m) throw new Error(`MathJax returned no SVG for ${nome}`);
  // the viewBox is in thousandths of an em: the size in px follows from EM, with a little room around the ink
  const [x, y, w, h] = m[1].match(/viewBox="([^"]+)"/)[1].trim().split(/\s+/).map(Number);
  const folga = 60, vb = [x - folga, y - folga, w + 2 * folga, h + 2 * folga];
  const corpo = m[2].replace(/ data-[a-z-]+="[^"]*"/g, "");
  for (const [tema, tinta] of Object.entries(TINTAS)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${((vb[2] / 1000) * EM).toFixed(1)}" height="${((vb[3] / 1000) * EM).toFixed(1)}" viewBox="${vb.join(" ")}" role="img"><title>${escapa(tex)}</title>${corpo.replace(/currentColor/g, tinta)}</svg>\n`;
    await writeFile(new URL(`${nome}-${tema}.svg`, PASTA), svg);
  }
  console.log(`${nome}: ${((vb[2] / 1000) * EM).toFixed(0)} × ${((vb[3] / 1000) * EM).toFixed(0)} px`);
}
