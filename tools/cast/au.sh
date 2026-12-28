# بطاقة مراجعة: $1 لاحقة، أمام وجانب وخلف
S=$1; Y=${2:-saad}
L="[\"$Y\",-1.35,R],[\"layla$S\",-0.45,R],[\"yusuf$S\",0.45,R],[\"nasser$S\",1.35,R]"
J="["; for r in "a 0" "b 1.57" "c 3.14"; do set -- $r; J="$J[\"q$1\",1500,740,[${L//R/$2}],\"0,1.0,7,0,0.92,0,17.6\"],"; done
timeout 100 node shot2.cjs "${J%,}]"
python3 -c "
from PIL import Image
o=Image.new('RGB',(1500,2220))
for i,f in enumerate('abc'):o.paste(Image.open('q'+f+'.png').convert('RGB'),(0,740*i))
o.save('au.png')"
