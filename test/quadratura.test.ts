import { describe, expect, it } from "vitest";
import { GL200, gaussLegendre, integralPorTrechos } from "../src/modelo/quadratura";

describe("Gauss–Legendre", () => {
  it("reproduz os nós e pesos tabelados para K = 5", () => {
    const { nos, pesos } = gaussLegendre(5);
    const nosTab = [0.906179845938664, 0.5384693101056831, 0, -0.5384693101056831, -0.906179845938664];
    const pesosTab = [0.2369268850561891, 0.4786286704993665, 0.5688888888888889, 0.4786286704993665, 0.2369268850561891];
    for (let i = 0; i < 5; i++) {
      expect(nos[i]).toBeCloseTo(nosTab[i], 14);
      expect(pesos[i]).toBeCloseTo(pesosTab[i], 14);
    }
  });

  it("integra exatamente polinômios de grau até 2K − 1", () => {
    const { nos, pesos } = gaussLegendre(5);
    for (let p = 0; p <= 9; p++) {
      let s = 0;
      for (let i = 0; i < 5; i++) s += pesos[i] * nos[i] ** p;
      expect(s).toBeCloseTo(p % 2 === 0 ? 2 / (p + 1) : 0, 14);
    }
  });

  it("tem 200 nós simétricos com pesos que somam 2", () => {
    const K = GL200.nos.length;
    let soma = 0;
    for (let i = 0; i < K; i++) {
      soma += GL200.pesos[i];
      expect(GL200.nos[i]).toBeCloseTo(-GL200.nos[K - 1 - i], 14);
    }
    expect(Math.abs(soma - 2)).toBeLessThan(1e-13);
  });
});

describe("integral por trechos", () => {
  it("calcula integrais conhecidas em (-π, π)", () => {
    const PI = Math.PI;
    const x2 = integralPorTrechos([{ u: -PI, v: PI, f: (x) => x }], (_x, fx) => fx * fx);
    expect(x2).toBeCloseTo((2 * PI ** 3) / 3, 12);
    const cos2 = integralPorTrechos([{ u: -PI, v: 0, f: () => 1 }, { u: 0, v: PI, f: () => 1 }], (x) => Math.cos(3 * x) ** 2);
    expect(cos2).toBeCloseTo(PI, 13);
  });
});
