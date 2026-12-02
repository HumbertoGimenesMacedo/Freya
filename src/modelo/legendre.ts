// Série de Fourier–Legendre em (-1, 1):
//   S_N(x) = Σ_{n=0}^{N} c_n P_n(x),   c_n = (2n+1)/2 ∫_{-1}^{1} f(x) P_n(x) dx,
// pois ⟨P_m, P_n⟩ = ∫_{-1}^{1} P_m(x) P_n(x) dx = 2/(2n+1) se m = n, e 0 se m ≠ n.
import { errosDeParseval, NMAX, type ExpansaoLegendre } from "./expansao.ts";
import { GL200, type Trecho } from "./quadratura.ts";

/** P_0(x), ..., P_nMax(x) pela recorrência de Bonnet: (n+1) P_{n+1} = (2n+1) x P_n − n P_{n−1}. */
export function legendres(x: number, nMax: number, saida = new Float64Array(nMax + 1)): Float64Array {
  saida[0] = 1;
  if (nMax >= 1) saida[1] = x;
  for (let n = 1; n < nMax; n++) saida[n + 1] = ((2 * n + 1) * x * saida[n] - n * saida[n - 1]) / (n + 1);
  return saida;
}

/** P_n(x) num ponto. */
export const legendreP = (n: number, x: number): number => legendres(x, n)[n];

export function serieLegendre(trechos: readonly Trecho[], nMax = NMAX): ExpansaoLegendre {
  // ∫ f P_n por quadratura de Gauss em cada trecho: em cada nó, todos os P_n de uma vez
  const integral = new Float64Array(nMax + 1), P = new Float64Array(nMax + 1);
  let normaF2 = 0;
  for (const { u, v, f } of trechos) {
    const h = 0.5 * (v - u), c = 0.5 * (u + v);
    for (let i = 0; i < GL200.nos.length; i++) {
      const x = c + h * GL200.nos[i], w = h * GL200.pesos[i], fx = f(x);
      legendres(x, nMax, P);
      for (let n = 0; n <= nMax; n++) integral[n] += w * fx * P[n];
      normaF2 += w * fx * fx;
    }
  }
  const c = new Float64Array(nMax + 1), amp = new Float64Array(nMax + 1), energia = new Float64Array(nMax + 1);
  for (let n = 0; n <= nMax; n++) {
    c[n] = ((2 * n + 1) / 2) * integral[n];
    amp[n] = Math.abs(c[n]);
    energia[n] = (2 * c[n] * c[n]) / (2 * n + 1); // ‖c_n P_n‖² = c_n² · 2/(2n+1)
  }
  return {
    familia: "legendre", nMax, c, amp, ampMax: Math.max(...amp), normaF2,
    erro: errosDeParseval(normaF2, energia),
    somas(xs) {
      const M = xs.length, S = Array.from({ length: nMax + 1 }, () => new Float32Array(M)), Q = new Float64Array(nMax + 1);
      for (let i = 0; i < M; i++) {
        legendres(xs[i], nMax, Q);
        let s = 0;
        for (let n = 0; n <= nMax; n++) { s += c[n] * Q[n]; S[n][i] = s; }
      }
      return S;
    },
  };
}
