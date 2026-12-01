import { describe, expect, it } from "vitest";
import { aproxima, duracaoDoTermo, ritmo, suave, termoAtual } from "../src/controlador/animacao";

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
});
