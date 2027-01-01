"""Escreve ../lei.js a partir do texto da lei já separado por dispositivo: lei.json (LC 227) e outras.json (LC 214 e Decreto 70.235).
Uso: python3 lei/gera.py lei/lei.json lei/outras.json lei.js. A letra da lei não é alterada."""
import json, sys
A, O = (json.load(open(f)) for f in sys.argv[1:3])
CAP = {"I": "Do Processo Administrativo Tributário", "II": "Do Contencioso Administrativo Tributário", "III": "Dos Órgãos de Julgamento", "IV": "Da Representação da Fazenda Pública", "V": "Disposições Finais"}
open(sys.argv[3], "w").write("/* LC 227/2026, arts. 54 a 102, e as outras leis que o processo usa, por dispositivo: [identificação, texto]. */\nwindow.LEI=" + json.dumps({"cap": CAP, "arts": A, "outras": O}, ensure_ascii=False, separators=(",", ":")) + ";\n")
