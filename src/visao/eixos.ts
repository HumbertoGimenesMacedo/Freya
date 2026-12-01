// Marcas dos eixos.
import { decimal, semZerosFinais, texNum, type RotuloTex } from "./tex";
import type { Periodos } from "./cena";

const PI = Math.PI;

/** Passo "redondo" (1, 2, 2,5 ou 5 vezes uma potência de 10) próximo de d. */
export function passoBom(d: number): number {
  const e = 10 ** Math.floor(Math.log10(d)), r = d / e;
  return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * e;
}

/** Casas decimais necessárias para escrever o passo p. */
export function casas(p: number): number {
  let c = 0;
  while (c < 6 && Math.abs(p * 10 ** c - Math.round(p * 10 ** c)) > 1e-6) c++;
  return c;
}

export interface MarcaY { readonly v: number; readonly r: RotuloTex }

/** Cerca de q marcas entre lo e hi, escritas em LaTeX e sem zeros à direita. */
export function marcasY(lo: number, hi: number, q: number): MarcaY[] {
  const s = passoBom((hi - lo) / q), c = casas(s), out: MarcaY[] = [];
  for (let v = Math.ceil(lo / s - 1e-9) * s; v <= hi + 1e-9; v += s) {
    const vv = Math.abs(v) < s * 1e-6 ? 0 : v;
    out.push({ v: vv, r: texNum(semZerosFinais(decimal(vv, c))) });
  }
  return out;
}

/** Marcas da fase, em múltiplos de π/2: [posição, chave do rótulo]. */
export const MARCAS_FASE: readonly (readonly [number, string])[] = [[-PI, "xt:-pi"], [-PI / 2, "xt:-pi/2"], [0, "xt:0"], [PI / 2, "xt:pi/2"], [PI, "xt:pi"]];

/** Marcas do eixo x da série de Fourier, em múltiplos de π: [posição, chave do rótulo]. */
export const MARCAS_X: Readonly<Record<Periodos, readonly (readonly [number, string])[]>> = {
  1: [[-PI, "xt:-pi"], [-PI / 2, "xt:-pi/2"], [0, "xt:0"], [PI / 2, "xt:pi/2"], [PI, "xt:pi"]],
  3: [[-3 * PI, "xt:-3pi"], [-2 * PI, "xt:-2pi"], [-PI, "xt:-pi"], [0, "xt:0"], [PI, "xt:pi"], [2 * PI, "xt:2pi"], [3 * PI, "xt:3pi"]],
};
