// node cast.cjs out.png W H '<js: مشهد>'  : يعرض الشخصيات من ملفات اللعبة نفسها
const {chromium}=require('playwright');(async()=>{const [,,out,W,H,code]=process.argv;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:+W,height:+H}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log(m.text().slice(0,400)));
await p.route('**/__t.html',r=>r.fulfill({contentType:'text/html',body:`<body style="margin:0"><script type="module">
import { T } from './js/day/look.js';import { person, SAAD } from './js/day/person.js';
const LOOK={saad:SAAD,layla:{dress:0x3d5f73,scarf:0xf1ddc4,mouth:[0,1.322,.156]},yusuf:{dress:0x2a2830,scarf:0x54303f,sash:0x3a3742,mouth:[0,1.552,.108]},nasser:{dress:0x7f93a3,scarf:0xf0ebe0,mouth:[0,1.52,.183]}};
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(innerWidth,innerHeight);document.body.append(R.domElement);R.toneMapping=T.ACESFilmicToneMapping;
const S=new T.Scene();S.background=new T.Color(0xc9c2b6);S.add(new T.HemisphereLight(0xffffff,0x8a7a66,2.2));const k=new T.DirectionalLight(0xfff0dd,2.6);k.position.set(-1.6,2.9,2.6);S.add(k);
const cam=new T.PerspectiveCamera(17,innerWidth/innerHeight,.1,50);const mk=async(w,x,ry=0,z=0)=>{const q=await person(w,LOOK[w]);q.G.position.set(x,0,z);q.G.rotation.y=ry;S.add(q.G);return q};const run=(q,s,l,look)=>{for(let i=0;i<s*30;i++)q.tick(1/30,l,look)};
cam.position.set(0,1.1,8);cam.lookAt(0,.92,0);
try{${code}}catch(e){console.log('ERR',e.stack)}
R.render(S,cam);document.title='ok';</script>`}));
await p.goto('http://localhost:8145/__t.html');await p.waitForFunction(()=>document.title==='ok',null,{timeout:60000}).catch(()=>console.log('timeout'));await p.screenshot({path:out});await b.close()})()
