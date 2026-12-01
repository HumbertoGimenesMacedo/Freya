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
  // Fourier–Legendre, em (-1, 1)
  "legendre-degrau": {
    f: String.raw`f(x)=\begin{cases}-1, & -1\lt x\lt 0\\ \phantom{-}1, & 0\lt x\lt 1\end{cases}`,
    c: String.raw`\begin{aligned}c_{2m}&=0,\quad m\ge 0\\ c_{2m+1}&=\frac{(-1)^m\,(4m+3)\binom{2m}{m}}{(2m+2)\,4^m},\quad m\ge 0\end{aligned}`,
  },
  "legendre-reta": {
    f: String.raw`f(x)=x,\quad -1\lt x\lt 1`,
    c: String.raw`\begin{aligned}c_1&=1\\ c_n&=0,\quad n\ne 1\end{aligned}`,
  },
  "legendre-modulo": {
    f: String.raw`f(x)=\lvert x\rvert,\quad -1\lt x\lt 1`,
    c: String.raw`\begin{aligned}c_0&=\frac{1}{2}\\ c_{2m+1}&=0,\quad m\ge 0\\ c_{2m}&=\frac{(-1)^{m+1}\,(4m+1)\binom{2m}{m}}{(2m-1)(2m+2)\,4^m},\quad m\ge 1\end{aligned}`,
  },
  "legendre-pulso": {
    f: String.raw`f(x)=\begin{cases}1, & \lvert x\rvert\lt 1/2\\ 0, & 1/2\lt \lvert x\rvert\lt 1\end{cases}`,
    c: String.raw`\begin{aligned}c_0&=\frac{1}{2}\\ c_{2m+1}&=0,\quad m\ge 0\\ c_{2m}&=P_{2m+1}(\tfrac{1}{2})-P_{2m-1}(\tfrac{1}{2}),\quad m\ge 1\end{aligned}`,
  },
  // Fourier–Bessel, em (0, 1)
  "bessel-constante": {
    f: String.raw`f(x)=1,\quad 0\lt x\lt 1`,
    c: String.raw`c_n=\frac{2}{\alpha_n\,J_1(\alpha_n)},\quad n\ge 1`,
  },
  "bessel-parabola": {
    f: String.raw`f(x)=1-x^2,\quad 0\lt x\lt 1`,
    c: String.raw`c_n=\frac{8}{\alpha_n^3\,J_1(\alpha_n)},\quad n\ge 1`,
  },
  "bessel-degrau": {
    f: String.raw`f(x)=\begin{cases}1, & 0\lt x\lt 1/2\\ 0, & 1/2\lt x\lt 1\end{cases}`,
    c: String.raw`c_n=\frac{J_1(\alpha_n/2)}{\alpha_n\,J_1(\alpha_n)^2},\quad n\ge 1`,
  },
  "bessel-quadratica": {
    f: String.raw`f(x)=x^2,\quad 0\lt x\lt 1`,
    c: String.raw`c_n=\frac{2\,(\alpha_n^2-4)}{\alpha_n^3\,J_1(\alpha_n)},\quad n\ge 1`,
  },
};
