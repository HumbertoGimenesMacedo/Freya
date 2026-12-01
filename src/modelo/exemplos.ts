// Os exemplos do programa: funções por trechos em (-π, π), estendidas com período 2π.
import type { Trecho } from "./quadratura";
import type { CoeficientesExatos } from "./fourier";

const PI = Math.PI;

export interface Exemplo {
  readonly id: string;
  readonly nome: string;
  /** Desenho do ícone, num quadro de 28 × 16. */
  readonly icone: string;
  readonly trechos: readonly Trecho[];
  /** Coeficientes exatos, conferidos com o SymPy; servem para os testes e para a nota do painel. */
  readonly exato: CoeficientesExatos;
}

export const EXEMPLOS: readonly Exemplo[] = [
  {
    id: "onda-quadrada", nome: "Onda quadrada", icone: "M2 12H8V4h6v8h6V4h6",
    trechos: [{ u: -PI, v: 0, f: () => -1 }, { u: 0, v: PI, f: () => 1 }],
    exato: { a0: 0, an: () => 0, bn: (n) => (2 * (1 - (-1) ** n)) / (n * PI) },
  },
  {
    id: "dente-de-serra", nome: "Dente de serra", icone: "M2 12L10 4v8l8-8v8l8-8",
    trechos: [{ u: -PI, v: PI, f: (x) => x }],
    exato: { a0: 0, an: () => 0, bn: (n) => (2 * (-1) ** (n + 1)) / n },
  },
  {
    id: "onda-triangular", nome: "Onda triangular", icone: "M2 12l6-8 6 8 6-8 6 8",
    trechos: [{ u: -PI, v: 0, f: (x) => -x }, { u: 0, v: PI, f: (x) => x }],
    exato: { a0: PI, an: (n) => (2 * ((-1) ** n - 1)) / (PI * n * n), bn: () => 0 },
  },
  {
    id: "pulso", nome: "Pulso", icone: "M2 12h9V4h6v8h9",
    trechos: [{ u: -PI, v: -PI / 4, f: () => 0 }, { u: -PI / 4, v: PI / 4, f: () => 1 }, { u: PI / 4, v: PI, f: () => 0 }],
    exato: { a0: 1 / 2, an: (n) => (2 * Math.sin((n * PI) / 4)) / (n * PI), bn: () => 0 },
  },
];

export const exemploPorId = (id: string): Exemplo => EXEMPLOS.find((e) => e.id === id) ?? EXEMPLOS[0];
