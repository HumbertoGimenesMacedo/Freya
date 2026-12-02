// Plugin do Vite que transforma todo o LaTeX da Freya em SVG durante a compilação, com o MathJax 4
// (fonte New Computer Modern). O navegador não carrega o MathJax: recebe só os desenhos dos glifos.
//
// - No index.html, <tex>…</tex> (em linha) e <texd>…</texd> (em destaque) viram <svg>.
// - Os blocos <div class="troca" data-troca="f|c"></div> recebem as fórmulas de cada exemplo.
// - <!--DEFS--> vira um <svg> oculto com cada glifo definido uma única vez; os demais o reutilizam com <use>.
// - O <nav id="exemplos"> recebe os botões dos exemplos da família inicial, com os nomes nas duas línguas: o topo
//   sai com a altura final, e a página não pula quando o programa refaz os botões ao começar.
// - Em português o seno se escreve sen: a fórmula com \sin sai duas vezes, com sen em <span lang="pt"> e com sin
//   em <span lang="en">, e a página mostra a da sua língua.
// - O módulo virtual "virtual:freya-tex" entrega ao programa os rótulos dos gráficos e os glifos avulsos.
import { createRequire } from "node:module";
import type { Plugin } from "vite";
import { EXEMPLOS } from "../src/modelo/exemplos.ts";
import { TEX_EXEMPLOS } from "../src/modelo/exemplos-tex.ts";
import { botoesExemplos } from "../src/visao/botoes-exemplos.ts";
import { GLIFOS, ROTULOS } from "./rotulos.ts";

const require = createRequire(import.meta.url);
const ID = "virtual:freya-tex", ID_RESOLVIDO = "\0" + ID;

interface MathJaxNo {
  tex2svgPromise(tex: string, opcoes: { display: boolean }): Promise<unknown>;
  startup: { adaptor: { outerHTML(no: unknown): string } };
}
/** Resultado do MathJax: conteúdo do <svg>, viewBox (milésimos de em) e medidas em ex. */
interface Desenho { interno: string; vb: number[]; va: string; w: string; h: string }

const escapa = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const TEM_SENO = /\\sin(?![a-zA-Z])/, SENO = /\\sin(?![a-zA-Z])/g;
/** A fórmula em português: sen no lugar de sin. */
export const emPortugues = (tex: string): string => tex.replace(SENO, "\\operatorname{sen}");

