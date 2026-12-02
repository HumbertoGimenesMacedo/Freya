// Espectro e coeficientes: um traço por termo da série.
//   Fourier: unilateral (A_n, φ_n) para n = 0..60 ou bilateral (|c_n|, arg c_n) para n = −60..60.
//   Legendre e Bessel: c_n (escala linear, com sinal) ou |c_n| (escala logarítmica).
// Em azul os termos que estão em S_N(x); a linha tracejada marca o corte em N.
import { bilateral, unilateral } from "../modelo/espectro";
import { FAMILIAS, NMAX, type Expansao } from "../modelo/expansao";
import { opacidadeDe, type Cena, type ModoEspectro } from "./cena";
import { MARCAS_FASE, marcasY } from "./eixos";
import { poe, rotulo, separadorDecimal, texNum, type RotuloTex } from "./tex";
import { geometria, Tela, type Cores, type Geometria } from "./tela";

const DPI = 2 * Math.PI, MARGEM = 9;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Eixo = "log" | "lin" | "fase";

/** Valores a desenhar: v[n − n0] para n = n0..n1 (NaN: termo nulo, não desenhado). */
interface Dados { readonly n0: number; readonly n1: number; readonly v: Float64Array; readonly eixo: Eixo; readonly rotuloY: string; readonly bilateral: boolean }
/** Faixa vertical (em log10 no eixo log) e as marcas. */
interface EscalaY { readonly lo: number; readonly hi: number; readonly marcas: readonly { v: number; r: RotuloTex }[] }

const cacheDados = new WeakMap<Expansao, Map<string, Dados>>();
/** As escalas guardadas valem para um separador decimal: as marcas da escala linear têm vírgula ou ponto. */
const cacheEscala = new WeakMap<Dados, { readonly sep: string; readonly e: EscalaY }>();

function dados(e: Expansao, m: ModoEspectro): Dados {
  const chave = e.familia === "fourier" ? `${m.lado}|${m.grandeza}|${m.grandeza === "fase" ? "" : m.escala}` : m.escala;
  let porModo = cacheDados.get(e);
  if (!porModo) { porModo = new Map(); cacheDados.set(e, porModo); }
  let d = porModo.get(chave);
  if (d) return d;
  const tol = 1e-12 * e.ampMax, N = e.nMax, limpa = (x: number) => (Math.abs(x) < tol ? NaN : x);
  if (e.familia === "fourier") {
    if (m.lado === "uni") {
      const { A, fase } = unilateral(e);
      d = m.grandeza === "fase"
        ? { n0: 0, n1: N, v: fase, eixo: "fase", rotuloY: "esp:fase", bilateral: false }
        : { n0: 0, n1: N, v: A.map(limpa), eixo: m.escala, rotuloY: "esp:A", bilateral: false };
    } else {
      const b = bilateral(e);
      d = m.grandeza === "fase"
        ? { n0: -N, n1: N, v: b.arg, eixo: "fase", rotuloY: "esp:argc", bilateral: true }
        : { n0: -N, n1: N, v: b.modulo.map(limpa), eixo: m.escala, rotuloY: "esp:modc", bilateral: true };
    }
  } else {
    const n0 = FAMILIAS[e.familia].primeiro, v = new Float64Array(N - n0 + 1);
    for (let n = n0; n <= N; n++) v[n - n0] = limpa(m.escala === "log" ? Math.abs(e.c[n]) : e.c[n]);
    d = { n0, n1: N, v, eixo: m.escala, rotuloY: m.escala === "log" ? "esp:modc" : "esp:c", bilateral: false };
  }
  porModo.set(chave, d);
  return d;
}

function escalaY(d: Dados, q: number): EscalaY {
  const guardada = cacheEscala.get(d), sep = separadorDecimal();
  if (guardada && guardada.sep === sep) return guardada.e;
  let e: EscalaY;
  if (d.eixo === "fase") {
    e = { lo: -Math.PI - 0.35, hi: Math.PI + 0.35, marcas: MARCAS_FASE.map(([v, chave]) => ({ v, r: rotulo(chave) })) };
  } else if (d.eixo === "log") {
    let lo = Infinity, hi = -Infinity;
    for (const v of d.v) if (v > 0) { const l = Math.log10(v); lo = Math.min(lo, l); hi = Math.max(hi, l); }
    if (!Number.isFinite(lo)) { lo = -1; hi = 0; }
    const dlo = Math.floor(lo + 1e-9), dhi = Math.max(dlo + 1, hi + 0.15), marcas = [];
    for (let k = dlo; k <= Math.floor(dhi + 1e-9); k++) marcas.push({ v: k, r: rotulo("dec:" + Math.max(-16, Math.min(2, k))) });
    e = { lo: dlo, hi: dhi, marcas };
  } else {
    let lo = 0, hi = 0;
    for (const v of d.v) if (Number.isFinite(v)) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    const folga = 0.08 * (hi - lo || 1);
    lo = lo < 0 ? lo - folga : 0;
    hi = hi > 0 ? hi + folga : 0;
    e = { lo, hi, marcas: marcasY(lo, hi, q) };
  }
  cacheEscala.set(d, { sep, e });
  return e;
}

export class Espectro {
  readonly tela: Tela;
  private faixaN: [number, number] = [0, NMAX]; // n do primeiro e do último traço no eixo

  constructor(el: HTMLElement) {
    this.tela = new Tela(el);
  }

  geometria(): Geometria {
    return geometria(this.tela, 30, 44);
  }

  /** O N que corresponde a um ponto da tela: o |n| do traço mais próximo. */
  nDoPonto(clientX: number): number {
    const r = this.tela.el.getBoundingClientRect(), g = this.geometria(), [a, b] = this.faixaN;
    return Math.abs(Math.round(a + ((clientX - r.left - g.x0 - MARGEM) / (g.pw - 2 * MARGEM)) * (b - a)));
  }

