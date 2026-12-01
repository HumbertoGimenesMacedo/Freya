import { describe, expect, it } from "vitest";
import { EXEMPLOS, maiorDiferenca } from "../src/modelo/exemplos";
import type { ExpansaoFourier } from "../src/modelo/expansao";
import { NMAX, serieFourier } from "../src/modelo/fourier";
import { integralPorTrechos, type Trecho } from "../src/modelo/quadratura";

// S_N(x) somado diretamente, sem as somas acumuladas do programa
function somaParcial(s: ExpansaoFourier, N: number, x: number): number {
  let y = s.a[0] / 2;
  for (let n = 1; n <= N; n++) y += s.a[n] * Math.cos(n * x) + s.b[n] * Math.sin(n * x);
  return y;
}

// ‖f − S_N‖ em L²(-π, π) por quadratura, sem usar a identidade de Parseval. O integrando tem
// frequências até 2N, por isso cada trecho é dividido em 16 pedaços antes da regra de Gauss.
function erroDireto(trechos: readonly Trecho[], s: ExpansaoFourier, N: number): number {
  const pedacos = trechos.flatMap(({ u, v, f }) => Array.from({ length: 16 }, (_, j) => ({ u: u + ((v - u) * j) / 16, v: u + ((v - u) * (j + 1)) / 16, f })));
  return Math.sqrt(integralPorTrechos(pedacos, (x, fx) => (fx - somaParcial(s, N, x)) ** 2));
}

describe.each(EXEMPLOS.fourier.map((e) => [e.nome, e] as const))("Fourier: %s", (_nome, ex) => {
  const serie = serieFourier(ex.trechos);

  it("tem coeficientes iguais às fórmulas exatas até n = 60", () => {
    expect(maiorDiferenca(serie, ex)).toBeLessThan(1e-13);
  });

  it("tem o erro de Parseval igual ao erro calculado diretamente", () => {
    for (const N of [0, 1, 2, 7, 25, NMAX]) {
      const direto = erroDireto(ex.trechos, serie, N);
      expect(Math.abs(serie.erro[N] - direto)).toBeLessThan(1e-6 * direto + 1e-10);
    }
  });

  it("tem o erro decrescente em N", () => {
    for (let N = 1; N <= NMAX; N++) expect(serie.erro[N]).toBeLessThanOrEqual(serie.erro[N - 1] + 1e-15);
  });
});

describe("onda quadrada", () => {
  it("converge para a média dos limites laterais no salto", () => {
    const serie = serieFourier(EXEMPLOS.fourier[0].trechos);
    for (const N of [1, 10, 60]) expect(Math.abs(somaParcial(serie, N, 0))).toBeLessThan(1e-14);
  });

  it("mostra o fenômeno de Gibbs: o máximo de S_N passa de 1 em cerca de 9% do salto", () => {
    const serie = serieFourier(EXEMPLOS.fourier[0].trechos);
    let max = 0;
    for (let i = 1; i <= 20000; i++) max = Math.max(max, somaParcial(serie, NMAX, (Math.PI * i) / 20000));
    expect(max).toBeGreaterThan(1.17);
    expect(max).toBeLessThan(1.19); // limite (2/π) Si(π) ≈ 1,1790
  });
});
