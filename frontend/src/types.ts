// Tipos espelhando os schemas Pydantic do backend (o "contrato" da API REST).

export type Peso = "ALTO" | "MEDIO" | "BAIXO";
export type Grupo = "NUCLEO" | "APOIO" | "GERAIS";
export type Classificacao = "NIVEL_PROVA" | "BONUS";
export type StatusConceito = "A_REVISAR" | "EM_REVISAO" | "CONSOLIDADO";
export type CategoriaErro =
  | "PEGADINHA_EXCETO"
  | "CONFUSAO_DE_PAR"
  | "LITERALIDADE_NORMA"
  | "GESTAO_DE_TEMPO"
  | "NIVEL_ACIMA"
  | "INTERPRETACAO";

export interface Concurso {
  id: number;
  nome: string;
  banca_alvo: string;
  bancas_divergentes: string[];
  data_prova: string | null;
  cargo_area: string;
  exemplos_profundidade_outro_cargo: string[];
  ativo: boolean;
  arquivado: boolean;
}

export interface Bloco {
  id: number;
  nome: string;
  peso: Peso;
  grupo: Grupo;
}

export interface Termo {
  id: number;
  termo: string;
}

export interface Conceito {
  id: number;
  bloco_id: number;
  nome: string;
  link_material: string;
  status: StatusConceito;
  proxima_revisao: string | null;
  intervalo_atual_dias: number;
  total_erros: number;
}

export interface Veredito {
  classificacao: Classificacao;
  dimensao_violada: string;
  justificativa: string;
  termo_encontrado: string | null;
}

export interface RegistrarErroOut {
  questao_id: number;
  registro_id: number;
  conceito: Conceito;
  veredito: Veredito;
  classificacao_final: Classificacao;
  agendado_para: string | null;
  ponto_cego: { id: number; ocorrencias: number; categoria: CategoriaErro } | null;
  link_material: string;
}

export interface RevisaoHoje {
  id: number;
  nome: string;
  bloco: string;
  link_material: string;
  status: StatusConceito;
  intervalo_atual_dias: number;
  total_erros: number;
  ponto_cego: boolean;
}

export interface Dashboard {
  concurso: {
    id: number;
    nome: string;
    banca_alvo: string;
    data_prova: string | null;
    dias_restantes: number | null;
  };
  revisoes_hoje: RevisaoHoje[];
  pontos_cegos: {
    id: number;
    conceito_id: number;
    conceito: string;
    bloco: string;
    categoria: CategoriaErro;
    ocorrencias: number;
    confirmado_em: string;
  }[];
  razao_30d: {
    nivel_prova: number;
    bonus: number;
    pct_bonus: number;
    alerta: boolean;
    banca_alvo: string;
  };
  erros_por_bloco: { bloco: string; peso: Peso; total: number }[];
  erros_por_categoria: { categoria: string; total: number }[];
}
