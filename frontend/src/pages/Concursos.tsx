import { useCallback, useEffect, useRef, useState } from "react";
import { baixar, del, get, getTexto, post, upload } from "../api";
import type { Concurso, Termo } from "../types";

/**
 * Gestão multi-concurso: importar perfil JSON, ativar, arquivar, exportar
 * perfil, editar os termos do edital e fazer backup completo do banco.
 * Trocar de concurso NUNCA apaga histórico — arquivar apenas esconde.
 */
export default function Concursos({ aoMudarAtivo }: { aoMudarAtivo: () => void }) {
  const [concursos, setConcursos] = useState<Concurso[]>([]);
  const [termos, setTermos] = useState<Termo[]>([]);
  const [novoTermo, setNovoTermo] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const inputPerfil = useRef<HTMLInputElement>(null);
  const inputBackup = useRef<HTMLInputElement>(null);

  const carregar = useCallback(() => {
    get<Concurso[]>("/api/concursos").then(setConcursos).catch((e) => setErro(e.message));
    get<Termo[]>("/api/concursos/ativo/termos").then(setTermos).catch(() => setTermos([]));
  }, []);
  useEffect(carregar, [carregar]);

  function feedback(msg: string) {
    setMensagem(msg);
    setErro("");
    window.setTimeout(() => setMensagem(""), 4000);
  }

  async function importarPerfil(arquivo: File) {
    try {
      const c = await upload<Concurso>("/api/concursos/importar", arquivo);
      feedback(`Concurso "${c.nome}" importado. Clique em "Tornar ativo" para usá-lo.`);
      carregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  async function ativar(id: number) {
    await post(`/api/concursos/${id}/ativar`);
    carregar();
    aoMudarAtivo();
  }

  async function arquivar(id: number) {
    if (!confirm("Arquivar este concurso? O histórico é preservado — você pode reativá-lo depois.")) return;
    await post(`/api/concursos/${id}/arquivar`);
    carregar();
    aoMudarAtivo();
  }

  async function exportarPerfil(c: Concurso) {
    const perfil = await get(`/api/concursos/${c.id}/perfil`);
    baixar(`perfil-${c.nome.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`, JSON.stringify(perfil, null, 2));
  }

  async function exportarBackup() {
    const dados = await get("/api/backup/export");
    baixar(`backup-estudo-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(dados, null, 2));
  }

  async function importarBackup(arquivo: File) {
    if (!confirm("Restaurar backup SUBSTITUI todos os dados atuais. Continuar?")) return;
    try {
      await upload("/api/backup/import", arquivo);
      feedback("Backup restaurado.");
      carregar();
      aoMudarAtivo();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  async function exportarMarkdown() {
    const md = await getTexto("/api/backup/erros-recorrentes.md");
    baixar("erros-recorrentes.md", md, "text/markdown");
  }

  async function adicionarTermo() {
    if (!novoTermo.trim()) return;
    await post("/api/concursos/ativo/termos", { termo: novoTermo.trim() });
    setNovoTermo("");
    carregar();
  }

  const ativos = concursos.filter((c) => !c.arquivado);
  const arquivados = concursos.filter((c) => c.arquivado);

  return (
    <div className="space-y-6">
      {mensagem && <div className="bg-green-100 border-2 border-green-400 text-green-900 rounded-xl p-4">✅ {mensagem}</div>}
      {erro && <div className="bg-red-100 border-2 border-red-400 text-red-800 rounded-xl p-4">⚠️ {erro}</div>}

      {/* Importar novo concurso */}
      <section className="bg-purple-50 border-2 border-purple-300 rounded-xl p-5">
        <h2 className="font-bold text-purple-900">🏛️ Trocar de concurso = importar um perfil JSON</h2>
        <p className="text-sm text-purple-800 mt-1 mb-3">
          O perfil traz blocos, termos do edital, banca-alvo e data da prova. Nada fica em código — veja o formato em{" "}
          <code>perfis/README.md</code>.
        </p>
        <input ref={inputPerfil} type="file" accept=".json" className="hidden"
          onChange={(e) => e.target.files?.[0] && importarPerfil(e.target.files[0])} />
        <button onClick={() => inputPerfil.current?.click()}
          className="bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl px-5 py-3">
          📥 Importar perfil de concurso (.json)
        </button>
      </section>

      {/* Lista de concursos */}
      <section className="space-y-2">
        {ativos.map((c) => (
          <div key={c.id} className={`bg-white rounded-xl border-2 p-4 flex flex-wrap items-center justify-between gap-3 ${c.ativo ? "border-green-500" : "border-slate-200"}`}>
            <div>
              <div className="font-bold text-slate-800">
                {c.ativo && <span className="text-green-700">● ATIVO · </span>}{c.nome}
              </div>
              <div className="text-sm text-slate-500">
                Banca: {c.banca_alvo} · Divergentes: {c.bancas_divergentes.join(", ") || "—"} ·{" "}
                Prova: {c.data_prova ? new Date(c.data_prova + "T00:00:00").toLocaleDateString("pt-BR") : "—"}
              </div>
            </div>
            <div className="flex gap-2">
              {!c.ativo && (
                <button onClick={() => ativar(c.id)} className="bg-green-600 hover:bg-green-700 text-white rounded-xl px-4 py-2 font-semibold">
                  Tornar ativo
                </button>
              )}
              <button onClick={() => exportarPerfil(c)} className="bg-slate-100 hover:bg-slate-200 rounded-xl px-4 py-2 text-sm">
                Exportar perfil
              </button>
              <button onClick={() => arquivar(c.id)} className="text-slate-400 hover:text-red-600 px-2 text-sm underline">
                Arquivar
              </button>
            </div>
          </div>
        ))}
        {arquivados.length > 0 && (
          <details className="text-slate-500">
            <summary className="cursor-pointer py-2">📦 Arquivados ({arquivados.length}) — histórico preservado</summary>
            {arquivados.map((c) => (
              <div key={c.id} className="bg-slate-100 rounded-xl p-3 mt-1 flex justify-between items-center">
                <span>{c.nome}</span>
                <button onClick={() => ativar(c.id)} className="underline text-sm">Reativar</button>
              </div>
            ))}
          </details>
        )}
      </section>

      {/* Termos do edital do concurso ativo (roxo = conexão com edital) */}
      <section className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="font-bold text-purple-900 mb-1">📜 Termos do edital ({termos.length})</h2>
        <p className="text-sm text-slate-500 mb-3">
          Questão que menciona um destes termos é classificada NÍVEL-PROVA pelo calibrador. Edite à vontade.
        </p>
        <div className="flex gap-2 mb-3">
          <input value={novoTermo} onChange={(e) => setNovoTermo(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && adicionarTermo()}
            placeholder="Adicionar termo (ex.: Terraform)"
            className="flex-1 border-2 border-purple-300 rounded-xl p-2 focus:border-purple-500 outline-none" />
          <button onClick={adicionarTermo} className="bg-purple-600 hover:bg-purple-700 text-white rounded-xl px-4 font-semibold">+</button>
        </div>
        <div className="flex flex-wrap gap-1">
          {termos.map((t) => (
            <span key={t.id} className="bg-purple-100 text-purple-900 rounded-full px-3 py-1 text-xs font-medium inline-flex items-center gap-1">
              {t.termo}
              <button onClick={async () => { await del(`/api/concursos/ativo/termos/${t.id}`); carregar(); }}
                className="text-purple-400 hover:text-red-600 font-bold" title="Remover">×</button>
            </span>
          ))}
        </div>
      </section>

      {/* Backup e exports */}
      <section className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="font-bold text-blue-800 mb-3">💾 Backup e exportações (sincronização local⇄online)</h2>
        <div className="flex flex-wrap gap-2">
          <button onClick={exportarBackup} className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-4 py-2 font-semibold">
            ⬇️ Exportar backup completo (.json)
          </button>
          <input ref={inputBackup} type="file" accept=".json" className="hidden"
            onChange={(e) => e.target.files?.[0] && importarBackup(e.target.files[0])} />
          <button onClick={() => inputBackup.current?.click()} className="bg-slate-100 hover:bg-slate-200 rounded-xl px-4 py-2 font-semibold">
            ⬆️ Importar backup
          </button>
          <button onClick={exportarMarkdown} className="bg-slate-100 hover:bg-slate-200 rounded-xl px-4 py-2 font-semibold">
            📄 Exportar erros-recorrentes.md
          </button>
        </div>
      </section>
    </div>
  );
}
