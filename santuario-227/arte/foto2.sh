#!/bin/bash
# as doze casas em duas fotos
cd "$(dirname "$0")"; S=${1:-/tmp}; G=${2:-15}
f(){ node foto.js $1 "{\"figs\":[{\"x\":-2.5,\"signo\":\"$2\",\"giro\":$G},{\"x\":-1.5,\"signo\":\"$3\",\"giro\":$G},{\"x\":-0.5,\"signo\":\"$4\",\"giro\":$G},{\"x\":0.5,\"signo\":\"$5\",\"giro\":$G},{\"x\":1.5,\"signo\":\"$6\",\"giro\":$G},{\"x\":2.5,\"signo\":\"$7\",\"giro\":$G}],\"cam\":[0,1.45,7.4],\"alvo\":[0,1.33,0],\"fov\":22}" 'w=2000&h=800' 2>&1 | grep -v "GL\|PCF"; }
f $S/g2.png aries touro gemeos cancer leao virgem & f $S/g3.png libra escorpiao sagitario capricornio aquario peixes & wait
