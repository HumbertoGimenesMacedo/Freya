// Rótulos em LaTeX que o programa usa nos gráficos e nas leituras (chave -> LaTeX).
// Viram SVG na compilação e chegam ao navegador pelo módulo virtual "virtual:freya-tex".

export const ROTULOS: Record<string, string> = {
  "x": "x",
  "n": "n",
  // eixo vertical do espectro e dos coeficientes
  "esp:A": "A_n", "esp:fase": String.raw`\varphi_n`, "esp:modc": String.raw`\lvert c_n\rvert`, "esp:argc": String.raw`\arg c_n`, "esp:c": "c_n",
  "xt:-pi": String.raw`-\pi`, "xt:-pi/2": String.raw`-\pi/2`, "xt:0": "0", "xt:pi/2": String.raw`\pi/2`, "xt:pi": String.raw`\pi`,
  "xt:-3pi": String.raw`-3\pi`, "xt:-2pi": String.raw`-2\pi`, "xt:2pi": String.raw`2\pi`, "xt:3pi": String.raw`3\pi`,
  "preN": "N ={}",
  // aba da amostragem
  "t(s)": String.raw`t\ (\mathrm{s})`, "f(Hz)": String.raw`f\ (\mathrm{Hz})`, "fs=": "f_s ={}", "Hz": String.raw`\,\mathrm{Hz}`,
  "cos2pi": String.raw`\cos(2\pi\cdot{}`, "t)": String.raw`\,t)`, "meio": String.raw`\tfrac{1}{2}`,
  "-fs/2": "-f_s/2", "fs/2": "f_s/2", "TsGd": String.raw`T_s\,G_\delta(f)`,
  "sn": "S_N", // plano da frente, na vista 3D
  // norma do erro na legenda, uma por família
  "preErro:fourier": String.raw`\lVert f-S_N\rVert_{L^2(-\pi,\pi)} ={}`,
  "preErro:legendre": String.raw`\lVert f-S_N\rVert_{L^2(-1,1)} ={}`,
  "preErro:bessel": String.raw`\lVert f-S_N\rVert_{L^2_x(0,1)} ={}`,
};
for (let k = -16; k <= 2; k++) ROTULOS["dec:" + k] = `10^{${k}}`;
for (let k = -20; k <= 3; k++) ROTULOS["vezes:" + k] = String.raw`{}\times 10^{${k}}`;

/** Glifos avulsos, para o navegador compor números quaisquer: algarismos, vírgula ou ponto decimal e sinal de menos. */
export const GLIFOS: Record<string, string> = { ",": "{,}", ".": ".", "−": "{-}" };
for (let d = 0; d <= 9; d++) GLIFOS[String(d)] = String(d);
