import { useEffect, useRef, useState } from "react";
import { get, post } from "../api";
import { CATEGORIAS, classesBloco } from "../cores";
import type { Bloco, CategoriaErro, Classificacao, Conceito, Concurso, RegistrarErroOut, Veredito } from "../types";

/**
 * A tela mais importante do sistema: registrar um erro em <60s e <8 cliques.
 * Formulário único e sequencial: colar questão → bloco → conceito →
 * veredito automático (com override) → categoria → salvar.
 */
export default function RegistrarErro({ concurso }: { concurso: Concurso }) {
  const [blocos, setBlocos] = useState<Bloco[]>([]);

  // Passo 1 — a questão
  const [enunciado, setEnunciado] = useState("");
  const [gabarito, setGabarito] = useState("");
  const [minhaResposta, setMinhaResposta] = useState("");
  const [origem, setOrigem] = useState("");
  const [profundidade, setProfundidade] = useState(false);
  const [exigePratica, setExigePratica] = useState(false);

  // Passo 2 — bloco e conceito
  const [blocoId, setBlocoId] = useState<number | null>(null);
  const [conceitoBusca, setConceitoBusca] = useState("");
  const [conceitoId, setConceitoId] = useState<number | null>(null);
  const [sugestoes, setSugestoes] = useState<Conceito[]>([]);
  const [mostrarSugestoes, setMostrarSugestoes] = useState(false);

  // Passo 3 — veredito (calibrador) + override manual
  const [veredito, setVeredito] = useState<Veredito | null>(null);
  const [override, setOverride] = useState<Classificacao | null>(null);

  // Passo 4 — categoria + descrição
  const [categoria, setCategoria] = useState<CategoriaErro | null>(null);
  const [descricao, setDescricao] = useState("");

  const [salvando, setSalvando] = useState(false);
  const [resultado, setResultado] = useState<RegistrarErroOut | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    get<Bloco[]>("/api/concursos/ativo/blocos").then(setBlocos).catch(() => setBlocos([]));
  }, [concurso.id]);

  // Calibração ao vivo (debounce de 400ms): o banner reage enquanto se digita.
  const timer = useRef<number>();
  useEffect(() => {
    if (!enunciado.trim()) {
      setVeredito(null);
      return;
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      post<Veredito>("/api/calibrar", {
        enunciado,
        gabarito_oficial: gabarito,
        origem,
        bloco_id: blocoId,
        profundidade_outro_cargo: profundidade,
        exige_pratica: exigePratica,
      })
        .then(setVeredito)
        .catch(() => setVeredito(null));
    }, 400);
    return () => window.clearTimeout(timer.current);
  }, [enunciado, gabarito, origem, blocoId, profundidade, exigePratica]);

  // Autocomplete de conceitos do bloco selecionado.
  useEffect(() => {
    if (!blocoId) return;
    const q = encodeURIComponent(conceitoBusca);
    get<Conceito[]>(`/api/conceitos?bloco_id=${blocoId}&q=${q}`).then(setSugestoes).catch(() => setSugestoes([]));
  }, [blocoId, conceitoBusca]);

  const classificacaoFinal: Classificacao | null = override ?? veredito?.classificacao ?? null;
  const podeSalvar = enunciado.trim() && gabarito.trim() && blocoId && (conceitoId || conceitoBusca.trim()) && categoria && !salvando;

  async function salvar() {
    if (!podeSalvar) return;
    setSalvando(true);
    setErro("");
    try {
      const out = await post<RegistrarErroOut>("/api/erros", {
        enunciado,
        gabarito_oficial: gabarito,
        minha_resposta: minhaResposta,
        origem,
        bloco_id: blocoId,
        conceito_id: conceitoId,
        conceito_nome: conceitoId ? null : conceitoBusca.trim(),
        categoria,
        descricao_curta: descricao,
        profundidade_outro_cargo: profundidade,
        exige_pratica: exigePratica,
        classificacao_override: override,
      });
      setResultado(out);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setSalvando(false);
    }
  }

  function registrarOutro() {
    setEnunciado(""); setGabarito(""); setMinhaResposta(""); setOrigem("");
    setProfundidade(false); setExigePratica(false);
    setConceitoBusca(""); setConceitoId(null);
    setVeredito(null); setOverride(null);
    setCategoria(null); setDescricao("");
    setResultado(null); setErro("");
  }

  // ----- Tela de confirmação pós-salvamento -----
  if (resultado) {
    return (
      <div className="space-y-4">
        <div className="bg-green-100 border-2 border-green-500 rounded-xl p-5">
          <h2 className="text-lg font-bold text-green-900">✅ Erro registrado!</h2>
          <p className="text-green-800 mt-1">
            Conceito <strong>{resultado.conceito.nome}</strong>
            {resultado.agendado_para
              ? ` entrou na fila — próxima revisão em ${new Date(resultado.agendado_para + "T00:00:00").toLocaleDateString("pt-BR")}.`
              : " — classificado como BÔNUS, sem agendamento de revisão."}
          </p>
        </div>

        {resultado.ponto_cego && (
          <div className="bg-red-100 border-2 border-red-500 rounded-xl p-5">
            <h2 className="text-lg font-bold text-red-900">🔴 PONTO CEGO detectado</h2>
            <p className="text-red-800 mt-1">
              {resultado.ponto_cego.ocorrencias}× o mesmo padrão de erro neste conceito. Ele foi fixado no topo da fila de revisão.
            </p>
          </div>
        )}

        {resultado.link_material ? (
          <a
            href={resultado.link_material}
            target="_blank"
            rel="noreferrer"
            className="block bg-blue-600 hover:bg-blue-700 text-white text-center font-bold rounded-xl px-6 py-4"
          >
            📖 Abrir material do conceito agora
          </a>
        ) : (
          <p className="text-slate-500 text-sm">
            💡 Este conceito ainda não tem link de material — cadastre na aba Conceitos.
          </p>
        )}

        <button onClick={registrarOutro} className="w-full bg-slate-200 hover:bg-slate-300 font-semibold rounded-xl px-6 py-3">
          ✍️ Registrar outro erro
        </button>
      </div>
    );
  }

  // ----- Formulário -----
  return (
    <div className="space-y-6">
      {/* 1. A questão */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
        <h2 className="font-bold text-blue-800">1 · Cole a questão</h2>
        <textarea
          value={enunciado}
          onChange={(e) => setEnunciado(e.target.value)}
          placeholder="Cole aqui o enunciado da questão que você errou…"
          rows={4}
          className="w-full border-2 border-slate-300 rounded-xl p-3 focus:border-blue-500 outline-none"
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input value={gabarito} onChange={(e) => setGabarito(e.target.value)} placeholder="Gabarito oficial *"
            className="border-2 border-slate-300 rounded-xl p-3 focus:border-blue-500 outline-none" />
          <input value={minhaResposta} onChange={(e) => setMinhaResposta(e.target.value)} placeholder="Minha resposta"
            className="border-2 border-slate-300 rounded-xl p-3 focus:border-blue-500 outline-none" />
          <input value={origem} onChange={(e) => setOrigem(e.target.value)} placeholder="Origem (ex.: Guruja, Tec)"
            className="border-2 border-slate-300 rounded-xl p-3 focus:border-blue-500 outline-none" />
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={profundidade} onChange={(e) => setProfundidade(e.target.checked)} className="w-5 h-5" />
            <span>
              Profundidade de outro cargo
              {concurso.exemplos_profundidade_outro_cargo.length > 0 && (
                <span className="text-slate-400"> (ex.: {concurso.exemplos_profundidade_outro_cargo.join(", ")})</span>
              )}
            </span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={exigePratica} onChange={(e) => setExigePratica(e.target.checked)} className="w-5 h-5" />
            <span>Exige escrever/depurar código ou configurar ferramenta</span>
          </label>
        </div>
      </section>

      {/* 2. Bloco (botões grandes coloridos) + conceito (autocomplete) */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
        <h2 className="font-bold text-blue-800">2 · Bloco e conceito</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {blocos.map((b) => (
            <button key={b.id} onClick={() => { setBlocoId(b.id); setConceitoId(null); }} className={classesBloco(b.grupo, b.peso, b.id === blocoId)}>
              {b.nome}
            </button>
          ))}
        </div>
        {blocoId && (
          <div className="relative">
            <input
              value={conceitoBusca}
              onChange={(e) => { setConceitoBusca(e.target.value); setConceitoId(null); setMostrarSugestoes(true); }}
              onFocus={() => setMostrarSugestoes(true)}
              onBlur={() => window.setTimeout(() => setMostrarSugestoes(false), 150)}
              placeholder="Conceito (digite para buscar ou criar) *"
              className="w-full border-2 border-blue-300 rounded-xl p-3 focus:border-blue-500 outline-none"
            />
            {mostrarSugestoes && (
              <div className="absolute z-10 w-full bg-white border border-slate-300 rounded-xl mt-1 shadow-lg max-h-56 overflow-auto">
                {sugestoes.map((c) => (
                  <button key={c.id} onMouseDown={() => { setConceitoId(c.id); setConceitoBusca(c.nome); setMostrarSugestoes(false); }}
                    className="block w-full text-left px-4 py-2 hover:bg-blue-50">
                    📘 {c.nome} <span className="text-slate-400 text-xs">({c.total_erros} erros)</span>
                  </button>
                ))}
                {conceitoBusca.trim() && !sugestoes.some((s) => s.nome.toLowerCase() === conceitoBusca.trim().toLowerCase()) && (
                  <div className="px-4 py-2 text-green-700 text-sm">✨ Novo conceito: "{conceitoBusca.trim()}" será criado ao salvar</div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 3. Veredito do calibrador (verde = nível-prova; âmbar = bônus) */}
      {veredito && (
        <section
          className={`rounded-xl border-2 p-5 ${
            classificacaoFinal === "NIVEL_PROVA" ? "bg-green-100 border-green-500" : "bg-amber-100 border-amber-500"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-lg font-bold">
                {classificacaoFinal === "NIVEL_PROVA" ? "🟢 NÍVEL-PROVA — consolidar" : "🟡 BÔNUS — não priorize"}
              </div>
              <p className="text-sm mt-1">
                {veredito.justificativa}
                {override && <em className="text-slate-500"> (ajustado manualmente por você)</em>}
              </p>
            </div>
            <button
              onClick={() =>
                setOverride(
                  classificacaoFinal === "NIVEL_PROVA" ? "BONUS" : "NIVEL_PROVA"
                )
              }
              className="text-sm underline text-slate-600 hover:text-slate-900"
            >
              Discordo — trocar veredito
            </button>
          </div>
        </section>
      )}

      {/* 4. Categoria do erro (6 botões com ícone e cor) */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
        <h2 className="font-bold text-blue-800">3 · Por que você errou?</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {CATEGORIAS.map((c) => (
            <button
              key={c.valor}
              onClick={() => setCategoria(c.valor)}
              className={`border-2 rounded-xl px-3 py-3 font-medium text-sm ${c.classes} ${
                categoria === c.valor ? "ring-4 ring-blue-300" : "opacity-75 hover:opacity-100"
              }`}
            >
              <span className="text-xl block">{c.icone}</span>
              {c.rotulo}
            </button>
          ))}
        </div>
        <input
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder="Descrição curta (opcional, 1 linha): o que exatamente confundiu?"
          className="w-full border-2 border-slate-300 rounded-xl p-3 focus:border-blue-500 outline-none"
        />
      </section>

      {erro && <div className="bg-red-100 border-2 border-red-400 text-red-800 rounded-xl p-4">⚠️ {erro}</div>}

      {/* Única ação primária da tela */}
      <button
        onClick={salvar}
        disabled={!podeSalvar}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white text-lg font-bold rounded-xl px-6 py-4"
      >
        {salvando ? "Salvando…" : "💾 Salvar erro"}
      </button>
    </div>
  );
}
