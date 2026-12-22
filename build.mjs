import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createServer} from 'node:http'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const apps=JSON.parse(readFileSync('apps.json','utf8'))
const pages=new Map()
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const link=a=>a.url?'<a class="btn" href="'+esc(a.url)+'">'+(a.type==='Web'?'アプリを開く':'ダウンロード')+' ↗</a>':''
function page(file,title,body){
 const html=`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | YUTAKEMO APP</title>
 <style>${readFileSync('style.css','utf8')}</style>
 <header><a class="brand" href="index.html"><svg width="33" height="33" viewBox="0 0 32 32"><rect width="32" height="32" rx="9"/><path d="M7 8L16 19V26M16 19L25 8" stroke="white" stroke-width="4" fill="none"/><circle cx="16" cy="8" r="3" fill="#ff875d"/></svg>YUTAKEMO APP</a><a href="https://yutakemo.wixsite.com/ytkm">公式サイト　↗</a></header>
 <main>${body}</main><footer>© YUTAKEMO APP <a href="history.html">更新履歴</a> <a href="support.html">不具合報告・機能要望　→</a></footer></html>`
 pages.set('/'+file,html)
}
const cards=apps.map(a=>{
 if(!/^[a-z0-9-]+$/.test(a.id)||pages.has('/'+a.id+'.html')||['index','support','history'].includes(a.id))throw Error(a.id)
 if(a.url && new URL(a.url).protocol!=='https:')throw Error('HTTPS required')
 const art='<div class="art" aria-hidden="true">'+readFileSync('art/'+a.id+'.svg','utf8')+'</div>'
 const info=`<small>${esc(a.type)}${a.url?'':'　/　公開準備中'}</small><h2>${esc(a.name)}</h2><p>${esc(a.description)}</p>`
 page(a.id+'.html',a.name,`<article><a href="index.html">← アプリ一覧</a>${art}${info}${link(a)}<h3>使い方</h3><ol>${a.steps.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol><h3>更新履歴</h3>${a.history.map(s=>'<p>'+esc(s)+'</p>').join('')||'<p>更新履歴はまだありません。</p>'}</article>`)
 return `<section>${art}<div class="copy">${info}<div class="actions"><a href="${a.id}.html">詳しく見る　→</a>${link(a)}</div></div></section>`
}).join('')
page('index.html','アプリ一覧',`<h1>撮る人、踊る人のための<span>道具箱。</span></h1><p>ダンスの練習から撮影、素材の整理まで。ゆたけもが作ったアプリを集めました。</p>
<nav aria-label="アプリの絞り込み">${['すべて',...new Set(apps.map(a=>a.type))].map((t,i)=>`<button aria-pressed="${!i}">${esc(t)}</button>`).join('')}</nav>
<div class="grid">${cards}</div><script>
const tabs=[...document.querySelectorAll('button')]
tabs.forEach((tab,i)=>tab.onclick=()=>{
 tabs.forEach(t=>t.setAttribute('aria-pressed',t===tab))
 document.querySelectorAll('section').forEach(s=>s.hidden=!!i&&s.querySelector('small').textContent.split('　')[0]!==tab.textContent)
})
</script>`)
page('history.html','更新履歴',`<article><a href="index.html">← アプリ一覧</a><h1>更新履歴</h1><h3>サイトの更新</h3>${JSON.parse(readFileSync('history.json','utf8')).map(h=>'<p><strong>'+esc(h.date)+'</strong>　'+esc(h.text)+'</p>').join('')}<h3>アプリの更新</h3>${apps.map(a=>'<p><a href="'+a.id+'.html">'+esc(a.name)+'</a>　'+(a.history.length?a.history.map(s=>esc(s)).join(' / '):'更新情報は準備中です。')+'</p>').join('')}</article>`)
page('support.html','お問い合わせ','<article><a href="index.html">← アプリ一覧</a><h2>不具合報告・機能要望</h2><p>受付窓口は準備中です。</p></article>')
mkdirSync('dist',{recursive:true})
for(const [path,html] of pages)writeFileSync('dist'+path,html)
if(process.argv.includes('--serve'))createServer((req,res)=>{
 const html=pages.get(req.url==='/'?'/index.html':req.url)
 res.writeHead(html?200:404,{'Content-Type':'text/html; charset=utf-8'})
 res.end(html||'404')
}).listen(4178,'127.0.0.1')
