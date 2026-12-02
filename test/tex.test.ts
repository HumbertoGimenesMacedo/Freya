import { describe, expect, it } from "vitest";
import R from "virtual:freya-tex";
import { cientifico, cientificoTex, cientificoTexto, decimal, defineSeparador, junta, rotulo, semZerosFinais, texNum } from "../src/visao/tex";

describe("glifos do LaTeX", () => {
  it("têm as larguras do TeX: algarismo 0,5 em, vírgula 0,278 em, menos 0,778 em", () => {
    for (let d = 0; d <= 9; d++) expect(R.g[String(d)].w).toBe(500);
    expect(R.g[","].w).toBe(278);
    expect(R.g["−"].w).toBe(778);
  });

  it("compõem números com a largura da soma dos glifos", () => {
    expect(texNum("−0,5627").w).toBe(778 + 500 + 278 + 4 * 500);
    expect(junta([rotulo("preN"), texNum("7")]).w).toBeCloseTo(rotulo("preN").w + 500, 6);
  });

  it("usam só referências aos glifos definidos uma vez", () => {
    expect(texNum("3").s).toMatch(/<use href="#g[0-9a-z]+"/);
    expect(texNum("3").s).not.toMatch(/<path/);
  });
});

describe("escrita dos números", () => {
  it("usa vírgula decimal e não põe sinal no zero", () => {
    expect(decimal(-0.5, 1)).toBe("−0,5");
    expect(decimal(-0.00001, 1)).toBe("0,0");
    expect(decimal(2.5, 2)).toBe("2,50");
  });

  it("tira os zeros à direita só depois da vírgula", () => {
    expect(semZerosFinais("1,0")).toBe("1");
    expect(semZerosFinais("0,50")).toBe("0,5");
    expect(semZerosFinais("10")).toBe("10");
    expect(semZerosFinais("−2,5")).toBe("−2,5");
  });

  it("escreve em notação científica, com quatro algarismos significativos", () => {
    expect(cientifico(0.562712)).toEqual({ m: "5,627", e: -1 });
    expect(cientifico(0.00693912)).toEqual({ m: "6,939", e: -3 });
    expect(cientifico(12.3456)).toEqual({ m: "1,235", e: 1 });
    expect(cientifico(1.9349e-15)).toEqual({ m: "1,935", e: -15 });
    expect(cientifico(9.9999e-5)).toEqual({ m: "1,000", e: -4 });
    expect(cientifico(3.2)).toEqual({ m: "3,200", e: 0 });
    expect(cientifico(0)).toEqual({ m: "0", e: null });
    expect(cientificoTex(1.93e-15).w).toBe(texNum("1,930").w + rotulo("vezes:-15").w);
    expect(cientificoTexto(0.5038)).toBe("5,038 × 10^-1");
  });

  it("usa o ponto decimal em inglês", () => {
    defineSeparador(".");
    try {
      expect(decimal(-0.5, 1)).toBe("−0.5");
      expect(semZerosFinais("0.50")).toBe("0.5");
      expect(cientifico(0.5038)).toEqual({ m: "5.038", e: -1 });
      expect(texNum("0.5").w).toBe(500 + R.g["."].w + 500);
    } finally {
      defineSeparador(",");
    }
  });
});
