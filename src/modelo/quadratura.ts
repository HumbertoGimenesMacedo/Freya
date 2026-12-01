// Quadratura de Gauss–Legendre e integrais de funções definidas por trechos.

/** Regra de Gauss–Legendre com K nós em [-1, 1]. */
export interface RegraGauss {
  readonly nos: Float64Array;
  readonly pesos: Float64Array;
}

/** Nós e pesos de Gauss–Legendre: os nós são os zeros de P_K, obtidos pelo método de Newton. */
export function gaussLegendre(K: number): RegraGauss {
  const nos = new Float64Array(K), pesos = new Float64Array(K);
  // devolve [P_{K-1}(t), P_K(t)] pela recorrência de Bonnet
  const legendre = (t: number): [number, number] => {
    let p0 = 1, p1 = t;
    for (let k = 1; k < K; k++) {
      const p2 = ((2 * k + 1) * t * p1 - k * p0) / (k + 1);
      p0 = p1;
      p1 = p2;
    }
    return [p0, p1];
  };
  for (let i = 1; i <= K; i++) {
    let t = Math.cos((Math.PI * (i - 0.25)) / (K + 0.5)); // aproximação inicial do i-ésimo zero
    for (let it = 0; it < 100; it++) {
      const [p0, p1] = legendre(t), dp = (K * (t * p1 - p0)) / (t * t - 1), dt = p1 / dp;
      t -= dt;
      if (Math.abs(dt) < 1e-16) break;
    }
    const [p0, p1] = legendre(t), dp = (K * (t * p1 - p0)) / (t * t - 1);
    nos[i - 1] = t;
    pesos[i - 1] = 2 / ((1 - t * t) * dp * dp);
  }
  return { nos, pesos };
}

/** Regra usada em todo o programa: 200 nós por trecho. */
export const GL200 = gaussLegendre(200);

/** Trecho [u, v] em que a função é dada por uma única expressão f. */
export interface Trecho {
  readonly u: number;
  readonly v: number;
  readonly f: (x: number) => number;
}

/** Soma, trecho a trecho, das integrais de g(x, f(x)) em [u, v], com a regra de Gauss dada. */
export function integralPorTrechos(trechos: readonly Trecho[], g: (x: number, fx: number) => number, regra: RegraGauss = GL200): number {
  let s = 0;
  for (const { u, v, f } of trechos) {
    const h = 0.5 * (v - u), c = 0.5 * (u + v);
    for (let i = 0; i < regra.nos.length; i++) {
      const x = c + h * regra.nos[i];
      s += h * regra.pesos[i] * g(x, f(x));
    }
  }
  return s;
}
