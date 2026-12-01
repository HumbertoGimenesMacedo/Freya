// Os exemplos de cada família: funções por trechos no intervalo da família.
// Os coeficientes exatos foram conferidos com o SymPy;
// servem para os testes e para a nota do painel.
import type { Expansao, IdFamilia } from "./expansao";
import { serieFourier } from "./fourier";
import type { Trecho } from "./quadratura";

const PI = Math.PI;

interface Comum {
  readonly id: string;
  readonly nome: string;
  /** Desenho do ícone, num quadro de 28 × 16. */
  readonly icone: string;
  readonly trechos: readonly Trecho[];
}
export interface ExemploFourier extends Comum {
  readonly familia: "fourier";
  readonly exato: { readonly a0: number; readonly an: (n: number) => number; readonly bn: (n: number) => number };
}
export type Exemplo = ExemploFourier;

export const EXEMPLOS: Readonly<Record<IdFamilia, readonly Exemplo[]>> = {
  fourier: [
    {
      familia: "fourier", id: "onda-quadrada", nome: "Onda quadrada", icone: "M2 12H8V4h6v8h6V4h6",
      trechos: [{ u: -PI, v: 0, f: () => -1 }, { u: 0, v: PI, f: () => 1 }],
      exato: { a0: 0, an: () => 0, bn: (n) => (2 * (1 - (-1) ** n)) / (n * PI) },
    },
    {
      familia: "fourier", id: "dente-de-serra", nome: "Dente de serra", icone: "M2 12L10 4v8l8-8v8l8-8",
      trechos: [{ u: -PI, v: PI, f: (x) => x }],
      exato: { a0: 0, an: () => 0, bn: (n) => (2 * (-1) ** (n + 1)) / n },
    },
    {
      familia: "fourier", id: "onda-triangular", nome: "Onda triangular", icone: "M2 12l6-8 6 8 6-8 6 8",
      trechos: [{ u: -PI, v: 0, f: (x) => -x }, { u: 0, v: PI, f: (x) => x }],
      exato: { a0: PI, an: (n) => (2 * ((-1) ** n - 1)) / (PI * n * n), bn: () => 0 },
    },
    {
      familia: "fourier", id: "pulso", nome: "Pulso", icone: "M2 12h9V4h6v8h9",
      trechos: [{ u: -PI, v: -PI / 4, f: () => 0 }, { u: -PI / 4, v: PI / 4, f: () => 1 }, { u: PI / 4, v: PI, f: () => 0 }],
      exato: { a0: 1 / 2, an: (n) => (2 * Math.sin((n * PI) / 4)) / (n * PI), bn: () => 0 },
    },
  ],
};

const TODOS = Object.values(EXEMPLOS).flat();

/** Exemplo pelo identificador (o do endereço); sem correspondência, a onda quadrada. */
export const exemploPorId = (id: string): Exemplo => TODOS.find((e) => e.id === id) ?? EXEMPLOS.fourier[0];

/** A expansão do exemplo na sua família. */
export function expansaoDe(ex: Exemplo): Expansao {
  switch (ex.familia) {
    case "fourier": return serieFourier(ex.trechos);
  }
}

/** Maior |coeficiente calculado − coeficiente exato| para os n da expansão. */
export function maiorDiferenca(exp: Expansao, ex: Exemplo): number {
  let d = 0;
  if (exp.familia === "fourier" && ex.familia === "fourier") {
    d = Math.abs(exp.a[0] - ex.exato.a0);
    for (let n = 1; n <= exp.nMax; n++) d = Math.max(d, Math.abs(exp.a[n] - ex.exato.an(n)), Math.abs(exp.b[n] - ex.exato.bn(n)));
  } else throw new Error("Família da expansão diferente da do exemplo");
  return d;
}
