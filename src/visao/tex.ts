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

/** v com c casas, vírgula decimal e "−" para negativos (zero não leva sinal). */
export function decimal(v: number, c: number): string {
  const t = Math.abs(v).toFixed(c);
  return (v < 0 && /[1-9]/.test(t) ? "−" : "") + t.replace(".", ",");
}

/** Tira os zeros à direita depois da vírgula: "1,0" → "1", "0,50" → "0,5". */
export const semZerosFinais = (t: string): string => (t.includes(",") ? t.replace(/0+$/, "").replace(/,$/, "") : t);

/** Quatro algarismos significativos: mantissa e expoente de 10 (null quando não precisa de potência). */
export function formataNumero(v: number): { m: string; e: number | null } {
  if (!(v > 0)) return { m: "0", e: null };
  const e = Math.floor(Math.log10(v));
  if (e >= -3) return { m: decimal(v, Math.max(0, 3 - e)), e: null };
  let m = v / 10 ** e, ee = e, mt = m.toFixed(2);
  if (+mt >= 10) { ee++; m /= 10; mt = m.toFixed(2); }
  return { m: mt.replace(".", ","), e: Math.max(-16, ee) };
}

export function numeroTex(v: number): RotuloTex {
  const { m, e } = formataNumero(v);
  return e === null ? texNum(m) : junta([texNum(m), rotulo("vezes:" + e)]);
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
