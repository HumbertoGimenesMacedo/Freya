<div align="center">

# Freya

**Séries de Fourier generalizadas, um termo de cada vez.**

Fourier, Fourier–Legendre e Fourier–Bessel, e o teorema da amostragem, no navegador do computador, do tablet ou do celular, sem instalar nada. Em português e em inglês.

[![Testes e publicação](https://github.com/HumbertoGimenesMacedo/Freya/actions/workflows/pages.yml/badge.svg)](https://github.com/HumbertoGimenesMacedo/Freya/actions/workflows/pages.yml)
[![Artigo: DOI 10.33448/rsd-v12i2.40312](https://img.shields.io/badge/artigo-10.33448%2Frsd--v12i2.40312-1f4fbf)](https://doi.org/10.33448/rsd-v12i2.40312)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-5b6271)](LICENSE)

### [Abrir a Freya](https://humbertogimenesmacedo.github.io/Freya/)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/imagens/freya-escuro.gif">
  <img src=".github/imagens/freya-claro.gif" alt="A Freya somando a série de Fourier da onda quadrada, um termo de cada vez, de N = 0 a N = 24: a soma parcial em azul se aproxima de f(x), a curva do erro em laranja encolhe, e na coluna da direita o espectro marca em azul os termos já somados.">
</picture>

<details>
<summary><b>In English</b></summary>

<br>

Freya is an educational web app that shows the partial sums of generalized Fourier series converging to a function, one term at a time: the trigonometric Fourier series on $`(-\pi,\pi)`$, the Fourier–Legendre series on $`(-1,1)`$ and the Fourier–Bessel series on $`(0,1)`$ with weight $`x`$. It draws $`f(x)`$, the partial sum $`S_N(x)`$ and, at the click of a checkbox, the error $`f(x)-S_N(x)`$, with its $`L^2`$ norm. For the Fourier series it also shows the one-sided and two-sided spectra, in magnitude and phase. For the other two series it shows the coefficients. A 3D view lays every term out in its own plane, behind the partial sum, like a waterfall plot; it turns under the pointer, zooms with the mouse wheel or a pinch, and seen from the side its stems are the spectrum. A second tab, Sampling, follows the authors' abstract at the XL CNMAC, in its notation: a 10 Hz cosine sampled at a rate $`f_s`$ chosen on a slider, its reconstruction by the interpolation formula, and the spectrum of the sampled signal, where the copies $`G(f-nf_s)`$ enter the band $`\lvert f\rvert<f_s/2`$ below the Nyquist rate $`2W`$ (aliasing). The formulas live in a panel that opens beside the plots on wide screens and slides over them on phones; hovering a formula highlights on the plot what it describes. All the mathematics on screen is LaTeX, rendered when the site is built. The interface is in Portuguese and in English, with a PT | EN switch at the top.

Freya began as a MATLAB tool, described in *Freya: An educational MATLAB GUI-based tool for generalized Fourier series* (Research, Society and Development, 2023, [doi:10.33448/rsd-v12i2.40312](https://doi.org/10.33448/rsd-v12i2.40312)). This version runs in any modern browser and is released under the MIT licence. See [Como citar](#como-citar) for the reference.

</details>

## O que dá para fazer

- Escolher a série e um dos quatro exemplos de cada uma, mover $`N`$ de 0 a 60 ou tocar a animação, que soma um termo de cada vez.
- Ligar, na caixa da legenda, a curva do erro $`f(x)-S_N(x)`$, em laranja. Ao lado, a legenda mostra a norma do erro no espaço da série, em notação científica.
- Passar à vista 3D, em que cada termo da soma fica no seu plano, atrás de $`S_N(x)`$, com uma haste por termo na parede. Arrastar no gráfico gira a cena, a roda do mouse ou a pinça ampliam, e os botões **Em cascata** e **De lado** levam a dois ângulos prontos.
- No espectro da série de Fourier, alternar entre o unilateral ($`A_n`$, $`\varphi_n`$) e o bilateral ($`\lvert c_n\rvert`$, $`\arg c_n`$), entre módulo e fase e entre as escalas linear e logarítmica. Nas outras duas séries, o gráfico de baixo mostra os coeficientes $`c_n`$.
- Tocar ou arrastar no espectro para escolher $`N`$. No teclado, as setas <kbd>←</kbd> e <kbd>→</kbd> mudam $`N`$ quando o controle está em foco.
- Abrir, no botão **Fórmulas**, as fórmulas da função, da soma parcial, dos coeficientes e do erro, com as expressões exatas dos coeficientes de cada exemplo. Na tela larga, o painel abre ao lado dos gráficos e a escolha fica guardada; no celular e no tablet em pé, ele desliza por cima da página. As pastilhas do alto levam a cada seção e marcam a que está à vista. Com o mouse sobre uma fórmula, ou com um toque nela, o gráfico destaca o que ela descreve: $`f(x)`$, a soma parcial, o erro ou o espectro.
- Passar à aba **Amostragem**, sobre o teorema da amostragem, a taxa de Nyquist e o *aliasing* (veja [Amostragem](#amostragem)).
- Trocar a língua da página na chave **PT | EN** do topo. A escolha fica guardada, e os números acompanham a língua: vírgula decimal em português, ponto em inglês.
- Enviar o endereço de um exemplo: cada um tem o seu, como [`#legendre-degrau`](https://humbertogimenesmacedo.github.io/Freya/#legendre-degrau) ou [`#bessel-degrau`](https://humbertogimenesmacedo.github.io/Freya/#bessel-degrau). A aba da amostragem fica em [`#amostragem`](https://humbertogimenesmacedo.github.io/Freya/#amostragem).

Os gráficos ocupam a largura toda e se rearranjam com a tela: no notebook, em que falta altura, o espectro vai para uma coluna à direita. O modo escuro acompanha o do aparelho, e todo o texto matemático, inclusive os números dos eixos, é LaTeX.

| Série | Intervalo | Base | Exemplos |
| --- | --- | --- | --- |
| Fourier | $`(-\pi,\pi)`$ | $`1,\ \cos(nx),\ \operatorname{sen}(nx)`$ | onda quadrada, dente de serra, onda triangular, pulso |
| Fourier–Legendre | $`(-1,1)`$ | $`P_n(x)`$ | degrau, reta, valor absoluto, pulso |
| Fourier–Bessel | $`(0,1)`$ | $`J_0(\alpha_n x)`$ | constante, $`1-x^2`$, degrau, $`x^2`$ |

<table>
  <tr>
    <td width="33%" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset=".github/imagens/celular-fourier-escuro.png">
        <img width="270" src=".github/imagens/celular-fourier-claro.png" alt="Celular: série de Fourier do dente de serra com N = 10 e o espectro bilateral do módulo de c_n.">
      </picture>
      <br><sub>Fourier: dente de serra, espectro bilateral</sub>
    </td>
    <td width="33%" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset=".github/imagens/celular-legendre-escuro.png">
        <img width="270" src=".github/imagens/celular-legendre-claro.png" alt="Celular: série de Fourier–Legendre do valor absoluto com N = 4 e os coeficientes em escala logarítmica.">
      </picture>
      <br><sub>Fourier–Legendre: valor absoluto</sub>
    </td>
    <td width="33%" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset=".github/imagens/celular-bessel-escuro.png">
        <img width="270" src=".github/imagens/celular-bessel-claro.png" alt="Celular: série de Fourier–Bessel do degrau com N = 12 e os coeficientes em escala logarítmica.">
      </picture>
      <br><sub>Fourier–Bessel: degrau</sub>
    </td>
  </tr>
</table>

## Vista 3D

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/imagens/freya-3d-escuro.gif">
  <img src=".github/imagens/freya-3d-claro.gif" alt="A vista 3D da onda quadrada com N = 9: o espectro se recolhe e o gráfico gira do plano para a cascata dos termos, com uma haste por termo na parede; depois a cena gira com o arraste, é vista de lado, quando sobram só as hastes do espectro, e volta ao plano.">
</picture>

Cada termo da soma fica no seu plano, enfileirado pelo índice $`n`$: $`A_n\cos(nx+\varphi_n)`$ na série de Fourier, $`c_n\,P_n(x)`$ na de Fourier–Legendre e $`c_n\,J_0(\alpha_n x)`$ na de Fourier–Bessel. Na frente fica a soma parcial $`S_N(x)`$. Cada termo é só a sua curva, sem parede atrás; as do fundo saem mais finas e mais claras. A caixa **Grade** mostra também a linha do zero de cada plano; sem ela, que é o começo, a cascata fica mais limpa, e o plano de um termo nulo fica vazio, como no espectro. A haste de cada termo, na parede da direita, tem a sua amplitude. De lado, a 90°, as curvas somem e ficam só as hastes: o espectro.

A cena gira como se estivesse na mão: arrastar para a direita leva a frente para a direita, e arrastar para baixo traz o topo para a frente. Enquanto o dedo arrasta, a escala fica parada; ao soltar, o quadro se ajusta ao novo ângulo. As setas do teclado também giram a cena, e <kbd>Home</kbd> volta à cascata.

A roda do mouse amplia e reduz em torno do ponteiro, até seis vezes, e na tela de toque a pinça faz o mesmo e move a cena junto com os dedos. Com a cena ampliada, Shift + arrastar (ou arrastar com o botão direito) a move. O passeio para na borda da caixa, e a cena nunca sai da vista. Dois cliques, ou dois toques, ampliam onde caíram e, de novo, voltam ao enquadramento, como o botão ao lado dos de zoom. Com zoom, o quadro fica parado ao girar e ao mudar $`N`$, para a parte ampliada não fugir; os ângulos prontos e a volta ao 2D desfazem o zoom aos poucos. No teclado, <kbd>+</kbd> e <kbd>−</kbd> ampliam e reduzem, <kbd>0</kbd> volta ao enquadramento e Shift + setas move a cena. Numa janela pequena, em que a página rola, a roda continua rolando a página, e é Ctrl + roda que amplia: o gráfico não prende a rolagem.

A passagem do plano para o 3D é uma rotação contínua: com a câmera de frente, o 3D coincide com o gráfico plano. Com a tela deitada, o espectro se recolhe no 3D, e o gráfico ganha a altura.

## Amostragem

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/imagens/amostragem-escuro.gif">
  <img src=".github/imagens/amostragem-claro.gif" alt="A aba da amostragem nas três taxas do resumo. Com f_s = 4W e com f_s = 2W, a soma da fórmula de interpolação, em azul, devolve o cosseno g(t), e no espectro as cópias ficam fora da faixa |f| < f_s/2. Com f_s = 3W/2, duas cópias entram na faixa, em laranja, e a soma, também em laranja, devolve um cosseno de 5 Hz.">
</picture>

A aba **Amostragem** segue o resumo apresentado no XL CNMAC[^cnmac], na sua notação. O sinal é o cosseno $`g(t)=\cos(2\pi Wt)`$, com $`W=10`$ Hz, limitado em banda: $`G(f)=0`$ para $`\lvert f\rvert>W`$. Com período de amostragem $`T_s`$ e taxa $`f_s=1/T_s`$, o sinal amostrado guarda só os valores $`g(nT_s)`$, e o seu espectro repete $`G(f)`$ a cada $`f_s`$:

```math
G_\delta(f)=f_s\sum_{n=-\infty}^{\infty}G(f-nf_s)
```

As cópias não se sobrepõem quando $`f_s>2W`$, a taxa de Nyquist. Então a cópia $`n=0`$ é a única na faixa $`\lvert f\rvert<f_s/2`$, e a fórmula de interpolação devolve o sinal:

```math
g(t)=\sum_{n=-\infty}^{\infty}g(nT_s)\operatorname{sinc}\Bigl(\frac{t}{T_s}-n\Bigr),\qquad \operatorname{sinc}(\theta)=\frac{\operatorname{sen}(\pi\theta)}{\pi\theta}
```

Abaixo da taxa de Nyquist, cópias com $`n\ne 0`$ caem na faixa, e a mesma soma devolve um cosseno mais lento: é o *aliasing*.

- Mover $`f_s`$ de 5 a 50 Hz na faixa, ou tocar a varredura, que desce até 5 Hz.
- Ir, nos botões do topo, às taxas que o resumo compara: $`f_s=4W`$, em que a soma devolve $`g(t)`$; $`f_s=2W`$, a própria taxa de Nyquist; e $`f_s=3W/2`$, em que a soma devolve $`\cos(2\pi\cdot 5\,t)`$.
- Ler, no gráfico de baixo, os impulsos de $`T_s\,G_\delta(f)`$: os de $`G(f)`$ em grafite, os das cópias em azul e, em laranja, as cópias que entram na faixa. A legenda diz de que lado da taxa de Nyquist está $`f_s`$, e a frase embaixo, o que a soma devolve.

No painel das fórmulas, a aba tem as equações (1) a (6) do resumo, com os mesmos números.

## As três séries

Em cada série, $`f`$ é aproximada pela soma parcial $`S_N`$ na base ortogonal de um espaço com produto interno. Os coeficientes são as projeções de $`f`$ sobre as funções da base.

### Fourier, em $`L^2(-\pi,\pi)`$

```math
S_N(x)=\frac{a_0}{2}+\sum_{n=1}^{N}\bigl(a_n\cos(nx)+b_n\operatorname{sen}(nx)\bigr)=\sum_{n=-N}^{N}c_n\,e^{inx}
```

```math
a_n=\frac{1}{\pi}\int_{-\pi}^{\pi}f(x)\cos(nx)\,dx,\qquad b_n=\frac{1}{\pi}\int_{-\pi}^{\pi}f(x)\operatorname{sen}(nx)\,dx
```

```math
c_n=\frac{1}{2\pi}\int_{-\pi}^{\pi}f(x)\,e^{-inx}\,dx
```

Assim, $`c_0=a_0/2`$ e $`c_{\pm n}=(a_n\mp i\,b_n)/2`$ para $`n\ge 1`$. O espectro unilateral vem de escrever a mesma soma com cossenos defasados,

```math
S_N(x)=\sum_{n=0}^{N}A_n\cos(nx+\varphi_n),
```

```math
A_0=\frac{\lvert a_0\rvert}{2},\qquad A_n=\sqrt{a_n^2+b_n^2}=2\,\lvert c_n\rvert\ \ (n\ge 1),\qquad \varphi_n=\arg c_n,
```

e o bilateral mostra $`\lvert c_n\rvert`$ e $`\arg c_n`$ para $`-N\le n\le N`$, com $`c_{-n}=\overline{c_n}`$.

### Fourier–Legendre, em $`L^2(-1,1)`$

```math
S_N(x)=\sum_{n=0}^{N}c_n\,P_n(x)
```

```math
c_n=\frac{\langle f,P_n\rangle_{L^2(-1,1)}}{\langle P_n,P_n\rangle_{L^2(-1,1)}}=\frac{2n+1}{2}\int_{-1}^{1}f(x)\,P_n(x)\,dx
```

Os polinômios de Legendre saem da recorrência $`(n+1)\,P_{n+1}(x)=(2n+1)\,x\,P_n(x)-n\,P_{n-1}(x)`$, com $`P_0(x)=1`$ e $`P_1(x)=x`$.

### Fourier–Bessel, em $`L^2_x(0,1)`$

```math
S_N(x)=\sum_{n=1}^{N}c_n\,J_0(\alpha_n x)
```

```math
c_n=\frac{\langle f,J_0(\alpha_n x)\rangle_{L^2_x(0,1)}}{\langle J_0(\alpha_n x),J_0(\alpha_n x)\rangle_{L^2_x(0,1)}}=\frac{2}{J_1(\alpha_n)^2}\int_0^1 x\,f(x)\,J_0(\alpha_n x)\,dx
```

Aqui o produto interno tem peso $`x`$, $`\langle g,h\rangle_{L^2_x(0,1)}=\int_0^1 x\,g(x)\,h(x)\,dx`$, e $`\alpha_1\approx 2{,}4048`$, $`\alpha_2\approx 5{,}5201`$, $`\alpha_3\approx 8{,}6537`$, … são os zeros positivos de $`J_0`$.

### O erro

Pela ortogonalidade da base, a norma do erro sai dos coeficientes:

```math
\begin{aligned}
\lVert f-S_N\rVert_{L^2(-\pi,\pi)}^2&=\lVert f\rVert_{L^2(-\pi,\pi)}^2-\pi\Bigl(\frac{a_0^2}{2}+\sum_{n=1}^{N}\bigl(a_n^2+b_n^2\bigr)\Bigr)\\
\lVert f-S_N\rVert_{L^2(-1,1)}^2&=\lVert f\rVert_{L^2(-1,1)}^2-\sum_{n=0}^{N}\frac{2\,c_n^2}{2n+1}\\
\lVert f-S_N\rVert_{L^2_x(0,1)}^2&=\lVert f\rVert_{L^2_x(0,1)}^2-\sum_{n=1}^{N}\frac{J_1(\alpha_n)^2}{2}\,c_n^2
\end{aligned}
```

É com essas identidades que a Freya mostra a norma do erro para cada $`N`$, sem integrar $`\bigl(f(x)-S_N(x)\bigr)^2`$ de novo.

## Como a Freya calcula

- **Integrais.** Quadratura de Gauss–Legendre com 200 nós em cada trecho em que $`f`$ é dada por uma única expressão. Os nós são os zeros de $`P_{200}`$, obtidos pelo método de Newton, e os pesos são $`2/\bigl((1-t_i^2)\,P_{200}'(t_i)^2\bigr)`$.
- **Polinômios de Legendre.** Pela recorrência acima, em cada nó da quadratura e em cada ponto do gráfico.
- **Funções de Bessel.** $`J_0`$ e $`J_1`$ vêm da biblioteca [stdlib](https://github.com/stdlib-js/stdlib). Os zeros $`\alpha_n`$ saem do método de Newton, a partir da aproximação assintótica de McMahon[^mcmahon].
- **Somas parciais.** Acumuladas, $`S_N=S_{N-1}+(\text{termo }N)`$, numa malha uniforme que contém os pontos de quebra de $`f`$, com cerca de 1,25 ponto por pixel. Nas transições, o termo seguinte entra multiplicado por um fator que vai de 0 a 1.
- **Erro.** Pelas identidades da seção anterior, com a soma compensada de Kahan[^kahan], que evita perder algarismos quando $`\lVert f-S_N\rVert`$ fica muito menor que $`\lVert f\rVert`$.
- **Interpolação.** A soma da fórmula de interpolação é cortada a 400 amostras de cada lado da janela de 0 a 0,5 s. Como $`\operatorname{sen}(\pi(x-n))=(-1)^n\operatorname{sen}(\pi x)`$, com $`x=t/T_s`$, cada instante custa um seno só. O erro do corte fica em milésimos; só junto da taxa de Nyquist, onde a série converge devagar, ele chega perto de 1%.
- **Conferência.** Os testes comparam os coeficientes calculados com as fórmulas exatas de cada exemplo, conferidas com o SymPy e o mpmath: até $`n=60`$, a diferença fica abaixo de $`10^{-12}`$. Também comparam a norma do erro com a integral direta de $`\bigl(f(x)-S_N(x)\bigr)^2`$ e os zeros de $`J_0`$ com os valores do mpmath, com diferença menor que $`10^{-11}`$. Verificam ainda a ortogonalidade das bases, o fenômeno de Gibbs (cerca de 9% do salto) e a convergência para a média dos limites laterais nos saltos. Na amostragem, conferem que a interpolação devolve $`g(t)`$ acima da taxa de Nyquist, as próprias amostras nos instantes $`nT_s`$ e, com $`f_s=3W/2`$, o cosseno $`\cos(2\pi\cdot 5\,t)`$.

## Organização: modelo, visão e controlador

```mermaid
flowchart TD
    gesto(["toque, arraste ou teclado"]) --> C["controlador/<br/>estado e animação"]
    C -->|"exemplo e N; taxa f_s"| M["modelo/<br/>coeficientes, somas parciais,<br/>erro, espectros e interpolação"]
    M -->|"expansão e amostra"| C
    C -->|"cena de cada quadro"| V["visao/<br/>gráficos, espectros e painéis"]
```

O modelo não sabe nada da tela: recebe uma função por trechos, ou uma taxa de amostragem, e devolve números. A visão desenha o que recebe e não decide nada; para ler a cena, usa funções puras do modelo, como as dos espectros. Os controladores guardam o estado (série, exemplo, $`N`$, modo do espectro; na outra aba, $`f_s`$), conduzem a animação e pedem ao modelo só o que falta. A aba aberta vem do endereço, e a língua, a chave do topo e o destaque das fórmulas chegam aos controladores das abas como eventos da página.

<details>
<summary>Arquivos</summary>

```
src/
  modelo/            números, sem saber nada da tela
    quadratura.ts      nós e pesos de Gauss–Legendre; integrais por trechos
    expansao.ts        o que as três séries têm em comum; erros pela identidade de Parseval
    fourier.ts         coeficientes a_n e b_n
    legendre.ts        polinômios de Legendre e coeficientes c_n
    bessel.ts          zeros de J_0 e coeficientes c_n
    espectro.ts        espectros unilateral (A_n, φ_n) e bilateral (|c_n|, arg c_n)
    amostragem.ts      f(x) e S_N(x) na malha do gráfico, para todo N
    exemplos.ts        as funções dos exemplos e os coeficientes exatos
    exemplos-tex.ts    as fórmulas de cada exemplo em LaTeX
    nyquist.ts         o teorema da amostragem: amostras, interpolação, cópias do espectro
  visao/             desenho, sem decidir nada
    cena.ts            o que o controlador das séries entrega a cada quadro
    cena-amostragem.ts o mesmo, na aba da amostragem
    tela.ts            canvas para as curvas e SVG para os rótulos em LaTeX
    grafico.ts         f(x), S_N(x) e a curva do erro
    grafico3d.ts       a vista 3D: um plano por termo e as hastes das amplitudes
    espectro.ts        espectro e coeficientes, um traço por termo
    grafico-amostras.ts g(t), as amostras e a soma da interpolação
    espectro-amostrado.ts os impulsos de T_s G_δ(f) e a faixa |f| < f_s/2
    eixos.ts           marcas dos eixos
    painel.ts          leituras e controles das séries
    painel-amostragem.ts leituras e controles da amostragem
    pagina.ts          as abas, o painel das fórmulas e o seu sumário
    idioma.ts          português ou inglês: rótulos acessíveis e textos do programa
    tex.ts             rótulos em LaTeX e números compostos com os glifos do TeX
  controlador/       gestos, estado e animação
    series.ts          a aba das séries
    amostragem.ts      a aba da amostragem
    abas.ts            qual aba abrir, pelo endereço
    notas.ts           o painel das fórmulas, o sumário e o destaque
    idioma.ts          a chave PT | EN
    gestos3d.ts        os gestos da vista 3D: giro, zoom e deslocamento
    zoom.ts            as contas do zoom, testadas à parte
    animacao.ts        funções de tempo, testadas à parte
tex/                 plugin do Vite que pré-renderiza o LaTeX na compilação (e escreve sen nas fórmulas em português)
test/                testes (Vitest)
```

</details>

## LaTeX sem MathJax no navegador

Na compilação, o plugin [`tex/plugin-tex.ts`](tex/plugin-tex.ts) passa cada fórmula pelo MathJax 4, com a fonte New Computer Modern, e guarda cada glifo uma única vez. As fórmulas e os rótulos dos gráficos reutilizam os glifos com `<use>`. Os números que mudam com $`N`$ ou com $`f_s`$ são compostos no navegador com os glifos dos algarismos, da vírgula ou do ponto decimal e do sinal de menos. Assim, o site inteiro transfere cerca de 100 KB comprimidos e não depende de nenhum serviço externo. O texto comum usa a mesma família do LaTeX, a Computer Modern.

## Rodar no computador

É preciso ter o [Node.js](https://nodejs.org/) 22.12 ou mais novo.

```sh
npm install
npm run dev      # servidor local, que recarrega a cada alteração
npm test         # testes
npm run build    # verificação de tipos e site pronto em dist/
```

O fluxo [`.github/workflows/pages.yml`](.github/workflows/pages.yml) roda os testes e a compilação em cada pull request e, a cada push no `main`, publica o site no GitHub Pages.

## Como citar

A Freya nasceu como uma ferramenta em MATLAB, apresentada neste artigo:

> MACEDO, H. G.; OLIVEIRA, V. K. de; GOMES, A. K. F.; FERNANDES, F. C. R. Freya: an educational MATLAB GUI-based tool for generalized Fourier series. **Research, Society and Development**, v. 12, n. 2, e28712240312, 2023. DOI: [10.33448/rsd-v12i2.40312](https://doi.org/10.33448/rsd-v12i2.40312).

```bibtex
@article{Macedo2023Freya,
  author  = {Macedo, Humberto Gimenes and
             de Oliveira, Virginia Klausner and
             Gomes, Anna Karina Fontes and
             Fernandes, Francisco Carlos Rocha},
  title   = {Freya: An educational {MATLAB} {GUI}-based tool for generalized {Fourier} series},
  journal = {Research, Society and Development},
  volume  = {12},
  number  = {2},
  pages   = {e28712240312},
  year    = {2023},
  doi     = {10.33448/rsd-v12i2.40312},
  url     = {https://rsdjournal.org/index.php/rsd/article/view/40312}
}
```

A aba da amostragem segue este resumo:

> MACEDO, H. G.; OLIVEIRA, V. K. de; GOMES, A. K. F. Teorema da amostragem na reconstrução de sinais de tempo contínuo. **Proceeding Series of the Brazilian Society of Computational and Applied Mathematics**, v. 8, n. 1, 010304, 2021. Trabalho apresentado no XL CNMAC. Disponível em: [proceedings.sbmac.org.br/sbmac/article/view/133934](https://proceedings.sbmac.org.br/sbmac/article/view/133934).

> [!TIP]
> O botão **Cite this repository**, na coluna da direita desta página, dá a mesma referência em APA e em BibTeX. Ela vem do arquivo [`CITATION.cff`](CITATION.cff), que traz também o resumo da amostragem entre as referências.

## A versão em MATLAB

> [!NOTE]
> A versão descrita no artigo, feita no MATLAB App Designer, está guardada na tag [`v1-matlab`](https://github.com/HumbertoGimenesMacedo/Freya/tree/v1-matlab).

## Próximos passos

- Função digitada pelo usuário, por trechos, com a quadratura adaptativa de Gauss–Kronrod.

## Contribuir

Problemas e sugestões de exemplos são bem-vindos nas [issues](https://github.com/HumbertoGimenesMacedo/Freya/issues/new/choose), que têm formulários próprios. Para mexer no código, veja o [guia de contribuição](.github/CONTRIBUTING.md).

## Créditos e licenças

- Código: licença MIT ([LICENSE](LICENSE)).
- Texto: Computer Modern Unicode (CMU Serif), de Andrey V. Panov, a partir das fontes de Donald E. Knuth e de outros autores, sob a SIL Open Font License 1.1. As fontes foram recortadas e renomeadas "Freya Texto", como pede a licença ([public/fontes/OFL-CMU.txt](public/fontes/OFL-CMU.txt)).
- Matemática: [MathJax](https://www.mathjax.org/) 4 (Apache-2.0), usado só na compilação, com a fonte New Computer Modern (GUST Font License). O site leva só os desenhos dos glifos.
- Funções de Bessel: [`@stdlib/math-base-special-besselj0`](https://github.com/stdlib-js/math-base-special-besselj0) e [`besselj1`](https://github.com/stdlib-js/math-base-special-besselj1), da biblioteca stdlib (Apache-2.0), que adaptam o código da biblioteca Boost (Boost Software License 1.0).

[^cnmac]: H. G. Macedo, V. K. de Oliveira e A. K. F. Gomes, [*Teorema da amostragem na reconstrução de sinais de tempo contínuo*](https://proceedings.sbmac.org.br/sbmac/article/download/133934/3423), Proceeding Series of the Brazilian Society of Computational and Applied Mathematics, v. 8, n. 1, 010304, 2021.
[^mcmahon]: J. McMahon, *On the roots of the Bessel and certain related functions*, Annals of Mathematics, v. 9, 1894–1895.
[^kahan]: W. Kahan, *Further remarks on reducing truncation errors*, Communications of the ACM, v. 8, n. 1, p. 40, 1965.
