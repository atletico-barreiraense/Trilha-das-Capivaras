# Trilha das Capivaras

**Jogar: https://atletico-barreiraense.github.io/Trilha-das-Capivaras/**

Quebra-cabeça 3D para celular e computador. Toque nas filas para mandar cada capivara levar a fruta à canoa certa. A cada 3 frutas a canoa parte e pinta um pedaço do desenho. Se o cais lotar, acabou.

![Três fases do jogo](icones/telas.jpg)

- 70 fases, cada uma com um desenho em cubinhos para o álbum
- 7 lugares: beira-rio, florada dos ipês, pôr do sol, noite de vaga-lumes, chuva de verão, lagoa esmeralda e arraial
- 6 novidades pelo caminho: fruta surpresa, caixa trancada, cancela, capivaras amarradas, jacaré no cais e neblina
- Um desafio por dia, igual para todo mundo
- Pode ser instalado no aparelho e funciona sem internet depois da primeira visita

O progresso fica guardado no navegador de cada pessoa. Não há cadastro, anúncio nem coleta de dados.

## No teclado

`1` a `5` escolhem a fila, `Z` desfaz, `H` pede uma dica e `Esc` volta.

## Para mexer no código

HTML, CSS e JavaScript puros, sem etapa de compilação.

```
npm start      # abre em http://localhost:8000
npm test       # confere as regras e se todas as fases têm solução
npm run fases  # gera de novo as fases 16 a 70
```

| Arquivo | O que tem |
| --- | --- |
| `js/regras.js` | regras do jogo e o buscador de soluções usado pela dica |
| `js/gerador.js` | receita de dificuldade e criação de fases |
| `js/fases.js`, `js/quadros.js` | as 70 fases e os 70 desenhos |
| `js/capitulos.js` | cores, luz, clima e música de cada lugar, e os textos das novidades |
| `js/modelos.js`, `js/mundo.js`, `js/camera.js`, `js/animacao.js` | parte 3D |
| `js/estado.js`, `js/progresso.js` | progresso salvo, conferência dele e desafio do dia |
| `js/partida.js`, `js/telas.js`, `js/extras.js` | andamento da fase, telas, opções e compartilhamento |
| `sw.js` | cópia offline; ao criar um arquivo novo, inclua na lista |

Ao mudar fases que já existem, aumente `VER` em `js/progresso.js` (ou `DAYVER`, para o desafio do dia) para descartar partidas pela metade.

## Segurança

- A página só roda arquivos do próprio repositório: a política de segurança (CSP) em `index.html` bloqueia scripts embutidos, outros sites e envio de dados. Por isso, não use `onclick=`, `style=` nem `<script>` dentro do HTML.
- O progresso salvo é conferido campo a campo em `js/progresso.js` antes de ser usado, porque o navegador divide esse espaço com os outros sites do mesmo endereço.
- O jogo não abre dentro da página de outro site.

## Créditos

[three.js](https://threejs.org) (MIT) e as fontes Titan One e Nunito (SIL Open Font License), incluídos no repositório com suas licenças.
