# Arquipélago dos Regimes

Jogo de estudo sobre os regimes específicos do IBS e da CBS (LC 214/2025, arts. 172 a 307, com as LCs 227/2026 e 242/2026). Cada regime é uma ilha 3D que começa como maquete branca e ganha cor conforme a pessoa acerta.

Toda ilha repete a mesma gramática visual, no mesmo lugar: totem ao fundo à esquerda (alíquota), balança à frente à esquerda (base), cancela à frente à direita (crédito de quem compra) e a peculiaridade ao fundo à direita.

## Pastas

| Caminho | O que tem |
|---|---|
| `src/regimes.js` | Fichas, pistas e duelos |
| `src/questoes.js` | Questões C/E e A a E, triagem e crédito |
| `src/auditoria.js` | Gerador de documentos fiscais com valores sorteados |
| `src/estado.js` | Domínio, revisão espaçada, confusões e sincronização |
| `src/ilha.js`, `sessao.js`, `treinos.js`, `telas.js` | Telas e modos |
| `blender/` | Cenas 3D em Python (ilhas, mascote, ícones) e conversão para WebP |
| `testes/` | Validação do conteúdo e robô que joga todos os modos |

## Comandos

```bash
node testes/conteudo.mjs
node empacotar.mjs
node testes/jogar.cjs 390
```

`empacotar.mjs` cria `dist/site` (vários arquivos) e `dist/arquipelago-dos-regimes.html` (arquivo único, abre sem internet).

Para refazer as imagens (precisa de `pip install bpy pillow`):

```bash
cd blender && python ilhas.py ../render --res 1500 --amostras 64 && python mascote.py ../render && python icones.py ../render-ic --res 420 && python imagens.py ../render ../render-ic
```

## Conteúdo ainda a conferir no texto oficial

A conferência foi feita em fontes secundárias e material de estudo, porque o site do Planalto não abria no ambiente de desenvolvimento. Vale reler no texto consolidado: art. 238, parágrafo único (plano dos empregados), art. 283, parágrafo único, e art. 287 (LC 242/2026), art. 485, § 4º (transição da incorporação), art. 175, § 1º e art. 243.
