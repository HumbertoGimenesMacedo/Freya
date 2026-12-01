// Valores de f(x) e de S_N(x), para todo N, nos pontos de uma malha uniforme.
// Na série de Fourier a malha cobre três períodos; nas outras, só o intervalo da família.
import type { Expansao, Familia } from "./expansao";
import type { Trecho } from "./quadratura";

/** Pedaço contínuo de f na malha: índices iu..iv e os valores de f nesses pontos. */
export interface TrechoAmostrado {
  readonly iu: number;
  readonly iv: number;
  readonly fy: Float32Array;
}

export interface Amostra {
  /** Pontos por comprimento b − a; múltiplo de 8, para que os pontos de quebra dos exemplos caiam na malha. */
  readonly P: number;
  readonly M: number;
  /** x_i = x0 + i h. */
  readonly xs: Float64Array;
  readonly x0: number;
  readonly h: number;
  /** S[N][i] = S_N(x_i). */
  readonly S: readonly Float32Array[];
  /** f nos pedaços mostrados (três períodos na de Fourier). */
  readonly trechos: readonly TrechoAmostrado[];
  /** Faixa vertical que cabe f e todas as somas parciais no intervalo da família, com folga. */
  readonly ylo: number;
  readonly yhi: number;
  /** A mesma faixa, crescida para caber também o erro f(x) − S_N(x), para todo N. */
  readonly yloErro: number;
  readonly yhiErro: number;
}

export function amostrar(trechos: readonly Trecho[], exp: Expansao, fam: Familia, P: number): Amostra {
  if (P % 8 !== 0) throw new Error("P deve ser múltiplo de 8");
  const L = fam.b - fam.a, copias = fam.periodica ? [-1, 0, 1] : [0];
  const x0 = fam.periodica ? fam.a - L : fam.a, M = copias.length * P + 1, h = L / P;
  const xs = new Float64Array(M);
  for (let i = 0; i < M; i++) xs[i] = x0 + h * i;
  const S = exp.somas(xs);
  const i0 = Math.round((fam.a - x0) / h), i1 = Math.round((fam.b - x0) / h);
  let lo = Infinity, hi = -Infinity;
  for (const s of S) for (let i = i0; i <= i1; i++) { const y = s[i]; if (y < lo) lo = y; if (y > hi) hi = y; }
  let elo = Infinity, ehi = -Infinity;
  const ts: TrechoAmostrado[] = [];
  for (const k of copias) {
    for (const { u, v, f } of trechos) {
      const iu = Math.round((u + L * k - x0) / h), iv = Math.round((v + L * k - x0) / h), fy = new Float32Array(iv - iu + 1);
      for (let i = iu; i <= iv; i++) {
        const x = i === iu ? u : i === iv ? v : xs[i] - L * k; // nas pontas, o limite de dentro do trecho
        const y = f(x);
        fy[i - iu] = y;
        if (y < lo) lo = y;
        if (y > hi) hi = y;
        for (const s of S) { const e = y - s[i]; if (e < elo) elo = e; if (e > ehi) ehi = e; }
      }
      ts.push({ iu, iv, fy });
    }
  }
  const folga = 0.09 * (hi - lo || 1), lo2 = Math.min(lo, elo), hi2 = Math.max(hi, ehi), folga2 = 0.09 * (hi2 - lo2 || 1);
  return { P, M, xs, x0, h, S, trechos: ts, ylo: lo - folga, yhi: hi + folga, yloErro: lo2 - folga2, yhiErro: hi2 + folga2 };
}

/** S_ν(x) para ν fracionário: S_k + (ν − k)(S_{k+1} − S_k), com k = ⌊ν⌋; o termo seguinte entra aos poucos. */
export function somaEm(am: Amostra, nu: number, saida: Float32Array, i0: number, i1: number): Float32Array {
  const nMax = am.S.length - 1, k = Math.min(nMax, Math.floor(nu)), fr = nu - k, A = am.S[k];
  if (fr < 1e-6 || k >= nMax) {
    for (let i = i0; i <= i1; i++) saida[i] = A[i];
    return saida;
  }
  const B = am.S[k + 1];
  for (let i = i0; i <= i1; i++) saida[i] = A[i] + fr * (B[i] - A[i]);
  return saida;
}
