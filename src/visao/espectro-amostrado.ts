// Espectro do sinal amostrado, T_s G_δ(f) = Σ_n G(f − nf_s): os impulsos de G(f) em grafite, os das cópias em
// azul e a faixa |f| < f_s/2, a única que a fórmula de interpolação deixa passar. Cópia dentro da faixa é aliasing
// e fica em laranja; G(f) fora dela se perde e fica apagado.
import { copias } from "../modelo/nyquist";
import { opacidadeDe } from "./cena";
import type { CenaAmostragem } from "./cena-amostragem";
import { poe, rotulo, texNum } from "./tex";
import { geometria, Tela, type Cores, type Geometria } from "./tela";

const FMAX = 50, FLO = -FMAX - 3, FHI = FMAX + 3, YHI = 1.22;
const MARCAS_F = [-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50];

export class EspectroAmostrado {
  readonly tela: Tela;

  constructor(el: HTMLElement) {
    this.tela = new Tela(el);
  }

  geometria(): Geometria {
    return geometria(this.tela, 26, this.tela.W < 560 ? 42 : 46);
  }

  desenha(c: CenaAmostragem, cores: Cores): void {
    const T = this.tela, ctx = T.ctx, g0 = this.geometria();
    if (!T.W || !T.H) return;
    const sx = g0.pw / (FHI - FLO), sy = g0.ph / YHI;
    const X = (f: number) => g0.x0 + (f - FLO) * sx, Y = (y: number) => g0.y0 + g0.ph - y * sy;
    const d = c.destaque, metade = c.fs / 2, xa = X(-metade), xb = X(metade);
    const opFaixa = opacidadeDe(d, "faixa", "interpolacao"), opG = opacidadeDe(d, "g"), opC = opacidadeDe(d, "copias");
    ctx.clearRect(0, 0, T.W, T.H);

    // a faixa |f| < f_s/2
    ctx.globalAlpha = opFaixa;
    ctx.fillStyle = cores.banda;
    ctx.fillRect(xa, g0.y0, xb - xa, g0.ph);
    if (d.qual === "faixa" || d.qual === "interpolacao") { ctx.globalAlpha = d.p; ctx.fillRect(xa, g0.y0, xb - xa, g0.ph); }
    ctx.globalAlpha = 0.55 * opFaixa;
    ctx.strokeStyle = cores.soma;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    for (const x of [xa, xb]) { ctx.moveTo(x, g0.y0); ctx.lineTo(x, g0.y0 + g0.ph); }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    // grade e eixo
    ctx.strokeStyle = cores.grade;
    ctx.beginPath();
    for (const f of MARCAS_F) { ctx.moveTo(X(f), g0.y0); ctx.lineTo(X(f), g0.y0 + g0.ph); }
    for (const y of [0.5, 1]) { ctx.moveTo(g0.x0, Y(y)); ctx.lineTo(g0.x0 + g0.pw, Y(y)); }
    ctx.stroke();
    ctx.strokeStyle = cores.eixo;
    ctx.beginPath();
    ctx.moveTo(g0.x0, Y(0));
    ctx.lineTo(g0.x0 + g0.pw, Y(0));
    ctx.stroke();

    // os impulsos, como setas do zero até o peso
    for (const i of copias(c.fs, FMAX + 2)) {
      const dentro = Math.abs(i.f) < metade - 1e-9, borda = Math.abs(Math.abs(i.f) - metade) < 1e-9;
      const cor = i.original ? cores.grafite : dentro ? cores.erro : cores.soma;
      const op = i.original ? (dentro || borda ? 1 : 0.4) * opG : (dentro ? 1 : 0.6) * opC;
      const x = X(i.f), y = Y(i.peso), largo = (i.original ? d.qual === "g" : d.qual === "copias") ? d.p : 0;
      ctx.globalAlpha = op;
      ctx.strokeStyle = ctx.fillStyle = cor;
      ctx.lineWidth = 1.75 + largo;
      ctx.beginPath();
      ctx.moveTo(x, Y(0));
      ctx.lineTo(x, y + 8);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4.5 - largo, y + 9);
      ctx.lineTo(x + 4.5 + largo, y + 9);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // rótulos: refeitos a cada quadro, porque as bordas da faixa andam com f_s
    const o: string[] = [], px = g0.estreito ? 13 : 14.5, cor = "var(--suave)", passo = 10 * sx < 38 ? 20 : 10; // no celular, de 20 em 20 Hz
    for (const f of MARCAS_F) if (f % passo === 0) o.push(poe(texNum(f < 0 ? "−" + -f : String(f)), px, X(f), g0.y0 + g0.ph + 21, "cb", cor));
    o.push(poe(rotulo("f(Hz)"), px + 2, g0.x0 + g0.pw / 2, g0.y0 + g0.ph + 40, "cb", "var(--tinta)"));
    o.push(poe(rotulo("meio"), px, g0.x0 - 9, Y(0.5), "dm", cor));
    o.push(poe(texNum("1"), px, g0.x0 - 9, Y(1), "dm", cor));
    o.push(poe(rotulo("TsGd"), px, g0.x0 - 4, g0.y0 - 8, "eb", cor));
    o.push(poe(rotulo("-fs/2"), px, xa - 4, g0.y0 + 16, "db", "var(--soma)", opFaixa));
    o.push(poe(rotulo("fs/2"), px, xb + 4, g0.y0 + 16, "eb", "var(--soma)", opFaixa));
    T.ov.innerHTML = o.join("");
  }
}
