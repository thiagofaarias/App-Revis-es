"""Escreve ../lei.js a partir do texto da lei já separado por dispositivo (lei.json). A letra da lei não é alterada."""
import json, sys
A = json.load(open(sys.argv[1]))
CAP = {"I": "Do Processo Administrativo Tributário", "II": "Do Contencioso Administrativo Tributário", "III": "Dos Órgãos de Julgamento", "IV": "Da Representação da Fazenda Pública", "V": "Disposições Finais"}
open(sys.argv[2], "w").write("/* LC 227/2026, arts. 54 a 102, por dispositivo: [identificação, texto]. */\nwindow.LEI=" + json.dumps({"cap": CAP, "arts": A}, ensure_ascii=False, separators=(",", ":")) + ";\n")
