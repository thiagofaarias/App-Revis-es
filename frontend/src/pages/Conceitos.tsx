import { useCallback, useEffect, useState } from "react";
import { get, patch } from "../api";
import { BADGE_STATUS, ROTULO_STATUS } from "../cores";
import type { Bloco, Conceito } from "../types";

/** Lista de conceitos: status, próxima revisão e link do material (Drive). */
export default function Conceitos() {
  const [blocos, setBlocos] = useState<Bloco[]>([]);
  const [conceitos, setConceitos] = useState<Conceito[]>([]);
  const [filtroBloco, setFiltroBloco] = useState<number | "">("");
  const [busca, setBusca] = useState("");
  const [editando, setEditando] = useState<number | null>(null);
  const [linkTemp, setLinkTemp] = useState("");

  useEffect(() => {
    get<Bloco[]>("/api/concursos/ativo/blocos").then(setBlocos).catch(() => setBlocos([]));
  }, []);

  const carregar = useCallback(() => {
    const params = new URLSearchParams();
    if (filtroBloco) params.set("bloco_id", String(filtroBloco));
    if (busca) params.set("q", busca);
    get<Conceito[]>(`/api/conceitos?${params}`).then(setConceitos).catch(() => setConceitos([]));
  }, [filtroBloco, busca]);
  useEffect(carregar, [carregar]);

  const nomeBloco = (id: number) => blocos.find((b) => b.id === id)?.nome ?? "";

  async function salvarLink(c: Conceito) {
    await patch(`/api/conceitos/${c.id}`, { link_material: linkTemp });
    setEditando(null);
    carregar();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <select value={filtroBloco} onChange={(e) => setFiltroBloco(e.target.value ? Number(e.target.value) : "")}
          className="border-2 border-slate-300 rounded-xl p-3 bg-white">
          <option value="">Todos os blocos</option>
          {blocos.map((b) => <option key={b.id} value={b.id}>{b.nome}</option>)}
        </select>
        <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar conceito…"
          className="flex-1 border-2 border-slate-300 rounded-xl p-3 focus:border-blue-500 outline-none" />
      </div>

      {conceitos.length === 0 && (
        <p className="text-slate-500">Nenhum conceito ainda — eles são criados ao registrar erros.</p>
      )}

      <div className="space-y-2">
        {conceitos.map((c) => (
          <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-semibold text-slate-800">📘 {c.nome}</span>
                <span className={`ml-2 text-xs font-bold px-2 py-1 rounded-full ${BADGE_STATUS[c.status]}`}>
                  {ROTULO_STATUS[c.status]}
                </span>
                <div className="text-sm text-slate-500 mt-1">
                  {nomeBloco(c.bloco_id)} · {c.total_erros} erros
                  {c.proxima_revisao &&
                    ` · próxima revisão: ${new Date(c.proxima_revisao + "T00:00:00").toLocaleDateString("pt-BR")}`}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {c.link_material && (
                  <a href={c.link_material} target="_blank" rel="noreferrer"
                    className="bg-blue-100 text-blue-800 border-2 border-blue-300 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-blue-200">
                    📖 Material
                  </a>
                )}
                <button onClick={() => { setEditando(c.id); setLinkTemp(c.link_material); }}
                  className="text-sm text-slate-500 underline hover:text-slate-800">
                  {c.link_material ? "Editar link" : "+ Link do material"}
                </button>
              </div>
            </div>
            {editando === c.id && (
              <div className="flex gap-2 mt-3">
                <input value={linkTemp} onChange={(e) => setLinkTemp(e.target.value)}
                  placeholder="URL do material no Drive…" autoFocus
                  className="flex-1 border-2 border-blue-300 rounded-xl p-2 focus:border-blue-500 outline-none" />
                <button onClick={() => salvarLink(c)} className="bg-blue-600 text-white rounded-xl px-4 font-semibold">Salvar</button>
                <button onClick={() => setEditando(null)} className="text-slate-500 px-2">Cancelar</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
