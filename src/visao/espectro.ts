// Espectro: o tamanho de cada termo, √(a_n² + b_n²), em escala logarítmica.
// Em azul os termos que estão em S_N(x); a linha tracejada marca o corte em N.
import { NMAX, type SerieFourier } from "../modelo/fourier";
import type { Cena } from "./cena";
import { poe, rotulo, texNum } from "./tex";
import { geometria, Tela, type Cores, type Geometria } from "./tela";

const DPI = 2 * Math.PI, MARGEM = 9;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Faixa de décadas [dlo, dhi] que contém as amplitudes não nulas; tol separa os coeficientes nulos. */
interface Escala { readonly tol: number; readonly dlo: number; readonly dhi: number }
const escalas = new WeakMap<SerieFourier, Escala>();
function escala(s: SerieFourier): Escala {
  let e = escalas.get(s);
  if (!e) {
    const tol = 1e-12 * s.ampMax;
    let lo = Infinity, hi = -Infinity;
    for (const v of s.amp) if (v > tol) { const l = Math.log10(v); lo = Math.min(lo, l); hi = Math.max(hi, l); }
    const dlo = Math.floor(lo + 1e-9);
    e = { tol, dlo, dhi: Math.max(dlo + 1, hi + 0.15) };
    escalas.set(s, e);
  }
  return e;
}

export class Espectro {
  readonly tela: Tela;

  constructor(el: HTMLElement) {
    this.tela = new Tela(el);
  }

  geometria(): Geometria {
    return geometria(this.tela, 30, 44);
  }

  private xDe(n: number, g: Geometria): number {
    return g.x0 + MARGEM + (n / NMAX) * (g.pw - 2 * MARGEM);
  }

  /** O n mais próximo de um ponto da tela (coordenada x do ponteiro). */
  nDoPonto(clientX: number): number {
    const r = this.tela.el.getBoundingClientRect(), g = this.geometria();
    return Math.round(((clientX - r.left - g.x0 - MARGEM) / (g.pw - 2 * MARGEM)) * NMAX);
  }

  desenha(c: Cena, cores: Cores, refazRotulos: boolean): void {
    const T = this.tela, ctx = T.ctx, g = this.geometria();
    if (!T.W || !T.H) return;
    ctx.clearRect(0, 0, T.W, T.H);
    const pE = c.anterior ? c.anterior.p : 1, eN = escala(c.serie), eV = c.anterior ? escala(c.anterior.serie) : null;
    const dlo = eV ? lerp(eV.dlo, eN.dlo, pE) : eN.dlo, dhi = eV ? lerp(eV.dhi, eN.dhi, pE) : eN.dhi;
    const X = (n: number) => this.xDe(n, g), Y = (l: number) => g.y0 + g.ph - ((l - dlo) / (dhi - dlo)) * g.ph, base = g.y0 + g.ph;

    // décadas: as que são das duas escalas ficam; as outras aparecem ou somem na troca de exemplo
    const decadas: [number, number][] = [];
    for (let d = Math.ceil(dlo - 1e-9); d <= Math.floor(dhi + 1e-9); d++) {
      const emN = d >= eN.dlo && d <= Math.floor(eN.dhi), emV = !!eV && d >= eV.dlo && d <= Math.floor(eV.dhi);
      decadas.push([d, emN && (emV || !eV) ? 1 : emN ? pE : 1 - pE]);
    }
    ctx.lineWidth = 1;
    ctx.strokeStyle = cores.grade;
    for (const [d, op] of decadas) { ctx.globalAlpha = op; ctx.beginPath(); const y = Math.round(Y(d)) + 0.5; ctx.moveTo(g.x0, y); ctx.lineTo(g.x0 + g.pw, y); ctx.stroke(); }

    const nu = c.nu, so = cores.soma3, fo = cores.fora3;
    const hastes = (s: SerieFourier, e: Escala, op: number, atual: boolean) => {
      if (op <= 0.01) return;
      ctx.lineCap = "round";
      for (let n = 0; n <= NMAX; n++) {
        const v = s.amp[n];
        if (v <= e.tol) continue; // coeficiente nulo
        const w = !atual ? 0 : n === 0 ? 1 : Math.max(0, Math.min(1, nu - n + 1)); // 1 se o termo está em S_N
        const cor = `rgb(${[0, 1, 2].map((i) => Math.round(fo[i] + (so[i] - fo[i]) * w))})`, x = X(n), y = Y(Math.log10(v));
        ctx.globalAlpha = op;
        ctx.strokeStyle = cor;
        ctx.lineWidth = 1.5 + 0.6 * w;
        ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, y); ctx.stroke();
        ctx.fillStyle = cor;
        ctx.beginPath(); ctx.arc(x, y, 3 + 0.5 * w, 0, DPI); ctx.fill();
        if (atual && n === c.termo && c.alfaTermo > 0.01) {
          ctx.globalAlpha = op * c.alfaTermo;
          ctx.strokeStyle = cores.termo;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(x, y, 6.5, 0, DPI); ctx.stroke();
        }
      }
    };
    if (c.anterior && eV) hastes(c.anterior.serie, eV, 1 - pE, false);
    hastes(c.serie, eN, pE, true);
    if (nu < NMAX) { // corte entre os termos que estão e os que não estão em S_N(x)
      const xc = X(nu + 0.5);
      ctx.globalAlpha = 0.55 * pE;
      ctx.strokeStyle = cores.soma;
      ctx.lineWidth = 1.25;
      ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(xc, g.y0 - 6); ctx.lineTo(xc, base); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.globalAlpha = 1;

    if (refazRotulos || c.anterior) {
      const o: string[] = [], px = g.estreito ? 13 : 14, cor = "var(--suave)";
      for (const [d, op] of decadas) o.push(poe(rotulo("dec:" + Math.max(-16, Math.min(2, d))), px, g.x0 - 9, Y(d), "dm", cor, op));
      for (let n = 0; n <= NMAX; n += g.estreito ? 20 : 10) o.push(poe(texNum(String(n)), px, X(n), base + 20, "cb", cor));
      o.push(poe(rotulo("n"), px + 2, g.x0 + g.pw / 2, base + 39, "cb", "var(--tinta)"));
      o.push(poe(rotulo("amp"), px + 1, g.x0, 17, "eb", "var(--tinta)"));
      T.ov.innerHTML = o.join("");
    }
  }
}
