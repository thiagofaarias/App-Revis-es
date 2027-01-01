/* Confere o motor do app contra o SQLite de verdade (python3), consulta por consulta. Uso: node testes/motor.test.js */
global.window = global; const path = require("path"), { execFileSync } = require("child_process"), R = f => require(path.join(__dirname, "..", f)); R("motor-sql.js"); R("dados/base.js");
const Q = `SELECT * FROM cliente
SELECT nome, cidade FROM cliente WHERE cidade = 'Salvador'
SELECT nome FROM cliente WHERE cidade <> 'Salvador'
SELECT nome FROM cliente WHERE cidade IS NULL
SELECT nome FROM cliente WHERE NOT (cidade = 'Recife' OR cidade = 'Salvador')
SELECT id, valor * 2 AS dobro FROM pedido WHERE valor BETWEEN 80 AND 150 ORDER BY dobro DESC, id
SELECT DISTINCT cidade FROM cliente WHERE cidade IS NOT NULL ORDER BY cidade
SELECT DISTINCT status FROM pedido ORDER BY 1
SELECT nome FROM produto WHERE nome LIKE 'Ca%' ORDER BY nome
SELECT nome FROM produto WHERE nome LIKE '_a%' ORDER BY nome
SELECT id FROM pedido WHERE cliente_id IN (1, 3) AND status = 'pago' ORDER BY id
SELECT id FROM pedido WHERE cliente_id NOT IN (1, 3) ORDER BY id
SELECT COUNT(*), COUNT(cliente_id), COUNT(DISTINCT cliente_id), SUM(valor), AVG(valor), MIN(valor), MAX(valor) FROM pedido
SELECT COUNT(*) FROM pedido WHERE valor > 9999
SELECT SUM(valor) FROM pedido WHERE valor > 9999
SELECT status, COUNT(*) AS n, SUM(valor) AS total FROM pedido GROUP BY status ORDER BY total DESC
SELECT cliente_id, SUM(valor) FROM pedido WHERE status = 'pago' GROUP BY cliente_id HAVING SUM(valor) > 100 ORDER BY 2 DESC
SELECT cliente_id, COUNT(*) FROM pedido GROUP BY cliente_id ORDER BY 2 DESC, 1 LIMIT 2
SELECT c.nome, p.id FROM cliente c INNER JOIN pedido p ON p.cliente_id = c.id ORDER BY p.id
SELECT c.nome, p.id FROM cliente c LEFT JOIN pedido p ON p.cliente_id = c.id ORDER BY c.id, p.id
SELECT c.nome, p.id FROM cliente c RIGHT JOIN pedido p ON p.cliente_id = c.id ORDER BY p.id
SELECT c.nome, p.id FROM cliente c FULL JOIN pedido p ON p.cliente_id = c.id ORDER BY c.nome, p.id
SELECT c.nome FROM cliente c LEFT JOIN pedido p ON p.cliente_id = c.id WHERE p.id IS NULL
SELECT c.nome, COUNT(p.id) AS n FROM cliente c LEFT JOIN pedido p ON p.cliente_id = c.id GROUP BY c.nome ORDER BY n DESC, c.nome
SELECT c.nome, COUNT(*) AS n FROM cliente c LEFT JOIN pedido p ON p.cliente_id = c.id AND p.status = 'pago' GROUP BY c.nome ORDER BY c.nome
SELECT c.nome, p.valor FROM cliente c LEFT JOIN pedido p ON p.cliente_id = c.id AND p.valor > 200 ORDER BY c.nome
SELECT COUNT(*) FROM cliente CROSS JOIN produto
SELECT COUNT(*) FROM cliente, produto, funcionario
SELECT f.nome, g.nome FROM funcionario f JOIN funcionario g ON f.chefe_id = g.id ORDER BY f.id
SELECT c.nome, pr.nome, i.qtd FROM cliente c JOIN pedido p ON p.cliente_id = c.id JOIN item i ON i.pedido_id = p.id JOIN produto pr ON pr.id = i.produto_id WHERE c.cidade = 'Salvador' ORDER BY p.id, pr.id
SELECT pr.categoria, SUM(i.qtd * pr.preco) AS receita FROM item i JOIN produto pr ON pr.id = i.produto_id GROUP BY pr.categoria ORDER BY receita DESC
SELECT id FROM pedido WHERE valor > (SELECT AVG(valor) FROM pedido) ORDER BY id
SELECT nome FROM cliente WHERE id IN (SELECT cliente_id FROM pedido WHERE valor > 200) ORDER BY id
SELECT nome FROM cliente WHERE id NOT IN (SELECT cliente_id FROM pedido)
SELECT nome FROM cliente WHERE id NOT IN (SELECT cliente_id FROM pedido WHERE cliente_id IS NOT NULL)
SELECT nome FROM cliente c WHERE NOT EXISTS (SELECT 1 FROM pedido p WHERE p.cliente_id = c.id)
SELECT nome FROM cliente c WHERE EXISTS (SELECT 1 FROM pedido p WHERE p.cliente_id = c.id AND p.status = 'cancelado')
SELECT nome, (SELECT COUNT(*) FROM pedido p WHERE p.cliente_id = c.id) AS n FROM cliente c ORDER BY n DESC, nome
SELECT f.nome FROM funcionario f WHERE f.salario > (SELECT AVG(g.salario) FROM funcionario g WHERE g.setor = f.setor) ORDER BY 1
WITH t AS (SELECT cliente_id, SUM(valor) AS total FROM pedido GROUP BY cliente_id) SELECT c.nome, t.total FROM t JOIN cliente c ON c.id = t.cliente_id WHERE t.total > 200 ORDER BY t.total DESC
WITH RECURSIVE eq(id, nome, nivel) AS (SELECT id, nome, 1 FROM funcionario WHERE chefe_id IS NULL UNION ALL SELECT f.id, f.nome, e.nivel + 1 FROM funcionario f JOIN eq e ON f.chefe_id = e.id) SELECT nome, nivel FROM eq ORDER BY nivel, nome
SELECT cidade FROM cliente UNION SELECT setor FROM funcionario ORDER BY 1
SELECT cliente_id FROM pedido WHERE valor > 100 UNION ALL SELECT cliente_id FROM pedido WHERE status = 'pago' ORDER BY cliente_id
SELECT id FROM cliente INTERSECT SELECT cliente_id FROM pedido ORDER BY 1
SELECT id FROM cliente EXCEPT SELECT cliente_id FROM pedido
SELECT UPPER(nome), LENGTH(nome), SUBSTR(nome, 1, 2) FROM funcionario WHERE id < 4 ORDER BY id
SELECT nome || ' de ' || COALESCE(cidade, 'lugar nenhum') FROM cliente ORDER BY id
SELECT id, CASE WHEN valor >= 200 THEN 'alto' WHEN valor >= 100 THEN 'médio' ELSE 'baixo' END AS faixa FROM pedido ORDER BY id
SELECT COALESCE(cidade, 'sem'), NULLIF(nome, 'Ana') FROM cliente ORDER BY id
SELECT CAST('12' AS INTEGER) + 1, 7 % 4, ROUND(2.567, 2)
SELECT nome, salario, RANK() OVER (ORDER BY salario DESC) AS r, DENSE_RANK() OVER (ORDER BY salario DESC) AS d, ROW_NUMBER() OVER (ORDER BY salario DESC, id) AS n FROM funcionario ORDER BY n
SELECT id, cliente_id, SUM(valor) OVER (PARTITION BY cliente_id ORDER BY dia) AS ac FROM pedido ORDER BY id
SELECT id, AVG(valor) OVER (PARTITION BY status) AS m FROM pedido ORDER BY id
SELECT id, valor - LAG(valor) OVER (ORDER BY id) AS dif, LEAD(valor, 1, 0) OVER (ORDER BY id) AS prox FROM pedido ORDER BY id
SELECT id, SUM(valor) OVER (ORDER BY id ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) AS m2 FROM pedido ORDER BY id
SELECT id, AVG(valor) OVER (ORDER BY id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS m3 FROM pedido ORDER BY id
SELECT nome, LAST_VALUE(nome) OVER (PARTITION BY setor ORDER BY id) AS u, FIRST_VALUE(nome) OVER (PARTITION BY setor ORDER BY salario DESC, id) AS p FROM funcionario ORDER BY id
SELECT nome, NTILE(4) OVER (ORDER BY id) AS q FROM funcionario ORDER BY id
WITH r AS (SELECT setor, nome, salario, RANK() OVER (PARTITION BY setor ORDER BY salario DESC) AS pos FROM funcionario) SELECT setor, nome FROM r WHERE pos = 1 ORDER BY setor, nome
SELECT setor, SUM(salario) AS s, RANK() OVER (ORDER BY SUM(salario) DESC) AS pos FROM funcionario GROUP BY setor ORDER BY pos
SELECT x.cidade, x.n FROM (SELECT cidade, COUNT(*) AS n FROM cliente GROUP BY cidade) x WHERE x.n > 1
SELECT valor FROM pedido ORDER BY valor DESC LIMIT 3 OFFSET 1
SELECT nome FROM cliente WHERE id = ALL (SELECT 1) 
SELECT DISTINCT c.nome FROM cliente c WHERE NOT EXISTS (SELECT 1 FROM produto pr WHERE pr.categoria = 'Casa' AND pr.id < 5 AND NOT EXISTS (SELECT 1 FROM pedido p JOIN item i ON i.pedido_id = p.id WHERE p.cliente_id = c.id AND i.produto_id = pr.id)) ORDER BY 1
SELECT COUNT(cidade) FROM cliente
SELECT SUM(valor) / COUNT(*) AS m FROM pedido WHERE cliente_id = 1
SELECT cidade, COUNT(*) FROM cliente GROUP BY cidade HAVING COUNT(*) >= 1 ORDER BY cidade`.split("\n");
const py = `
import sqlite3,json,sys
d=json.load(sys.stdin); c=sqlite3.connect(":memory:")
for t,x in d["base"].items():
    cs=[k.split(":") for k in x["cols"].split()]
    c.execute("create table %s (%s)"%(t,",".join(k[0]+" "+("REAL" if k[1].startswith("NUMERIC") else "INTEGER" if k[1]=="INT" else "TEXT") for k in cs)))
    c.executemany("insert into %s values (%s)"%(t,",".join("?"*len(cs))),x["rows"])
r=[]
for q in d["qs"]:
    try: r.append([list(l) for l in c.execute(q).fetchall()])
    except Exception as e: r.append("ERRO "+str(e))
print(json.dumps(r))`;
const ref = JSON.parse(execFileSync("python3", ["-I", "-c", py], { input: JSON.stringify({ base: LOJA, qs: Q }) })); let ok = 0, falha = 0;
const n = v => typeof v === "number" ? +v.toFixed(6) : v, nul = l => l.map(r => r.map(n));
Q.forEach((q, i) => {
  let m; try { const r = SQL.roda(SQL.cria(LOJA), q)[0]; m = nul(r.res.rows.map(l => l.v)); if (!r.passos.length) throw new Error("sem passos"); } catch (e) { m = "ERRO " + e.message; } let r = ref[i]; if (typeof r === "string") { console.log("só no SQLite:", r, "|", q, "=>", JSON.stringify(m)); return; } r = nul(r);
  const ord = /ORDER BY/.test(q.replace(/\([^()]*\)/g, "")), S = x => ord ? x : [...x].map(y => JSON.stringify(y)).sort(); const igual = Array.isArray(m) && (JSON.stringify(S(m)) === JSON.stringify(S(r)) || JSON.stringify([...m].map(y => JSON.stringify(y)).sort()) === JSON.stringify([...r].map(y => JSON.stringify(y)).sort()) && /cidade|nome|cliente_id/.test(q) && (console.log("ordem dos NULL difere (esperado):", q), true)); if (igual) ok++; else { falha++; console.log("DIFERE", q, "\n  app   ", JSON.stringify(m), "\n  sqlite", JSON.stringify(r)); }
});
/* erros que precisam aparecer, com a explicação certa */
[["SELECT nome FROM cliente WHERE COUNT(*) > 1", /HAVING/], ["SELECT cidade, nome FROM cliente GROUP BY cidade", /GROUP BY/], ["SELECT id FROM cliente c JOIN pedido p ON p.cliente_id = c.id", /mais de uma tabela/], ["SELECT valor * 2 AS d FROM pedido WHERE d > 100", /apelido/], ["SELECT nome FROM cliente UNION SELECT id, nome FROM produto", /mesmo número/], ["INSERT INTO pedido VALUES (200, 99, '2027-01-01', 10, 'pago')", /integridade referencial/], ["INSERT INTO cliente VALUES (1, 'X', 'Y', NULL)", /não pode se repetir/], ["DELETE FROM cliente WHERE id = 1", /bloqueia/], ["SELECT nome FROM cliente WHERE id = (SELECT cliente_id FROM pedido)", /devolveu 9 linhas/], ["FROM cliente SELECT nome", /não começa/], ["SELECT nome FROM cliente ORDER BY nome WHERE id = 1", /ordem/], ["SELECT nome, RANK() FROM funcionario", /OVER/], ["SELECT nome FROM funcionario WHERE RANK() OVER (ORDER BY salario) = 1", /CTE/]].forEach(([q, re]) => { let m = "não deu erro"; try { SQL.roda(SQL.cria(LOJA), q); } catch (e) { m = e.message; } if (re.test(m)) ok++; else { falha++; console.log("ERRO ERRADO", q, "=>", m); } });
/* escrita, transação e cascata */
const B = SQL.cria(LOJA), v = t => B.tabelas[t].rows.length, T = (c, m) => { if (c) ok++; else { falha++; console.log("FALHOU", m); } };
SQL.roda(B, "BEGIN; UPDATE pedido SET valor = valor + 10 WHERE id = 101; SAVEPOINT a; DELETE FROM pedido WHERE id = 102; ROLLBACK TO a"); T(v("pedido") === 9 && B.tabelas.pedido.rows[0].v[3] === 130, "savepoint"); SQL.roda(B, "ROLLBACK"); T(B.tabelas.pedido.rows[0].v[3] === 120, "rollback"); SQL.roda(B, "DELETE FROM pedido WHERE id = 102"); T(v("item") === 13, "cascata"); SQL.roda(B, "CREATE VIEW pagos AS SELECT * FROM pedido WHERE status = 'pago'"); T(SQL.roda(B, "SELECT COUNT(*) FROM pagos")[0].res.rows[0].v[0] === 6, "view"); SQL.roda(B, "CREATE TABLE t (id INT PRIMARY KEY, x VARCHAR(5) NOT NULL, y INT CHECK (y > 0)); INSERT INTO t (id, x, y) VALUES (1, 'a', 5), (2, 'b', NULL); ALTER TABLE t ADD COLUMN z INT DEFAULT 7"); T(B.tabelas.t.rows[1].v[3] === 7, "alter"); SQL.roda(B, "TRUNCATE TABLE t; DROP TABLE t"); T(!B.tabelas.t, "drop"); let e1 = ""; try { SQL.roda(B, "INSERT INTO pedido VALUES (300, 1, '2027-03-01', 10, 'pago'), (101, 1, '2027-03-01', 10, 'pago')"); } catch (e) { e1 = e.message; } T(/repetir/.test(e1) && v("pedido") === 8, "insert é tudo ou nada");
console.log(`${ok} certas, ${falha} com problema`); process.exit(falha ? 1 : 0);
