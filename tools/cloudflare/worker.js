// ملفات الموقع تُعرض مباشرة دون المرور من هنا. يمر ملف التحقق من Google وحده: Cloudflare يحوّل عناوين html.، وGoogle يريد العنوان كما هو.
const KEY = 'google927f2d4f34ec0071.html';
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // النطاق game. هو اللعبة وحدها: جذره صفحتها
    if (url.hostname.startsWith('game.') && (url.pathname === '/' || url.pathname === '/index.html')) return env.ASSETS.fetch(new Request(new URL('/game/', url), request));
    if (url.pathname === '/' + KEY) return new Response('google-site-verification: ' + KEY, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    return env.ASSETS.fetch(request);
  },
};
