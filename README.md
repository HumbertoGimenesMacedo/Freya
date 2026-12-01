# Freya

Séries de Fourier, um termo de cada vez, no navegador.

O Freya mostra a soma parcial $S_N(x)$ de uma série de Fourier aproximando-se da função $f(x)$, termo a termo. Roda em qualquer navegador moderno, no computador, no tablet e no celular, sem instalar nada.

Endereço: <https://humbertogimenesmacedo.github.io/Freya/> (no ar depois que o GitHub Pages for ativado; veja [Publicação](#publicação)).

## O que ele faz

- Quatro exemplos: onda quadrada, dente de serra, onda triangular e pulso.
- Controle de $N$ de 0 a 60 e animação que soma um termo de cada vez; o termo recém-somado, $a_N\cos(Nx)+b_N\sin(Nx)$, aparece em laranja.
- A área entre $f(x)$ e $S_N(x)$ sombreada, com a norma $\lVert f-S_N\rVert_{L^2(-\pi,\pi)}$ na legenda.
- O espectro $\sqrt{a_n^2+b_n^2}$ em escala logarítmica; tocar ou arrastar nele também escolhe $N$.
- As fórmulas da função, da soma parcial, dos coeficientes e do erro.
- Um ou três períodos, com transições contínuas, e modo escuro automático.
- Todo o texto matemático, inclusive os números dos eixos, é LaTeX.

## Organização: modelo, visão e controlador

```
src/
  modelo/        números, sem saber nada da tela
    quadratura.ts    nós e pesos de Gauss–Legendre; integrais por trechos
    fourier.ts       coeficientes a_n, b_n e o erro de cada soma parcial
    amostragem.ts    f(x) e S_N(x) na malha do gráfico, para todo N
    exemplos.ts      as funções dos exemplos e os coeficientes exatos
    exemplos-tex.ts  as fórmulas de cada exemplo em LaTeX
  visao/         desenho, sem decidir nada
    grafico.ts       f(x), S_N(x), a área do erro e o termo recém-somado
    espectro.ts      as amplitudes em escala logarítmica
    painel.ts        leituras, controle de N e fórmulas da página
    tex.ts           rótulos em LaTeX e números compostos com os glifos do TeX
  controlador/   gestos do usuário, estado e animação
    controlador.ts
    animacao.ts      funções de tempo (testadas à parte)
tex/             plugin do Vite que pré-renderiza o LaTeX na compilação
test/            testes (Vitest)
```

## Métodos numéricos

- **Coeficientes.** Quadratura de Gauss–Legendre com 200 nós em cada trecho em que $f$ é dada por uma única expressão. Os nós são os zeros de $P_{200}$, obtidos pelo método de Newton; os pesos são $2/\bigl((1-t_i^2)\,P_{200}'(t_i)^2\bigr)$.
- **Somas parciais.** Somas acumuladas, $S_N = S_{N-1} + a_N\cos(Nx) + b_N\sin(Nx)$, numa malha uniforme de $[-3\pi, 3\pi]$ que contém os pontos de quebra de $f$. Durante as transições, o termo seguinte entra multiplicado por um fator que vai de 0 a 1.
- **Erro.** Pela identidade de Parseval, $\lVert f-S_N\rVert_{L^2(-\pi,\pi)}^2=\lVert f\rVert_{L^2(-\pi,\pi)}^2-\pi\Bigl(\frac{a_0^2}{2}+\sum\limits_{n=1}^{N}\bigl(a_n^2+b_n^2\bigr)\Bigr)$.
- **Conferência.** Os testes comparam os coeficientes com as fórmulas exatas (diferença abaixo de $10^{-13}$ para $n\le 60$), o erro de Parseval com a integral direta de $\bigl(f(x)-S_N(x)\bigr)^2$, os nós e pesos de Gauss com valores tabelados, e verificam o fenômeno de Gibbs e a convergência para a média dos limites laterais nos saltos.

## LaTeX sem MathJax no navegador

Na compilação, o plugin `tex/plugin-tex.ts` passa cada fórmula pelo MathJax 4, com a fonte New Computer Modern, e guarda cada glifo uma única vez; as fórmulas e os rótulos o reutilizam com `<use>`. Números que mudam com $N$ são compostos no navegador com os glifos dos algarismos, da vírgula e do sinal de menos. Assim, o site inteiro transfere cerca de 75 KB e não depende de nenhum serviço externo. O texto comum usa a mesma família do LaTeX, Computer Modern.

## Rodar no computador

É preciso o Node.js 22.12 ou mais novo.

```sh
npm install
npm run dev      # servidor local, recarrega a cada alteração
npm test         # testes
npm run build    # verificação de tipos e site pronto em dist/
```

## Publicação

O fluxo `.github/workflows/pages.yml` roda os testes e a compilação em cada pull request e, a cada push no `main`, publica o site no GitHub Pages. Para isso, uma única vez: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Próximos passos

- Função digitada pelo usuário, por trechos, com a quadratura adaptativa de Gauss–Kronrod.
- Série de Fourier–Legendre.
- Série de Fourier–Bessel.
- Modo da transformada discreta, para mostrar o *aliasing*.

## Versão MATLAB

A versão anterior, feita no MATLAB App Designer, continua no histórico do repositório, no commit `cb091cf`.

## Créditos e licenças

- Código: licença MIT ([LICENSE](LICENSE)).
- Texto: Computer Modern Unicode (CMU Serif), de Andrey V. Panov, a partir das fontes de Donald E. Knuth e de outros autores, sob a SIL Open Font License 1.1. As fontes foram recortadas e renomeadas "Freya Texto", como pede a licença ([public/fontes/OFL-CMU.txt](public/fontes/OFL-CMU.txt)).
- Matemática: [MathJax](https://www.mathjax.org/) 4 (Apache-2.0), usado só na compilação, com a fonte New Computer Modern (GUST Font License); o site leva os desenhos dos glifos.
