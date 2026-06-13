// Cliente HTTP minimalista. Caminhos relativos ("/api/...") funcionam tanto
// no dev (proxy do Vite) quanto em produção (backend serve o build estático).
const BASE = import.meta.env.VITE_API_URL ?? "";

async function tratar<T>(resp: Response): Promise<T> {
  if (!resp.ok) {
    let detalhe = `Erro ${resp.status}`;
    try {
      const corpo = await resp.json();
      if (corpo.detail) detalhe = typeof corpo.detail === "string" ? corpo.detail : JSON.stringify(corpo.detail);
    } catch {
      /* resposta sem corpo JSON */
    }
    throw new Error(detalhe);
  }
  return resp.json() as Promise<T>;
}

export async function get<T>(caminho: string): Promise<T> {
  return tratar(await fetch(BASE + caminho));
}

export async function post<T>(caminho: string, corpo?: unknown): Promise<T> {
  return tratar(
    await fetch(BASE + caminho, {
      method: "POST",
      headers: corpo !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    })
  );
}

export async function patch<T>(caminho: string, corpo: unknown): Promise<T> {
  return tratar(
    await fetch(BASE + caminho, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
    })
  );
}

export async function del(caminho: string): Promise<void> {
  const resp = await fetch(BASE + caminho, { method: "DELETE" });
  if (!resp.ok) throw new Error(`Erro ${resp.status}`);
}

export async function upload<T>(caminho: string, arquivo: File): Promise<T> {
  const form = new FormData();
  form.append("arquivo", arquivo);
  return tratar(await fetch(BASE + caminho, { method: "POST", body: form }));
}

export async function getTexto(caminho: string): Promise<string> {
  const resp = await fetch(BASE + caminho);
  if (!resp.ok) throw new Error(`Erro ${resp.status}`);
  return resp.text();
}

/** Dispara o download de um conteúdo como arquivo no navegador. */
export function baixar(nome: string, conteudo: string, tipo = "application/json") {
  const blob = new Blob([conteudo], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.click();
  URL.revokeObjectURL(url);
}
