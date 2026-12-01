// Rótulos em LaTeX que o programa usa nos gráficos e nas leituras (chave -> LaTeX).
// Viram SVG na compilação e chegam ao navegador pelo módulo virtual "virtual:freya-tex".

export const ROTULOS: Record<string, string> = {
  "x": "x",
  "n": "n",
  "amp": String.raw`\sqrt{a_n^2+b_n^2}`,
  "xt:-pi": String.raw`-\pi`, "xt:-pi/2": String.raw`-\pi/2`, "xt:0": "0", "xt:pi/2": String.raw`\pi/2`, "xt:pi": String.raw`\pi`,
  "xt:-3pi": String.raw`-3\pi`, "xt:-2pi": String.raw`-2\pi`, "xt:2pi": String.raw`2\pi`, "xt:3pi": String.raw`3\pi`,
  "preN": "N ={}",
  "preErro": String.raw`\lVert f-S_N\rVert_{L^2(-\pi,\pi)} ={}`,
};
for (let k = -16; k <= 2; k++) ROTULOS["dec:" + k] = `10^{${k}}`;
for (let k = -16; k <= -1; k++) ROTULOS["vezes:" + k] = String.raw`{}\times 10^{${k}}`;

/** Glifos avulsos, para o navegador compor números quaisquer: algarismos, vírgula decimal e sinal de menos. */
export const GLIFOS: Record<string, string> = { ",": "{,}", "−": "{-}" };
for (let d = 0; d <= 9; d++) GLIFOS[String(d)] = String(d);
