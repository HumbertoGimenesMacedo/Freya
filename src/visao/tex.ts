// Rótulos em LaTeX já desenhados (vindos da compilação) e a composição de números a partir dos glifos.
import R from "virtual:freya-tex";

/** Desenho de um rótulo: conteúdo SVG, largura e alturas acima (a) e abaixo (d) da linha de base, em milésimos de em. */
export interface RotuloTex {
  readonly s: string;
  readonly w: number;
  readonly a: number;
  readonly d: number;
}
export interface RotulosTex {
  readonly r: Readonly<Record<string, RotuloTex>>;
  readonly g: Readonly<Record<string, RotuloTex>>;
}

const UN = 1000;

export function rotulo(chave: string): RotuloTex {
  const r = R.r[chave];
  if (!r) throw new Error("Rótulo inexistente: " + chave);
  return r;
}

/** Rótulos lado a lado, como numa mesma fórmula. */
export function junta(partes: readonly RotuloTex[]): RotuloTex {
  let x = 0, a = 0, d = 0, s = "";
  for (const p of partes) {
    s += x ? `<g transform="translate(${+x.toFixed(1)},0)">${p.s}</g>` : p.s;
    x += p.w;
    a = Math.max(a, p.a);
    d = Math.max(d, p.d);
  }
  return { s, w: x, a, d };
}

const numeros = new Map<string, RotuloTex>();
/** Número escrito com os glifos do LaTeX; aceita algarismos, vírgula e o sinal de menos "−". */
export function texNum(t: string): RotuloTex {
  let r = numeros.get(t);
  if (!r) {
    r = junta([...t].map((c) => {
      const g = R.g[c];
      if (!g) throw new Error(`Glifo inexistente: "${c}"`);
      return g;
    }));
    numeros.set(t, r);
  }
  return r;
}

/** Separador decimal da página: vírgula em português, ponto em inglês. */
let separador = ",";
export function defineSeparador(s: "," | "."): void { separador = s; }
export const separadorDecimal = (): string => separador;

/** v com c casas, o separador decimal da página e "−" para negativos (zero não leva sinal). */
export function decimal(v: number, c: number): string {
  const t = Math.abs(v).toFixed(c);
  return (v < 0 && /[1-9]/.test(t) ? "−" : "") + t.replace(".", separador);
}

/** Tira os zeros à direita depois do separador: "1,0" → "1", "0,50" → "0,5". */
export const semZerosFinais = (t: string): string => (/[,.]/.test(t) ? t.replace(/0+$/, "").replace(/[,.]$/, "") : t);

/**
 * Notação científica com quatro algarismos significativos: a mantissa, de 1 a 9,999, e o expoente de 10. Zero (ou
 * menos que 10^−20, abaixo do que o cálculo distingue de zero) volta como "0", sem potência.
 */
export function cientifico(v: number): { m: string; e: number | null } {
  if (!(v >= 1e-20)) return { m: "0", e: null };
  let e = Math.floor(Math.log10(v)), mt = (v / 10 ** e).toFixed(3);
  if (+mt >= 10) { e++; mt = (v / 10 ** e).toFixed(3); }
  return { m: mt.replace(".", separador), e: Math.min(3, e) };
}

/** O número em notação científica, em LaTeX: 5,038 × 10^−1. */
export function cientificoTex(v: number): RotuloTex {
  const { m, e } = cientifico(v);
  return e === null ? texNum(m) : junta([texNum(m), rotulo("vezes:" + e)]);
}

/** O mesmo em texto, para os leitores de tela: "5,038 × 10^-1". */
export function cientificoTexto(v: number): string {
  const { m, e } = cientifico(v);
  return e === null ? m : `${m} × 10^${e}`;
}

/** SVG para pôr no meio do texto da página, alinhado à linha de base, em corpo px. */
export function emLinha(r: RotuloTex, px: number): string {
  const k = px / UN;
  return `<svg class="tex" width="${(r.w * k).toFixed(2)}" height="${((r.a + r.d) * k).toFixed(2)}" viewBox="0 ${-r.a} ${r.w} ${r.a + r.d}" style="vertical-align:${(-r.d * k).toFixed(2)}px" aria-hidden="true">${r.s}</svg>`;
}

/** Âncora do rótulo: cb centro-base, db direita-base, eb esquerda-base, dm direita-meio. */
export type Ancora = "cb" | "db" | "eb" | "dm";

/** SVG aninhado para a camada de rótulos de um gráfico, com a âncora em (x, y). */
export function poe(r: RotuloTex, px: number, x: number, y: number, ancora: Ancora, cor: string, op = 1): string {
  if (op <= 0.004) return "";
  const k = px / UN, w = r.w * k, a = r.a * k, h = (r.a + r.d) * k;
  let X = x, Y = y - a;
  if (ancora === "cb") X = x - w / 2;
  else if (ancora === "db") X = x - w;
  else if (ancora === "dm") { X = x - w; Y = y + 0.32 * px - a; } // o meio dos algarismos fica na altura y
  return `<svg x="${X.toFixed(1)}" y="${Y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" viewBox="0 ${-r.a} ${r.w} ${r.a + r.d}" overflow="visible" style="color:${cor}${op < 1 ? ";opacity:" + op.toFixed(3) : ""}">${r.s}</svg>`;
}
