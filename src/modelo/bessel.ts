// Série de Fourier–Bessel em (0, 1), com peso x:
//   S_N(x) = Σ_{n=1}^{N} c_n J_0(α_n x),   c_n = 2/J_1(α_n)² ∫_0^1 x f(x) J_0(α_n x) dx,
// em que α_n é o n-ésimo zero positivo de J_0 e ∫_0^1 x J_0(α_m x) J_0(α_n x) dx = J_1(α_n)²/2 se m = n, e 0 se m ≠ n.
import j0 from "@stdlib/math-base-special-besselj0";
import j1 from "@stdlib/math-base-special-besselj1";
import { errosDeParseval, NMAX, type ExpansaoBessel } from "./expansao.ts";
import { integralPorTrechos, type Trecho } from "./quadratura.ts";

export { j0, j1 };

/** α_1, ..., α_n: zeros positivos de J_0, pelo método de Newton a partir da aproximação de McMahon. */
export function zerosJ0(n: number): Float64Array {
  const z = new Float64Array(n + 1); // z[0] = 0, sem uso
  for (let k = 1; k <= n; k++) {
    const beta = (k - 0.25) * Math.PI, m = 8 * beta;
    let a = beta + 1 / m - 124 / (3 * m ** 3) + 120928 / (15 * m ** 5);
    for (let it = 0; it < 20; it++) {
      const d = j0(a) / j1(a); // J_0' = −J_1, então a − J_0/J_0' = a + J_0/J_1
      a += d;
      if (Math.abs(d) < 1e-15 * a) break;
    }
    z[k] = a;
  }
  return z;
}

export function serieBessel(trechos: readonly Trecho[], nMax = NMAX): ExpansaoBessel {
  const alfa = zerosJ0(nMax), c = new Float64Array(nMax + 1), amp = new Float64Array(nMax + 1), energia = new Float64Array(nMax + 1);
  const normaF2 = integralPorTrechos(trechos, (x, fx) => x * fx * fx);
  for (let n = 1; n <= nMax; n++) {
    const an = alfa[n], J1 = j1(an), norma2 = (J1 * J1) / 2; // ∫_0^1 x J_0(α_n x)² dx
    c[n] = integralPorTrechos(trechos, (x, fx) => x * fx * j0(an * x)) / norma2;
    amp[n] = Math.abs(c[n]);
    energia[n] = c[n] * c[n] * norma2;
  }
  return {
    familia: "bessel", nMax, c, alfa, amp, ampMax: Math.max(...amp), normaF2,
    erro: errosDeParseval(normaF2, energia),
    somas(xs) {
      const M = xs.length, S: Float32Array[] = [];
      let atual = new Float32Array(M); // S_0 = 0: nenhum termo
      S.push(atual);
      for (let n = 1; n <= nMax; n++) {
        const prox = new Float32Array(M), cn = c[n], an = alfa[n];
        for (let i = 0; i < M; i++) prox[i] = atual[i] + cn * j0(an * xs[i]);
        S.push(prox);
        atual = prox;
      }
      return S;
    },
  };
}
