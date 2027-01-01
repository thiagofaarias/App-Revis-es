/* Texto com marcas: **negrito**, *itálico*, `código`, ==marca-texto==, blocos ```sql e tabelas [[nome|colunas|linha|linha]]. */
window.Texto = (() => {
  const esc = s => SQL.esc(s), marca = s => esc(s).replace(/`([^`]+)`/g, (_, c) => "<code>" + c.replace(/[*=]/g, m => "&#" + m.charCodeAt(0) + ";") + "</code>").replace(/==([^=]+)==/g, "<mark>$1</mark>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
  const val = v => v === "NULL" ? null : /^-?\d+(\.\d+)?$/.test(v) ? +v : v;
  function bloco(s) {
    return s.split(/(```[\s\S]*?```|\[\[[\s\S]*?\]\])/).map(p => {
      if (p.startsWith("```")) return `<pre class="sql">${Esteira.pinta(p.replace(/^```\w*\n?/, "").replace(/\n?```$/, ""))}</pre>`;
      if (p.startsWith("[[")) { const [n, c, ...l] = p.slice(2, -2).split("|"); return `<div class="tq">${Peca.tab(n.trim(), c.split(",").map(x => x.trim()), l.map(x => x.split(",").map(y => val(y.trim()))))}</div>`; }
      return p.trim() ? p.trim().split(/\n\s*\n/).map(x => `<p>${marca(x.trim()).replace(/\n/g, "<br>")}</p>`).join("") : "";
    }).join("").replace(/(<div class="tq">[\s\S]*?<\/table><\/div>)+/g, m => `<div class="tabs scroll">${m}</div>`);
  }
  return Object.assign(marca, { bloco });
})();
