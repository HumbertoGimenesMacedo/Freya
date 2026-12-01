// Fórmulas em LaTeX de cada exemplo. São lidas só na compilação (tex/plugin-tex.ts), que as
// transforma em SVG; o navegador não recebe o LaTeX nem o MathJax.
export const TEX_EXEMPLOS: Readonly<Record<string, { readonly f: string; readonly c: string }>> = {
  // Fourier, em (-π, π)
  "onda-quadrada": {
    f: String.raw`f(x)=\begin{cases}-1, & -\pi\lt x\lt 0\\ \phantom{-}1, & 0\lt x\lt \pi\end{cases}`,
    c: String.raw`\begin{aligned}a_n&=0,\quad n\ge 0\\ b_n&=\frac{2\,\bigl(1-(-1)^n\bigr)}{n\pi},\quad n\ge 1\end{aligned}`,
  },
  "dente-de-serra": {
    f: String.raw`f(x)=x,\quad -\pi\lt x\lt \pi`,
    c: String.raw`\begin{aligned}a_n&=0,\quad n\ge 0\\ b_n&=\frac{2\,(-1)^{n+1}}{n},\quad n\ge 1\end{aligned}`,
  },
  "onda-triangular": {
    f: String.raw`f(x)=\lvert x\rvert,\quad -\pi\lt x\lt \pi`,
    c: String.raw`\begin{aligned}a_0&=\pi\\ a_n&=\frac{2\,\bigl((-1)^n-1\bigr)}{\pi n^2},\quad n\ge 1\\ b_n&=0,\quad n\ge 1\end{aligned}`,
  },
  "pulso": {
    f: String.raw`f(x)=\begin{cases}1, & \lvert x\rvert\lt \pi/4\\ 0, & \pi/4\lt \lvert x\rvert\lt \pi\end{cases}`,
    c: String.raw`\begin{aligned}a_0&=\frac{1}{2}\\ a_n&=\frac{2\sin(n\pi/4)}{n\pi},\quad n\ge 1\\ b_n&=0,\quad n\ge 1\end{aligned}`,
  },
};
