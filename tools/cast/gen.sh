# توليد شخصية بأشكالها الأربعة ثم حزمها
w=$1; B=1; [ $w = yusuf ] && B=0.92
SUF=_n python3 cast5.py $w >/dev/null
(SUF=_o MORPH='[["mouth-open",0.55]]' python3 cast5.py $w & SUF=_u MORPH='[["mouth-pursing",0.7]]' python3 cast5.py $w & SUF=_b MORPH="[[\"eye-left-closure\",$B],[\"eye-right-closure\",$B]]" python3 cast5.py $w & wait) >/dev/null
python3 pack.py $w
