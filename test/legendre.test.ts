import { describe, expect, it } from "vitest";
import { EXEMPLOS, maiorDiferenca } from "../src/modelo/exemplos";
import type { ExpansaoLegendre } from "../src/modelo/expansao";
import { legendreP, legendres, serieLegendre } from "../src/modelo/legendre";
import { integralPorTrechos, type Trecho } from "../src/modelo/quadratura";

describe("polinômios de Legendre", () => {
  it("coincidem com as fórmulas explícitas de P_2, P_3 e P_4", () => {
    for (const x of [-1, -0.7, -0.2, 0, 0.35, 0.9, 1]) {
      expect(legendreP(2, x)).toBeCloseTo((3 * x * x - 1) / 2, 14);
      expect(legendreP(3, x)).toBeCloseTo((5 * x ** 3 - 3 * x) / 2, 14);
      expect(legendreP(4, x)).toBeCloseTo((35 * x ** 4 - 30 * x * x + 3) / 8, 14);
    }
  });

  it("valem 1 em x = 1 e (−1)^n em x = −1", () => {
    const p1 = legendres(1, 60), pm1 = legendres(-1, 60);
    for (let n = 0; n <= 60; n++) {
      expect(p1[n]).toBeCloseTo(1, 12);
      expect(pm1[n]).toBeCloseTo((-1) ** n, 12);
    }
  });

  it("são ortogonais em L²(−1, 1), com ‖P_n‖² = 2/(2n+1)", () => {
    const um: Trecho[] = [{ u: -1, v: 1, f: () => 1 }];
    for (const [m, n] of [[3, 3], [3, 5], [10, 10], [10, 11], [60, 60], [59, 60]]) {
      const p = integralPorTrechos(um, (x) => legendreP(m, x) * legendreP(n, x));
      expect(p).toBeCloseTo(m === n ? 2 / (2 * n + 1) : 0, 13);
    }
  });
});

// S_N(x) somado diretamente e o erro em L²(−1, 1) por quadratura, cada trecho dividido em 8 pedaços
const soma = (e: ExpansaoLegendre, N: number, x: number) => { let s = 0; const P = legendres(x, N); for (let n = 0; n <= N; n++) s += e.c[n] * P[n]; return s; };
function erroDireto(trechos: readonly Trecho[], e: ExpansaoLegendre, N: number): number {
  const pedacos = trechos.flatMap(({ u, v, f }) => Array.from({ length: 8 }, (_, j) => ({ u: u + ((v - u) * j) / 8, v: u + ((v - u) * (j + 1)) / 8, f })));
  return Math.sqrt(integralPorTrechos(pedacos, (x, fx) => (fx - soma(e, N, x)) ** 2));
}

describe.each(EXEMPLOS.legendre.map((e) => [e.nome, e] as const))("Fourier–Legendre: %s", (_nome, ex) => {
  const e = serieLegendre(ex.trechos);

  it("tem coeficientes iguais às fórmulas exatas até n = 60", () => {
    expect(maiorDiferenca(e, ex)).toBeLessThan(1e-13);
  });

  it("tem o erro de Parseval igual ao erro calculado diretamente", () => {
    for (const N of [0, 1, 2, 7, 25, 60]) {
      const direto = erroDireto(ex.trechos, e, N);
      if (direto < 1e-10) expect(e.erro[N]).toBeLessThan(1e-6); // f polinomial já representada exatamente
      else expect(Math.abs(e.erro[N] - direto)).toBeLessThan(1e-6 * direto + 1e-10);
    }
  });

  it("tem as somas acumuladas iguais à soma direta", () => {
    const xs = new Float64Array([-1, -0.61, -0.5, 0, 0.123, 0.5, 1]), S = e.somas(xs);
    for (const N of [0, 3, 30, 60]) for (let i = 0; i < xs.length; i++) expect(S[N][i]).toBeCloseTo(soma(e, N, xs[i]), 5);
  });
});

describe("reta f(x) = x", () => {
  it("é representada exatamente a partir de N = 1", () => {
    const e = serieLegendre(EXEMPLOS.legendre[1].trechos);
    expect(e.erro[0]).toBeCloseTo(Math.sqrt(2 / 3), 12);
    expect(e.erro[1]).toBeLessThan(1e-7);
  });
});
