import { describe, expect, it } from "vitest";
import { aproxima, duracaoDoTermo, persegueDestaque, ritmo, suave, termoAtual } from "../src/controlador/animacao";

describe("tempos da animação", () => {
  it("começa e termina cada termo nos extremos", () => {
    for (const dur of [0.75, 0.3, 0.16]) {
      expect(ritmo(0, dur)).toBe(0);
      expect(ritmo(1, dur)).toBe(1);
    }
    expect(suave(0.5)).toBeCloseTo(0.5, 12);
  });

  it("acelera os termos até um mínimo", () => {
    for (let k = 2; k <= 60; k++) expect(duracaoDoTermo(k)).toBeLessThanOrEqual(duracaoDoTermo(k - 1));
    expect(duracaoDoTermo(60)).toBeCloseTo(0.75 * 0.21, 12);
  });

  it("aproxima o desenho do alvo e encosta nele", () => {
    let v = 0;
    for (let i = 0; i < 200; i++) v = aproxima(v, 10, 1 / 60, 0.075, 0.002);
    expect(v).toBe(10);
    expect(aproxima(3, 7, 1 / 60, 0, 0.002)).toBe(7);
  });

  it("destaca o termo que entra ou o último somado", () => {
    expect(termoAtual(7)).toBe(7);
    expect(termoAtual(7.4)).toBe(8);
    expect(termoAtual(0)).toBe(0);
  });

  it("acende o destaque aos poucos, passa direto a outro bloco e o apaga sem perder qual era", () => {
    let d = persegueDestaque({ qual: null, p: 0 }, "soma", 1 / 60, 0.08);
    expect(d.qual).toBe("soma");
    expect(d.p).toBe(0); // troca o alvo antes de acender
    for (let i = 0; i < 120; i++) d = persegueDestaque(d, "soma", 1 / 60, 0.08);
    expect(d).toEqual({ qual: "soma", p: 1 });
    d = persegueDestaque(d, "erro", 1 / 60, 0.08);
    expect(d).toEqual({ qual: "erro", p: 1 }); // de um bloco ao vizinho, sem apagar no meio
    d = persegueDestaque(d, null, 1 / 60, 0.08);
    expect(d.qual).toBe("erro");
    expect(d.p).toBeGreaterThan(0);
    expect(d.p).toBeLessThan(1);
    for (let i = 0; i < 120; i++) d = persegueDestaque(d, null, 1 / 60, 0.08);
    expect(d).toEqual({ qual: null, p: 0 });
    expect(persegueDestaque({ qual: "g", p: 1 }, null, 1 / 60, 0)).toEqual({ qual: null, p: 0 }); // sem movimento
  });
});