  desenha(c: Cena, cores: Cores, refazRotulos: boolean): void {
    const T = this.tela, ctx = T.ctx, g = this.geometria();
    if (!T.W || !T.H) return;
    ctx.clearRect(0, 0, T.W, T.H);
    const q = g.ph < 150 ? 3 : 4, dN = dados(c.expansao, c.modo), eN = escalaY(dN, q);
    const pE = c.anterior ? c.anterior.p : 1, dV = c.anterior ? dados(c.anterior.expansao, c.modo) : null, eV = dV ? escalaY(dV, q) : null;
    const lo = eV ? lerp(eV.lo, eN.lo, pE) : eN.lo, hi = eV ? lerp(eV.hi, eN.hi, pE) : eN.hi;
    const [na, nb] = (this.faixaN = dN.bilateral ? [-NMAX, NMAX] : [0, NMAX]);
    const X = (n: number) => g.x0 + MARGEM + ((n - na) / (nb - na)) * (g.pw - 2 * MARGEM);
    const Y = (v: number) => g.y0 + g.ph - ((v - lo) / (hi - lo)) * g.ph;
    const T_ = dN.eixo === "log" ? Math.log10 : (v: number) => v; // valor no eixo
    const base = dN.eixo === "log" ? g.y0 + g.ph : Y(Math.max(lo, Math.min(hi, 0)));

    // marcas de y: as das duas escalas, com as comuns fixas
    const em = (m: { v: number }, outras: readonly { v: number }[]) => outras.some((o) => Math.abs(o.v - m.v) < 1e-9);
    const marcas: [{ v: number; r: RotuloTex }, number][] = eV
      ? [...eV.marcas.filter((m) => !em(m, eN.marcas)).map((m) => [m, 1 - pE] as [typeof m, number]), ...eN.marcas.map((m) => [m, em(m, eV.marcas) ? 1 : pE] as [typeof m, number])]
      : eN.marcas.map((m) => [m, 1]);
    const dentro = (v: number) => v >= lo - 1e-9 && v <= hi + 1e-9;
    ctx.lineWidth = 1;
    for (const [m, op] of marcas) {
      if (!dentro(m.v)) continue;
      ctx.globalAlpha = op;
      ctx.strokeStyle = m.v === 0 && dN.eixo !== "log" ? cores.eixo : cores.grade;
      const y = Math.round(Y(m.v)) + 0.5;
      ctx.beginPath(); ctx.moveTo(g.x0, y); ctx.lineTo(g.x0 + g.pw, y); ctx.stroke();
    }

    // traços; com outra fórmula destacada, caem a 30 %
    const nu = c.nu, so = cores.soma3, fo = cores.fora3, opD = opacidadeDe(c.destaque, "espectro", "soma");
    const hastes = (d: Dados, op0: number, atual: boolean) => {
      const op = op0 * opD;
      if (op <= 0.01) return;
      ctx.lineCap = "round";
      for (let n = d.n0; n <= d.n1; n++) {
        const v = d.v[n - d.n0];
        if (!Number.isFinite(v)) continue; // termo nulo
        const k = Math.abs(n), w = !atual ? 0 : k === 0 ? 1 : Math.max(0, Math.min(1, nu - k + 1)); // 1 se o termo está em S_N
        const cor = `rgb(${[0, 1, 2].map((i) => Math.round(fo[i] + (so[i] - fo[i]) * w))})`, x = X(n), y = Y(T_(v));
        ctx.globalAlpha = op;
        ctx.strokeStyle = cor;
        ctx.lineWidth = 1.5 + 0.6 * w;
        ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, y); ctx.stroke();
        ctx.fillStyle = cor;
        ctx.beginPath(); ctx.arc(x, y, 3 + 0.5 * w, 0, DPI); ctx.fill();
      }
    };
    if (dV) hastes(dV, 1 - pE, false);
    hastes(dN, pE, true);

    // corte entre os termos que estão e os que não estão em S_N(x)
    if (nu < NMAX) {
      ctx.globalAlpha = 0.55 * pE * opD;
      ctx.strokeStyle = cores.soma;
      ctx.lineWidth = 1.25;
      ctx.setLineDash([3, 4]);
      for (const s of dN.bilateral ? [-1, 1] : [1]) {
        const xc = X(s * (nu + 0.5));
        ctx.beginPath(); ctx.moveTo(xc, g.y0 - 6); ctx.lineTo(xc, g.y0 + g.ph); ctx.stroke();
      }
      ctx.setLineDash([]);
    }
    ctx.globalAlpha = 1;

    if (refazRotulos || c.anterior) {
      const o: string[] = [], px = g.estreito ? 13 : 14, cor = "var(--suave)", passo = dN.bilateral ? (g.estreito ? 30 : 20) : g.estreito ? 20 : 10;
      for (const [m, op] of marcas) if (dentro(m.v)) o.push(poe(m.r, px, g.x0 - 9, Y(m.v), "dm", cor, op));
      for (let n = na; n <= nb; n += passo) o.push(poe(texNum((n < 0 ? "−" : "") + Math.abs(n)), px, X(n), g.y0 + g.ph + 20, "cb", cor));
      o.push(poe(rotulo("n"), px + 2, g.x0 + g.pw / 2, g.y0 + g.ph + 39, "cb", "var(--tinta)"));
      o.push(poe(rotulo(dN.rotuloY), px + 1, g.x0, 17, "eb", "var(--tinta)"));
      T.ov.innerHTML = o.join("");
    }
  }
}
