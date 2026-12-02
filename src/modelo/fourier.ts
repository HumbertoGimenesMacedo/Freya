// Série trigonométrica de Fourier em (-π, π):
//   S_N(x) = a_0/2 + Σ_{n=1}^{N} (a_n cos(nx) + b_n sin(nx)),
//   a_n = (1/π) ∫ f(x) cos(nx) dx,   b_n = (1/π) ∫ f(x) sin(nx) dx.
import { errosDeParseval, NMAX, type ExpansaoFourier } from "./expansao.ts";
import { integralPorTrechos, type Trecho } from "./quadratura.ts";

export { NMAX };

/** Coeficientes por quadratura de Gauss em cada trecho; o erro sai da identidade de Parseval. */
export function serieFourier(trechos: readonly Trecho[], nMax = NMAX): ExpansaoFourier {
  const a = new Float64Array(nMax + 1), b = new Float64Array(nMax + 1);
  for (let n = 0; n <= nMax; n++) {
    a[n] = integralPorTrechos(trechos, (x, fx) => fx * Math.cos(n * x)) / Math.PI;
    b[n] = n === 0 ? 0 : integralPorTrechos(trechos, (x, fx) => fx * Math.sin(n * x)) / Math.PI;
  }
  const normaF2 = integralPorTrechos(trechos, (_x, fx) => fx * fx);
  const amp = new Float64Array(nMax + 1), energia = new Float64Array(nMax + 1);
  amp[0] = Math.abs(a[0]) / 2;
  energia[0] = (Math.PI * a[0] * a[0]) / 2; // ‖a_0/2‖² = 2π (a_0/2)²
  for (let n = 1; n <= nMax; n++) {
    amp[n] = Math.hypot(a[n], b[n]);
    energia[n] = Math.PI * (a[n] * a[n] + b[n] * b[n]); // ‖cos(nx)‖² = ‖sin(nx)‖² = π
  }
  const ampMax = Math.max(...amp);
  return {
    familia: "fourier", nMax, a, b, amp, ampMax, normaF2,
    erro: errosDeParseval(normaF2, energia),
    somas(xs) {
      const M = xs.length, S: Float32Array[] = [];
      let atual = new Float32Array(M).fill(a[0] / 2);
      S.push(atual);
      for (let n = 1; n <= nMax; n++) {
        const an = a[n], bn = b[n], prox = new Float32Array(M);
        if (Math.abs(an) + Math.abs(bn) < 1e-13 * ampMax) prox.set(atual); // termo nulo
        else for (let i = 0; i < M; i++) prox[i] = atual[i] + an * Math.cos(n * xs[i]) + bn * Math.sin(n * xs[i]);
        S.push(prox);
        atual = prox;
      }
      return S;
    },
  };
}
