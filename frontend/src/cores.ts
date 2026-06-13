// CÓDIGO DE CORES FIXO (consistente com o material de estudo do usuário):
// Azul  = conceitos/informação
// Verm. = pegadinha / ponto cego / alerta
// Verde = consolidado / dica
// Roxo  = conexão com edital
// Âmbar = aviso / bônus
import type { CategoriaErro, Grupo, Peso, StatusConceito } from "./types";

export const CATEGORIAS: { valor: CategoriaErro; rotulo: string; icone: string; classes: string }[] = [
  { valor: "PEGADINHA_EXCETO", rotulo: "Pegadinha / EXCETO", icone: "🪤", classes: "bg-red-100 border-red-400 text-red-800" },
  { valor: "CONFUSAO_DE_PAR", rotulo: "Confusão de par", icone: "🔀", classes: "bg-blue-100 border-blue-400 text-blue-800" },
  { valor: "LITERALIDADE_NORMA", rotulo: "Literalidade de norma", icone: "📜", classes: "bg-purple-100 border-purple-400 text-purple-800" },
  { valor: "GESTAO_DE_TEMPO", rotulo: "Gestão de tempo", icone: "⏱️", classes: "bg-amber-100 border-amber-400 text-amber-800" },
  { valor: "NIVEL_ACIMA", rotulo: "Nível acima da prova", icone: "🧗", classes: "bg-amber-100 border-amber-500 text-amber-900" },
  { valor: "INTERPRETACAO", rotulo: "Interpretação", icone: "🧩", classes: "bg-blue-100 border-blue-500 text-blue-900" },
];

export const ROTULO_CATEGORIA: Record<string, string> = Object.fromEntries(
  CATEGORIAS.map((c) => [c.valor, `${c.icone} ${c.rotulo}`])
);

// Blocos: cor pelo grupo (núcleo = azul, apoio = roxo, gerais = cinza),
// intensidade pelo peso.
export function classesBloco(grupo: Grupo, peso: Peso, selecionado: boolean): string {
  const base = "border-2 rounded-xl px-3 py-2 text-sm font-medium transition text-left ";
  if (selecionado) {
    return (
      base +
      { NUCLEO: "bg-blue-600 border-blue-700 text-white", APOIO: "bg-purple-600 border-purple-700 text-white", GERAIS: "bg-slate-600 border-slate-700 text-white" }[grupo]
    );
  }
  const porGrupo = {
    NUCLEO: "bg-blue-50 border-blue-300 text-blue-900 hover:bg-blue-100",
    APOIO: "bg-purple-50 border-purple-300 text-purple-900 hover:bg-purple-100",
    GERAIS: "bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200",
  }[grupo];
  const porPeso = { ALTO: " ring-1 ring-offset-0", MEDIO: "", BAIXO: " opacity-80" }[peso];
  return base + porGrupo + porPeso;
}

export const COR_BARRA_PESO: Record<Peso, string> = {
  ALTO: "bg-blue-600",
  MEDIO: "bg-blue-400",
  BAIXO: "bg-slate-400",
};

export const BADGE_STATUS: Record<StatusConceito, string> = {
  A_REVISAR: "bg-red-100 text-red-800",
  EM_REVISAO: "bg-amber-100 text-amber-800",
  CONSOLIDADO: "bg-green-100 text-green-800",
};

export const ROTULO_STATUS: Record<StatusConceito, string> = {
  A_REVISAR: "A revisar",
  EM_REVISAO: "Em revisão",
  CONSOLIDADO: "Consolidado",
};
