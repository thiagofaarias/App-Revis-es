# Mapa do Macro Múndi

Scripts que geram `apps/macro-mundi/mundo/texturas.js` e `geo.js`: projeção de Miller, cor, luzes noturnas, relevo, distância da costa e fronteiras.

Entradas, dentro de `ferramentas/geo/trabalho/dl/` (fora do git):

| Pasta | Origem |
|---|---|
| `globe/` | pacote npm `three-globe` (imagens NASA Blue Marble e Black Marble) |
| `atlas/` | pacote npm `world-atlas` (Natural Earth) |
| `chizu/` | pacote npm `@johnmorrisdotca/chizu` (estados do Brasil, Natural Earth) |
| `dem/{x}_{y}.png` | Terrain Tiles, formato terrarium, nível 4, `s3.amazonaws.com/elevation-tiles-prod` |

Ordem: `faz.py`, `fecha.py`, `vet.py`, `pack.py`. Os argumentos de cada etapa estão no início e no fim de cada arquivo.
