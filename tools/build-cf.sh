#!/bin/sh
# يجهّز ما يُنشر على Cloudflare Pages في dist: ملفات الموقع وحدها، دون الاختبارات والأدوات والوثائق.
set -e
cd "$(dirname "$0")/.."
mkdir -p dist
cp -R 404.html content css favicon.ico fonts google927f2d4f34ec0071.html icons img index.html js manifest.json r robots.txt sitemap.xml sw.js vendor dist/
cp tools/cloudflare/_headers tools/cloudflare/_redirects dist/
