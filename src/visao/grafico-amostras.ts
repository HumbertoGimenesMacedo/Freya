// Sinal e amostras, no tempo: g(t) em grafite, as amostras g(nT_s) em azul e a soma da fórmula de interpolação,
// em azul quando devolve g(t) e em laranja quando o aliasing a troca por outro cosseno. A janela é a do resumo,
// de 0 a 0,5 s.
import { amostras, g, interpola } from "../modelo/nyquist";
import { opacidadeDe } from "./cena";
import type { CenaAmostragem } from "./cena-amostragem";
import { decimal, poe, rotulo, semZerosFinais, texNum } from "./tex";
import { geometria, mistura, Tela, type Cores, type Geometria } from "./tela";

const T0 = 0, T1 = 0.5, YLO = -1.3, YHI = 1.3;
const MARCAS_T = [0, 0.1, 0.2, 0.3, 0.4, 0.5], MARCAS_Y = [-1, -0.5, 0, 0.5, 1];

export class GraficoAmostras {
  readonly tela: Tela;
  private ts = new Float64Array(0);
  private ys = new Float64Array(0);
  private feito = ""; // f_s e número de pontos da última interpolação

  constructor(el: HTMLElement) {
    this.tela = new Tela(el);
  }

  geometria(): Geometria {
    return geometria(this.tela, 10, this.tela.W < 560 ? 42 : 48);
  }

  desenha(c: CenaAmostragem, cores: Cores, refazRotulos: boolean): void {
    const T = this.tela, ctx = T.ctx, g0 = this.geometria();
    if (!T.W || !T.H) return;
    const sx = g0.pw / (T1 - T0), sy = g0.ph / (YHI - YLO);
    const X = (t: number) => g0.x0 + (t - T0) * sx, Y = (y: number) => g0.y0 + g0.ph - (y - YLO) * sy;
    const d = c.destaque, opG = opacidadeDe(d, "g"), opA = opacidadeDe(d, "amostras"), opR = opacidadeDe(d, "interpolacao");
    ctx.clearRect(0, 0, T.W, T.H);
    ctx.lineJoin = ctx.lineCap = "round";

    // grade e eixo
    ctx.lineWidth = 1;
    ctx.strokeStyle = cores.grade;
    ctx.beginPath();
    for (const t of MARCAS_T) { ctx.moveTo(X(t), g0.y0); ctx.lineTo(X(t), g0.y0 + g0.ph); }
    for (const y of MARCAS_Y) if (y !== 0) { ctx.moveTo(g0.x0, Y(y)); ctx.lineTo(g0.x0 + g0.pw, Y(y)); }
    ctx.stroke();
    ctx.strokeStyle = cores.eixo;
    ctx.beginPath();
    ctx.moveTo(g0.x0, Y(0));
    ctx.lineTo(g0.x0 + g0.pw, Y(0));
    ctx.stroke();

    // g(t)
    const k = Math.max(200, Math.ceil(g0.pw / 1.5));
    ctx.globalAlpha = opG;
    ctx.strokeStyle = cores.grafite;
    ctx.lineWidth = d.qual === "g" ? 1.75 + d.p : 1.75;
    ctx.beginPath();
    for (let i = 0; i <= k; i++) { const t = T0 + ((T1 - T0) * i) / k; if (i) ctx.lineTo(X(t), Y(g(t))); else ctx.moveTo(X(t), Y(g(t))); }
    ctx.stroke();

    // a soma da interpolação, feita de novo só quando f_s ou a largura mudam
    const kr = Math.min(700, Math.max(200, Math.round(g0.pw / 2))), chave = `${c.fs}|${kr}`;
    if (chave !== this.feito) {
      if (this.ts.length !== kr + 1) { this.ts = Float64Array.from({ length: kr + 1 }, (_, i) => T0 + ((T1 - T0) * i) / kr); this.ys = new Float64Array(kr + 1); }
      interpola(c.fs, this.ts, this.ys);
      this.feito = chave;
    }
    ctx.globalAlpha = opR;
    ctx.strokeStyle = mistura(cores.soma3, cores.erro3, c.alias);
    ctx.lineWidth = d.qual === "interpolacao" ? 2.5 + d.p : 2.5;
    ctx.beginPath();
    for (let i = 0; i <= kr; i++) { const x = X(this.ts[i]), y = Y(Math.max(YLO, Math.min(YHI, this.ys[i]))); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.stroke();

    // as amostras: uma haste do zero até g(nT_s) e um ponto
    const pts = amostras(c.fs, T0, T1), raio = (g0.estreito ? 3.4 : 4) + (d.qual === "amostras" ? 1.2 * d.p : 0);
    ctx.globalAlpha = 0.5 * opA;
    ctx.strokeStyle = cores.soma;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (const a of pts) { ctx.moveTo(X(a.t), Y(0)); ctx.lineTo(X(a.t), Y(a.v)); }
    ctx.stroke();
    ctx.globalAlpha = opA;
    ctx.fillStyle = cores.soma;
    ctx.strokeStyle = cores.papel;
    ctx.lineWidth = 1.5;
    for (const a of pts) { ctx.beginPath(); ctx.arc(X(a.t), Y(a.v), raio, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); }
    ctx.globalAlpha = 1;

    if (refazRotulos) {
      const o: string[] = [], px = g0.estreito ? 13 : 14.5, cor = "var(--suave)";
      for (const y of MARCAS_Y) o.push(poe(texNum(semZerosFinais(decimal(y, 1))), px, g0.x0 - 9, Y(y), "dm", cor));
      for (const t of MARCAS_T) o.push(poe(texNum(semZerosFinais(decimal(t, 1))), px, X(t), g0.y0 + g0.ph + 21, "cb", cor));
      o.push(poe(rotulo("t(s)"), px + 2, g0.x0 + g0.pw / 2, g0.y0 + g0.ph + 41, "cb", "var(--tinta)"));
      T.ov.innerHTML = o.join("");
    }
  }
}
