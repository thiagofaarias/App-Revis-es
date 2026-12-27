# Arquipélago dos Regimes

Jogo de estudo sobre os regimes específicos do IBS e da CBS (LC 214/2025, arts. 172 a 307, com as LCs 227/2026 e 242/2026). Cada regime é uma ilha 3D que começa como maquete branca e ganha cor conforme a pessoa acerta.

Toda ilha repete a mesma gramática visual, no mesmo lugar: totem ao fundo à esquerda (alíquota), balança à frente à esquerda (base), cancela à frente à direita (crédito de quem compra) e a peculiaridade ao fundo à direita.

As cenas rodam em 3D ao vivo (three.js com modelos feitos no Blender). A Capi e o elenco de cada ilha têm esqueleto articulado: pés que firmam no chão, olhar, gestos e fala, com a base legal ao toque. Veículos freiam, inclinam na curva e param na faixa. Na pergunta de crédito, a cancela é uma cena: o carro passa ou volta conforme a resposta.

A qualidade se ajusta ao aparelho: nível 3 no computador (oclusão, foco e brilho), nível 2 no celular (malhas leves, sombra a cada dois quadros) e nível 1 quando a taxa de quadros cai. Quem pede menos movimento no sistema vê as imagens paradas. Sem WebGL, ou com o 3D desligado em Progresso, tudo continua jogável com as imagens renderizadas.

## Camadas do jogo

| Camada | O que faz |
|---|---|
| Ilha | Pistas numeradas, reconstrução de memória e achados escondidos nos objetos |
| Mergulho | 81 níveis embaixo das ilhas, um assunto e uma pergunta por nível |
| Laboratório | 10 simuladores: os controles mudam a conta, que aparece em blocos |
| Linha do tempo | Percentuais de 2027 a 2033, ano por ano |
| Casos | 12 histórias com três ou quatro decisões encadeadas |
| Treinos | Letra da lei, duelo, triagem, cancela, sim ou não, auditoria, revisão, relâmpago e prova |

## Pastas

| Caminho | O que tem |
|---|---|
| `src/regimes.js`, `pistas.js` | Fichas, pistas e duelos |
| `src/questoes.js`, `avancadas.js` | Questões C/E e A a E, triagem e crédito |
| `src/fundo.js`, `mais.js`, `casos.js` | Mergulho, achados, cartões, lacunas, linha do tempo e casos |
| `src/lab.js` | Simuladores e missões |
| `src/auditoria.js` | Gerador de documentos fiscais com valores sorteados |
| `src/estado.js`, `nucleo.js` | Progresso, revisão espaçada, sincronização e banco de itens |
| `src/vivo.js`, `cenas.js`, `lente.js`, `three.js` | Motor 3D, cenas e pós-processamento |
| `src/ator.js`, `capi3d.js`, `elenco.js`, `vida.js` | Esqueleto, gestos, rosto e pelo da Capi, figurino e quem vive em cada ilha |
| `src/movimentos.js` | Objetos, veículos com rodas, trânsito e cancela |
| `src/retrato.js` | Capi viva nas telas de pergunta e a cena da cancela |
| `src/ilha.js`, `fundura.js`, `modos.js`, `sessao.js`, `treinos.js`, `telas.js` | Telas e modos |
| `blender/` | Modelos e ícones em Python; `exporta.py` gera `assets/m-*.js` e, com `--leve`, as miniaturas `l-*.js` do mapa; `capi_viva.py` e `gente.py` geram os personagens; `avesso.py` acusa peça com a face virada para dentro |
| `ferramentas/` | Fotografa o próprio jogo e gera as imagens de reserva |
| `testes/` | Conteúdo, robô que joga todos os modos, cenas 3D e sincronização |

## Comandos

```bash
node testes/conteudo.mjs && node empacotar.mjs
```

```bash
node testes/jogar.cjs 390 && node testes/cena.cjs && node testes/nuvem.cjs
```

`jogar.cjs` aceita a parte (`ilhas`, `modos` ou `novos`) e `cena.cjs` aceita 1, 2 ou 3, para rodar em paralelo.

`empacotar.mjs` cria `dist/site` (vários arquivos) e `dist/arquipelago-dos-regimes.html` (arquivo único, abre sem internet).

Para refazer os modelos (precisa de `pip install bpy pillow numpy`):

```bash
cd blender && python exporta.py ../assets && python exporta.py ../assets --leve && python capi_viva.py ../assets && python gente.py ../assets
```

Depois, as imagens de reserva saem do próprio jogo, com o mesmo visual:

```bash
node ferramentas/fotos.cjs /tmp/fotos capi gate barco hotel bar agencia imov saude prog comb coop fin transp saf dipl centro && python ferramentas/imagens.py /tmp/fotos
```

## Conteúdo

Artigos 172 a 307 conferidos no texto oficial da LC 214/2025, com as redações das LCs 227/2026 e 242/2026. As citações da Constituição (art. 156-A, § 6º) não puderam ser abertas em site oficial. A alíquota de 28% e o valor de R$ 1,50 por litro usados nas contas são hipóteses de estudo, não estão na lei. O art. 285 cita o trem metropolitano entre os 100% reduzidos, enquanto o art. 157 isenta metroviário e trens urbanos: a sobreposição está anotada no nível correspondente.
