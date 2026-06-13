import { useCallback, useEffect, useState } from "react";
import { get } from "./api";
import type { Concurso } from "./types";
import Dashboard from "./pages/Dashboard";
import RegistrarErro from "./pages/RegistrarErro";
import Conceitos from "./pages/Conceitos";
import Concursos from "./pages/Concursos";

type Tela = "dashboard" | "registrar" | "conceitos" | "concursos";

const ABAS: { id: Tela; rotulo: string }[] = [
  { id: "dashboard", rotulo: "📊 Painel" },
  { id: "registrar", rotulo: "✍️ Registrar erro" },
  { id: "conceitos", rotulo: "📚 Conceitos" },
  { id: "concursos", rotulo: "🏛️ Concursos" },
];

export default function App() {
  const [tela, setTela] = useState<Tela>("dashboard");
  const [concurso, setConcurso] = useState<Concurso | null>(null);
  const [erroCarga, setErroCarga] = useState("");

  const carregarAtivo = useCallback(() => {
    get<Concurso>("/api/concursos/ativo")
      .then((c) => {
        setConcurso(c);
        setErroCarga("");
      })
      .catch((e) => setErroCarga(e.message));
  }, []);

  useEffect(carregarAtivo, [carregarAtivo]);

  const diasRestantes = concurso?.data_prova
    ? Math.ceil((new Date(concurso.data_prova + "T00:00:00").getTime() - Date.now()) / 86400000)
    : null;

  return (
    <div className="min-h-screen">
      {/* Cabeçalho: nome do concurso ativo + contagem regressiva (roxo = edital) */}
      <header className="bg-purple-700 text-white px-6 py-4">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">{concurso ? concurso.nome : "Estudo Error-Driven"}</h1>
            {concurso && (
              <p className="text-purple-200 text-sm">
                Banca-alvo: {concurso.banca_alvo} · {concurso.cargo_area}
              </p>
            )}
          </div>
          {diasRestantes !== null && (
            <div className="bg-purple-900 rounded-xl px-5 py-2 text-center">
              <div className="text-3xl font-extrabold tabular-nums">{diasRestantes}</div>
              <div className="text-xs text-purple-200">dias para a prova</div>
            </div>
          )}
        </div>
      </header>

      <nav className="bg-white border-b border-slate-200 px-6">
        <div className="max-w-5xl mx-auto flex gap-1 overflow-x-auto">
          {ABAS.map((aba) => (
            <button
              key={aba.id}
              onClick={() => setTela(aba.id)}
              className={`px-4 py-3 font-medium whitespace-nowrap border-b-4 transition ${
                tela === aba.id
                  ? "border-blue-600 text-blue-700"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              {aba.rotulo}
            </button>
          ))}
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-6">
        {erroCarga && tela !== "concursos" && (
          <div className="bg-red-100 border-2 border-red-400 text-red-800 rounded-xl p-4 mb-4">
            ⚠️ {erroCarga} — vá em <button className="underline font-semibold" onClick={() => setTela("concursos")}>Concursos</button> para importar um perfil.
          </div>
        )}
        {tela === "dashboard" && <Dashboard aoIrParaRegistrar={() => setTela("registrar")} />}
        {tela === "registrar" && concurso && <RegistrarErro concurso={concurso} />}
        {tela === "conceitos" && <Conceitos />}
        {tela === "concursos" && <Concursos aoMudarAtivo={carregarAtivo} />}
      </main>
    </div>
  );
}
