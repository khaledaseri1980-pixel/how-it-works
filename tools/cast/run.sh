for w in saad layla yusuf nasser; do (SUF=_t timeout 110 python3 cast5.py $w 2>&1 | grep -A3 -i "error\|حلقات") & done; wait
timeout 100 bash au.sh _t saad_t
