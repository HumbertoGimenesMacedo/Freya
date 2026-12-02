// Monta a Freya: os controladores ligam o modelo (src/modelo) à visão (src/visao). A língua vem primeiro, porque
// dela dependem o separador decimal e os textos que os outros escrevem; as abas, por último, abrem a do endereço.
import "./estilo.css";
import { ControladorAbas } from "./controlador/abas";
import { ControladorAmostragem } from "./controlador/amostragem";
import { ControladorIdioma } from "./controlador/idioma";
import { ControladorNotas } from "./controlador/notas";
import { ControladorSeries } from "./controlador/series";
import { Espectro } from "./visao/espectro";
import { EspectroAmostrado } from "./visao/espectro-amostrado";
import { GraficoAmostras } from "./visao/grafico-amostras";
import { GraficoPrincipal } from "./visao/grafico";
import { Pagina } from "./visao/pagina";
import { Painel } from "./visao/painel";
import { PainelAmostragem } from "./visao/painel-amostragem";

const pagina = new Pagina();
new ControladorIdioma(pagina.idioma);
const painel = new Painel(), painelA = new PainelAmostragem();
const series = new ControladorSeries(new GraficoPrincipal(painel.tela1), new Espectro(painel.tela2), painel);
const amostragem = new ControladorAmostragem(new GraficoAmostras(painelA.tela1), new EspectroAmostrado(painelA.tela2), painelA);
new ControladorAbas(pagina, series, amostragem, new ControladorNotas(pagina));
pagina.revela();
pagina.soltaAnimacoes();
