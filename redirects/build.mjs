// 新しい説明書サイトへの転送ページを redirects/dist に作る。
// 使い方: node redirects/build.mjs
// 転送元と転送先の対応は pages.json に書く。
import fs from 'node:fs';
import path from 'node:path';

const root = path.dirname(import.meta.dirname);
const dist = path.join(import.meta.dirname, 'dist');
const OLD = 'https://azukimochi.github.io/LLC-Docs/';
const NEW = 'https://docs.mochisfactory.com';
const pages = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'pages.json'), 'utf8'));

const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c');

// 転送の処理。ブラウザの中で動く。
// 1. 見出しへのリンク（#…）で、新しい名前が決まっているものはそこへ移動する
// 2. 決まっていない見出しは、同じ名前のまま渡す（更新履歴の #2.12.0 など）
function redirect(to, anchors) {
  var hash = '';
  try {
    // 以前のサイトには、先頭に見えない文字や「-」が付いた見出しがある
    hash = decodeURIComponent(location.hash.slice(1)).replace(/^[\u0000-\u0020\uFE0F\uFFFD-]+/, '');
  } catch (e) {}
  var url = new URL(Object.prototype.hasOwnProperty.call(anchors, hash) ? anchors[hash] : to);
  if (hash && !url.hash && !anchors[hash]) url.hash = hash;
  url.search = location.search;
  location.replace(url.href);
}

const page = (to, head = '') => `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>説明書は新しいサイトに移転しました | Light Limit Changer</title>
${head}<meta property="og:title" content="Light Limit Changerの説明書">
<meta property="og:description" content="説明書は新しいサイトに移転しました。">
<meta property="og:image" content="${NEW}/og/llc.png">
<meta property="og:url" content="${escape(to)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/LLC-Docs/img/favicon.ico">
<style>
:root { color-scheme: light dark; }
body { margin: 20vh auto 0; max-width: 32rem; padding: 0 1rem; font-family: sans-serif; line-height: 1.8; }
</style>
</head>
<body>
<p>Light Limit Changerの説明書は新しいサイトに移転しました。<br>
<a href="${escape(to)}">新しいサイトを開く</a></p>
</body>
</html>
`;

const write = (file, text) => {
  const out = path.join(dist, file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, text);
};

fs.rmSync(dist, { recursive: true, force: true });
let count = 0;
for (const [from, { to, aliases = [], anchors = {} }] of Object.entries(pages)) {
  const target = NEW + encodeURI(to);
  const table = {};
  for (const [dest, ids] of Object.entries(anchors)) for (const id of ids) table[id] = NEW + encodeURI(dest);
  const html = page(target, `<link rel="canonical" href="${escape(target.split('#')[0])}">
<script>(${redirect})(${json(target)}, ${json(table)});</script>
<noscript><meta http-equiv="refresh" content="0; url=${escape(target)}"></noscript>
`);
  // 以前のサイトは /faq.html と /faq.htm でも開けた
  const files = from ? [from, `${from}.html`, `${from}.htm`, ...aliases] : [''];
  for (const f of files) write(path.join(f, 'index.html'), html), count++;
}

// 対応表にないURL。行き先が決められないので、自動では移動しない
write('404.html', page(`${NEW}/llc/`, '<meta name="robots" content="noindex">\n'));
// 検索エンジンに転送を見つけてもらうため、以前と同じURLを載せておく
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(pages).map((p) => `<url><loc>${OLD}${p}</loc></url>`).join('\n')}
</urlset>
`);
// 画像は、ほかのサイトから直接使われていても切れないように残す
fs.cpSync(path.join(root, 'static'), dist, { recursive: true });
console.log(`転送ページ ${count}件を作りました`);
