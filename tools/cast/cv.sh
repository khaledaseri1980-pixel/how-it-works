export NODE_PATH=$(npm root -g); cd /tmp/claude-0/s/887677665380/scratchpad
for i in "$@"; do timeout 100 node cast.cjs v$i.png 1700 640 "$(cat c$i.js)" | grep -v "GL Driver" & done; wait
python3 -I -c "
import sys
from PIL import Image
a=sys.argv[1:];o=Image.new('RGB',(1700,640*len(a)))
for n,i in enumerate(a):o.paste(Image.open(f'v{i}.png').convert('RGB'),(0,640*n))
o.save('v.png')" "$@"
