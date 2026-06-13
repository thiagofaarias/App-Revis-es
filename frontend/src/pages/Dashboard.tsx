import { useCallback, useEffect, useState } from "react";
import { get, post } from "../api";
import { COR_BARRA_PESO, ROTULO_CATEGORIA } from "../cores";
import type { Dashboard as DashboardDados } from "../types";

/** Tela inicial: revisões do dia, pontos cegos, calibração da fonte e distribuições. */
export default function Dashboard({ aoIrParaRegistrar }: { aoIrParaRegistrar: () => void }) {
  const [dados, setDados] = useState<DashboardDados | null>(null);
  const [erro, setErro] = useState("");

  const carregar = useCallback(() => {
    get<DashboardDados>("/api/dashboard").then(setDados).catch((e) => setErro(e.message));
  }, []);
  useEffect(carregar, [carregar]);

  async function revisar(conceitoId: number, lembrei: boolean) {
    await post(`/api/conceitos/${conceitoId}/revisar`, { lembrei });
    carregar();
  }

  if (erro) return null; // App já mostra o aviso de "sem concurso ativo"
  if (!dados) return <p className="text-slate-400">Carregando…</p>;

  const maxBloco = Math.max(1, ...dados.erros_por_bloco.map((b) => b.total));
  const maxCat = Math.max(1, ...dados.erros_por_categoria.map((c) => c.total));

  return (
    <div className="space-y-6">
      {/* Alerta de fonte miscalibrada (âmbar = aviso/bônus) */}
      {dados.razao_30d.alerta && (
        <div className="bg-amber-100 border-2 border-amber-500 text-amber-900 rounded-xl p-4">
          ⚠️ <strong>{dados.razao_30d.pct_bonus}%</strong> dos seus erros nos últimos 30 dias são BÔNUS — sua fonte de
          questões está miscalibrada, filtre por {dados.razao_30d.banca_alvo}.
        </div>
      )}

      {/* Pontos cegos ativos (vermelho = alerta) */}
      {dados.pontos_cegos.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-red-800 mb-2">🔴 Pontos cegos ativos</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {dados.pontos_cegos.map((pc) => (
              <div key={pc.id} className="bg-red-100 border-2 border-red-500 rounded-xl p-4">
                <div className="font-bold text-red-900">{pc.conceito}</div>
                <div className="text-sm text-red-800">
                  {pc.bloco} · {ROTULO_CATEGORIA[pc.categoria] ?? pc.categoria}
                </div>
                <div className="text-sm text-red-700 mt-1 font-semibold">{pc.ocorrencias}× o mesmo padrão de erro</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Revisões de hoje */}
      <section>
        <h2 className="text-lg font-bold text-blue-800 mb-2">📅 Revisões de hoje ({dados.revisoes_hoje.length})</h2>
        {dados.revisoes_hoje.length === 0 ? (
          <div className="bg-green-100 border-2 border-green-400 text-green-900 rounded-xl p-4">
            ✅ Nada vencido hoje. Errou questões no simulado?{" "}
            <button onClick={aoIrParaRegistrar} className="underline font-semibold">Registre aqui</button>.
          </div>
        ) : (
          <div className="space-y-2">
            {dados.revisoes_hoje.map((c) => (
              <div
                key={c.id}
                className={`bg-white rounded-xl border-2 p-4 flex flex-wrap items-center justify-between gap-3 ${
                  c.ponto_cego ? "border-red-400" : "border-slate-200"
                }`}
              >
                <div>
                  <div className="font-semibold text-slate-800">
                    {c.ponto_cego && <span className="text-red-600 font-bold">🔴 </span>}
                    {c.nome}
                  </div>
                  <div className="text-sm text-slate-500">
                    {c.bloco} · intervalo atual: {c.intervalo_atual_dias}d · {c.total_erros} erros
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {c.link_material && (
                    <a href={c.link_material} target="_blank" rel="noreferrer"
                      className="bg-blue-100 text-blue-800 border-2 border-blue-300 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-blue-200">
                      📖 Material
                    </a>
                  )}
                  <button onClick={() => revisar(c.id, true)}
                    className="bg-green-600 hover:bg-green-700 text-white rounded-xl px-4 py-2 font-semibold">
                    Lembrei
                  </button>
                  <button onClick={() => revisar(c.id, false)}
                    className="bg-red-600 hover:bg-red-700 text-white rounded-xl px-4 py-2 font-semibold">
                    Não lembrei
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Razão nível-prova × bônus */}
      <section className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="font-bold text-blue-800 mb-2">🎯 Calibração da fonte (últimos 30 dias)</h2>
        <div className="flex h-6 rounded-full overflow-hidden bg-slate-100">
          {dados.razao_30d.nivel_prova + dados.razao_30d.bonus > 0 && (
            <>
              <div className="bg-green-500" style={{ width: `${100 - dados.razao_30d.pct_bonus}%` }} />
              <div className="bg-amber-400" style={{ width: `${dados.razao_30d.pct_bonus}%` }} />
            </>
          )}
        </div>
        <p className="text-sm text-slate-600 mt-2">
          🟢 Nível-prova: {dados.razao_30d.nivel_prova} · 🟡 Bônus: {dados.razao_30d.bonus} ({dados.razao_30d.pct_bonus}%)
        </p>
      </section>

      {/* Distribuições (barras simples; gráficos completos na Fase 2) */}
      {dados.erros_por_bloco.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <section className="bg-white rounded-xl border border-slate-200 p-5">
            <h2 className="font-bold text-blue-800 mb-3">Erros por bloco</h2>
            {dados.erros_por_bloco.map((b) => (
              <div key={b.bloco} className="mb-2">
                <div className="flex justify-between text-sm text-slate-600">
                  <span>{b.bloco}</span><span>{b.total}</span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full">
                  <div className={`h-3 rounded-full ${COR_BARRA_PESO[b.peso]}`} style={{ width: `${(b.total / maxBloco) * 100}%` }} />
                </div>
              </div>
            ))}
          </section>
          <section className="bg-white rounded-xl border border-slate-200 p-5">
            <h2 className="font-bold text-blue-800 mb-3">Erros por categoria</h2>
            {dados.erros_por_categoria.map((c) => (
              <div key={c.categoria} className="mb-2">
                <div className="flex justify-between text-sm text-slate-600">
                  <span>{ROTULO_CATEGORIA[c.categoria] ?? c.categoria}</span><span>{c.total}</span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full">
                  <div className="h-3 rounded-full bg-purple-500" style={{ width: `${(c.total / maxCat) * 100}%` }} />
                </div>
              </div>
            ))}
          </section>
        </div>
      )}
    </div>
  );
}
