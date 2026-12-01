// Valores de f(x) e de S_N(x), para todo N, nos pontos de uma malha uniforme de [-3π, 3π].
import type { Trecho } from "./quadratura";
import type { SerieFourier } from "./fourier";

const PI = Math.PI, DPI = 2 * Math.PI;

/** Pedaço contínuo de f na malha: índices iu..iv e os valores de f nesses pontos. */
export interface TrechoAmostrado {
  readonly iu: number;
  readonly iv: number;
  readonly fy: Float32Array;
}

export interface Amostra {
  /** Pontos por período; múltiplo de 8, para que ±π/4, ±π/2, 0 e ±π sejam pontos da malha. */
  readonly P: number;
  /** Número de pontos: M = 3P + 1, com x_i = -3π + 2πi/P. */
  readonly M: number;
  readonly xs: Float64Array;
  /** S[N][i] = S_N(x_i). */
  readonly S: readonly Float32Array[];
  /** f nos três períodos mostrados, um pedaço por trecho. */
  readonly trechos: readonly TrechoAmostrado[];
  /** Faixa vertical que cabe f e todas as somas parciais, com folga. */
  readonly ylo: number;
  readonly yhi: number;
}

/** Amostra S_N(x) para N = 0, ..., nMax por somas acumuladas: S_N = S_{N-1} + a_N cos(Nx) + b_N sin(Nx). */
export function amostrar(trechos: readonly Trecho[], serie: SerieFourier, P: number): Amostra {
  if (P % 8 !== 0) throw new Error("P deve ser múltiplo de 8");
  const M = 3 * P + 1, nMax = serie.a.length - 1, xs = new Float64Array(M), S: Float32Array[] = [];
  for (let i = 0; i < M; i++) xs[i] = -3 * PI + (DPI * i) / P;
  let atual = new Float32Array(M).fill(serie.a[0] / 2);
  S.push(atual);
  for (let n = 1; n <= nMax; n++) {
    const an = serie.a[n], bn = serie.b[n], prox = new Float32Array(M);
    if (Math.abs(an) + Math.abs(bn) < 1e-13 * serie.ampMax) prox.set(atual); // termo nulo
    else for (let i = 0; i < M; i++) prox[i] = atual[i] + an * Math.cos(n * xs[i]) + bn * Math.sin(n * xs[i]);
    S.push(prox);
    atual = prox;
  }
  let lo = Infinity, hi = -Infinity;
  for (const s of S) for (let i = P; i <= 2 * P; i++) { const y = s[i]; if (y < lo) lo = y; if (y > hi) hi = y; }
  const ts: TrechoAmostrado[] = [];
  for (let k = -1; k <= 1; k++) {
    for (const { u, v, f } of trechos) {
      const iu = Math.round(((u + DPI * k + 3 * PI) / DPI) * P), iv = Math.round(((v + DPI * k + 3 * PI) / DPI) * P);
      const fy = new Float32Array(iv - iu + 1);
      for (let i = iu; i <= iv; i++) {
        const x = i === iu ? u : i === iv ? v : xs[i] - DPI * k; // nas pontas, o limite de dentro do trecho
        const y = f(x);
        fy[i - iu] = y;
        if (y < lo) lo = y;
        if (y > hi) hi = y;
      }
      ts.push({ iu, iv, fy });
    }
  }
  const folga = 0.09 * (hi - lo || 1);
  return { P, M, xs, S, trechos: ts, ylo: lo - folga, yhi: hi + folga };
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
