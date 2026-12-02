// Uma área de desenho: canvas para as curvas e, por cima, um SVG para os rótulos em LaTeX.

export type RGB = readonly [number, number, number];

export interface Cores {
  readonly papel: string; readonly tinta: string; readonly suave: string; readonly linha: string; readonly grade: string;
  readonly eixo: string; readonly grafite: string; readonly soma: string; readonly erro: string; readonly fora: string;
  readonly soma3: RGB; readonly fora3: RGB; readonly erro3: RGB;
  /** Fundo da faixa |f| < f_s/2, no espectro da amostragem. */
  readonly banda: string;
}

function rgb(h: string): RGB {
  let x = h.trim().replace("#", "");
  if (x.length === 3) x = [...x].map((c) => c + c).join("");
  const n = parseInt(x, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
/** A cor a caminho de b: t = 0 é a, t = 1 é b. */
export const mistura = (a: RGB, b: RGB, t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;

/** Lê as cores do tema (variáveis CSS), que mudam com o modo escuro. */
export function leCores(): Cores {
  const cs = getComputedStyle(document.documentElement), v = (k: string) => cs.getPropertyValue("--" + k).trim();
  return {
    papel: v("papel"), tinta: v("tinta"), suave: v("suave"), linha: v("linha"), grade: v("grade"), eixo: v("eixo"),
    grafite: v("grafite"), soma: v("soma"), erro: v("erro"), fora: v("fora"), soma3: rgb(v("soma")), fora3: rgb(v("fora")),
    erro3: rgb(v("erro")), banda: v("banda"),
  };
}

export class Tela {
  readonly cv: HTMLCanvasElement;
  readonly ov: SVGSVGElement;
  readonly ctx: CanvasRenderingContext2D;
  W = 0;
  H = 0;
  private d = 0;

  constructor(readonly el: HTMLElement) {
    const cv = el.querySelector("canvas"), ov = el.querySelector<SVGSVGElement>("svg.rotulos"), ctx = cv?.getContext("2d");
    if (!cv || !ov || !ctx) throw new Error("Área de desenho incompleta: " + el.id);
    this.cv = cv;
    this.ov = ov;
    this.ctx = ctx;
  }

  /** Ajusta o canvas ao tamanho na tela e à densidade de pixels; diz se algo mudou. */
  mede(): boolean {
    const W = this.el.clientWidth, H = this.el.clientHeight, d = Math.min(3, window.devicePixelRatio || 1);
    if (W === this.W && H === this.H && d === this.d) return false;
    this.W = W;
    this.H = H;
    this.d = d;
    this.cv.width = Math.max(1, Math.round(W * d));
    this.cv.height = Math.max(1, Math.round(H * d));
    this.ctx.setTransform(d, 0, 0, d, 0, 0);
    this.ov.setAttribute("viewBox", `0 0 ${W} ${H}`);
    return true;
  }
}

/** Retângulo do gráfico dentro da tela, com margens para os rótulos. */
export interface Geometria { readonly W: number; readonly H: number; readonly x0: number; readonly y0: number; readonly pw: number; readonly ph: number; readonly estreito: boolean }

export function geometria(t: Tela, topo: number, base: number): Geometria {
  const W = t.W, H = t.H, estreito = W < 560, e = estreito ? 46 : 58, d = estreito ? 10 : 18;
  return { W, H, x0: e, y0: topo, pw: Math.max(10, W - e - d), ph: Math.max(10, H - topo - base), estreito };
}