export function latexPreRenderizado(): Plugin {
  let mj: Promise<MathJaxNo> | undefined;
  let fila: Promise<unknown> = Promise.resolve(); // o MathJax trabalha uma fórmula por vez
  let rotulos: Promise<string> | undefined;
  const glifos = new Map<string, string>(); // d do <path> -> id
  const feitos = new Map<string, Promise<Desenho>>();

  const mathjax = () => (mj ??= require("mathjax").init({ loader: { load: ["input/tex", "output/svg"] }, svg: { fontCache: "none", linebreaks: { inline: false } } }));

  // troca cada <path d="…"> por <use href="#id">, guardando o d uma só vez
  const semCaminhos = (s: string) =>
    s.replace(/<path([^>]*?) d="([^"]+)"([^>]*?)>(?:<\/path>)?/g, (_m, a1: string, d: string, a3: string) => {
      let id = glifos.get(d);
      if (!id) { id = "g" + glifos.size.toString(36); glifos.set(d, id); }
      return `<use href="#${id}"${(a1 + a3).replace(/\/\s*$/, "")}/>`;
    });

  function desenha(tex: string, display: boolean): Promise<Desenho> {
    const chave = (display ? "d|" : "i|") + tex;
    let p = feitos.get(chave);
    if (!p) {
      p = (fila = fila.then(async () => {
        const MJ = await mathjax();
        const html = MJ.startup.adaptor.outerHTML(await MJ.tex2svgPromise(tex, { display }));
        if (/merror|data-mjx-error/.test(html)) throw new Error("Erro de LaTeX em: " + tex);
        const m = html.match(/<svg([^>]*)>([\s\S]*)<\/svg>/);
        if (!m) throw new Error("MathJax não devolveu SVG para: " + tex);
        const at = m[1], interno = semCaminhos(m[2].replace(/ data-[a-z-]+="[^"]*"/g, ""));
        const vb = (at.match(/viewBox="([^"]+)"/)?.[1] ?? "0 0 0 0").trim().split(/\s+/).map(Number);
        const va = at.match(/vertical-align: ?([-\d.]+)ex/)?.[1] ?? "0";
        const w = at.match(/width="([\d.]+)ex"/)?.[1] ?? "0", h = at.match(/height="([\d.]+)ex"/)?.[1] ?? "0";
        return { interno, vb, va, w, h };
      })) as Promise<Desenho>;
      feitos.set(chave, p);
    }
    return p;
  }

  // rótulo para o programa: conteúdo, largura e alturas acima (a) e abaixo (d) da linha de base, em milésimos de em
  const paraJS = (r: Desenho) => ({ s: r.interno, w: +r.vb[2].toFixed(1), a: +(-r.vb[1]).toFixed(1), d: +(r.vb[3] + r.vb[1]).toFixed(1) });
  const emLinha = (r: Desenho, tex: string, classe: string) =>
    `<svg class="${classe}" width="${r.w}ex" height="${r.h}ex" viewBox="${r.vb.join(" ")}" style="vertical-align:${r.va}ex" role="img" aria-label="${escapa(tex)}">${r.interno}</svg>`;

  /** A fórmula em SVG; com seno, uma em cada língua. */
  async function nasDuasLinguas(tex: string, destaque: boolean): Promise<string> {
    const classe = destaque ? "texd" : "tex", svg = async (t: string) => emLinha(await desenha(t, destaque), t, classe);
    if (!TEM_SENO.test(tex)) return svg(tex);
    return `<span lang="pt">${await svg(emPortugues(tex))}</span><span lang="en">${await svg(tex)}</span>`;
  }

  function jsonRotulos(): Promise<string> {
    return (rotulos ??= (async () => {
      const R: { r: Record<string, unknown>; g: Record<string, unknown> } = { r: {}, g: {} };
      for (const [k, t] of Object.entries(ROTULOS)) R.r[k] = paraJS(await desenha(t, false));
      for (const [k, t] of Object.entries(GLIFOS)) R.g[k] = paraJS(await desenha(t, false));
      return JSON.stringify(R);
    })());
  }

  return {
    name: "freya-latex",
    resolveId: (id) => (id === ID ? ID_RESOLVIDO : undefined),
    async load(id) {
      if (id === ID_RESOLVIDO) return `export default ${await jsonRotulos()};`;
    },
    transformIndexHtml: {
      order: "pre",
      async handler(html) {
        await jsonRotulos(); // os glifos dos rótulos entram primeiro, para as definições saírem completas
        const iniciais = EXEMPLOS.fourier, navExemplos = /(<nav\b[^>]*\bid="exemplos"[^>]*>)(<\/nav>)/;
        if (!navExemplos.test(html)) throw new Error('Falta o <nav id="exemplos"></nav> vazio no index.html');
        const nomes = (e: { nome: string; nomeEn: string }) => `<span lang="pt">${escapa(e.nome)}</span><span lang="en">${escapa(e.nomeEn)}</span>`;
        html = html.replace(navExemplos, (_, abre: string, fecha: string) => abre + botoesExemplos(iniciais, nomes, iniciais[0].id) + fecha);
        for (const qual of ["f", "c"] as const) {
          let blocos = "";
          // o exemplo inicial já sai à vista, como o programa o deixa ao começar
          for (const [id, e] of Object.entries(TEX_EXEMPLOS)) blocos += `<div class="eq${id === iniciais[0].id ? " ativo" : ""}" data-ex="${id}">${await nasDuasLinguas(e[qual], true)}</div>`;
          html = html.replace(`<div class="troca" data-troca="${qual}"></div>`, () => `<div class="troca" data-troca="${qual}">${blocos}</div>`);
        }
        let saida = "", pos = 0;
        for (const m of html.matchAll(/<texd>([\s\S]*?)<\/texd>|<tex>([\s\S]*?)<\/tex>/g)) {
          const destaque = m[1] !== undefined, tex = (m[1] ?? m[2]).trim();
          saida += html.slice(pos, m.index) + (await nasDuasLinguas(tex, destaque));
          pos = (m.index ?? 0) + m[0].length;
        }
        html = saida + html.slice(pos);
        const caminhos = [...glifos].map(([d, id]) => `<path id="${id}" d="${d}"/>`).join("");
        html = html.replace("<!--DEFS-->", () => `<svg id="tex-defs" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true"><defs>${caminhos}</defs></svg>`);
        if (/<\/?texd?>|<!--DEFS-->/.test(html)) throw new Error("Sobrou marcador de LaTeX no index.html");
        return html;
      },
    },
  };
}
