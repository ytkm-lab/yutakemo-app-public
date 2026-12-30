import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createServer} from 'node:http'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const apps=JSON.parse(readFileSync('apps.json','utf8'))
const pages=new Map()
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const base='https://yutakemo-app.yutakemo.workers.dev/'
const beacon=process.env.CF_WEB_ANALYTICS_TOKEN || ''
if(beacon && !/^[a-f0-9]{32}$/i.test(beacon))throw Error('Invalid public beacon ID')
const paths=[]
const slug=(id,en)=>en?(id?'en-'+id:'en'):id
const local=(id,en)=>(slug(id,en)||'index')+'.html'
const github='https://github.com/ytkm-lab/'
const logo='<svg width="33" height="33" viewBox="0 0 32 32"><rect width="32" height="32" rx="9"/><path d="M7 8L16 19V26M16 19L25 8" stroke="white" stroke-width="4" fill="none"/><circle cx="16" cy="8" r="3" fill="#ff875d"/></svg>'
function page(id,en,title,desc,body,app){
 const lang=en?'en':'ja'
 const url=base+slug(id,en)
 const paired=id!=='history'
 const alt=paired?['ja','en','x-default'].map(l=>`<link rel="alternate" hreflang="${l}" href="${base+slug(id,l==='en')}">`).join(''):''
 const data=app?{'@context':'https://schema.org','@type':'SoftwareApplication',name:app.name,description:desc,url,inLanguage:lang,operatingSystem:app.type==='Web'?'Web browser':'Windows x64',applicationCategory:'MultimediaApplication',sameAs:github+app.repo}:null
 if(paired)paths.push(url)
 const html=`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${esc(title)} | YUTAKEMO APP ${en?"":"ゆたけも"}</title><meta name="description" content="${esc(desc)}">
 <link rel="canonical" href="${url}">${alt}
 <meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:type" content="website">
 ${data?'<script type="application/ld+json">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>':''}
 <style>${readFileSync('style.css','utf8')}</style></head><body>
 <header><a class="brand" href="${local('',en)}">${logo}YUTAKEMO APP</a>
 <a href="${local(paired?id:'',!en)}" lang="${en?'ja':'en'}">${en?'日本語':'English'}</a>
 <a href="https://yutakemo.wixsite.com/ytkm">${en?'Main site':'公式サイト'} ↗</a></header>
 <main>${body}</main><footer>© YUTAKEMO APP <a href="https://yutakemo.wixsite.com/ytkm">${en?"Yutakemo website":"ゆたけも公式サイト"} ↗</a> <a href="https://x.com/Yutakemo">X @Yutakemo ↗</a> <a href="${github}yutakemo-app-public">GitHub</a>${en?'<a href="en-support.html">Feedback</a> <a href="history.html">Updates (日本語)</a>':'<a href="history.html">更新履歴</a> <a href="support.html">ご要望・お問い合わせ</a>'}</footer>
 ${beacon?`<small>${en?'Page traffic is measured with':'ページの閲覧状況の集計に'} <a href="https://www.cloudflare.com/web-analytics/">Cloudflare Web Analytics</a>${en?'.':' を使用しています。'}</small><script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${beacon}"}'></script>`:''}
 </body></html>`
 pages.set('/'+local(id,en),html)
}
for(const en of [false,true]){
 const cards=apps.map(raw=>{
 const a=en?{...raw,...raw.en}:raw
 if(!/^[a-z0-9-]+$/.test(a.id)||pages.has('/'+local(a.id,en))||['en','index','support','history'].includes(a.id))throw Error(a.id)
 if(a.url && new URL(a.url).protocol!=='https:')throw Error('HTTPS required')
 const art='<div class="art" aria-hidden="true">'+readFileSync('art/'+a.id+'.svg','utf8')+'</div>'
 const info=`<small>${esc(a.type)}${a.url?'':en?'　/　Coming soon':'　/　公開準備中'}</small><h2>${esc(a.name)}</h2><p>${esc(a.description)}</p>`
 const link=a.url?`<a class="btn" href="${esc(a.url)}">${a.type==='Web'?(en?'Open app':'アプリを開く'):(en?'Download':'ダウンロード')} ↗</a>`:''
 const title=a.name+' – '+(en?a.title:a.jaTitle)
 const history=en||!a.history.length?'':'<h3>更新履歴</h3>'+a.history.map(s=>'<p>'+esc(s)+'</p>').join('')
 page(a.id,en,title,a.description,`<article><a href="${local('',en)}">← ${en?'All apps':'アプリ一覧'}</a>${art}${info.replace('<h2>','<h1>').replace('</h2>','</h1>')}${link}　<a href="${github+a.repo}">GitHub ↗</a><h3>${en?'How to use':'使い方'}</h3><ol>${a.steps.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol>${history}</article>`,a)
 return `<section>${art}<div class="copy">${info}<div class="actions"><a href="${local(a.id,en)}" aria-label="${esc(a.name)} ${en?'details':'の詳細'}">${en?'Details':'詳しく見る'} →</a>${link}</div></div></section>`
 }).join('')
 const desc=en?'Practice dance routines, find your mark on camera and organize Canon RAW footage in Windows File Explorer.':'ダンス練習のカウントイン、撮影時の立ち位置ガイド、Canon RAW動画のサムネイルや星をWindowsで表示するツールを紹介します。'
 page('',en,en?'Dance practice and Canon RAW tools':'ダンス練習・撮影・Canon RAW動画の整理ツール',desc,`<h1>${en?'Tools for dancers and filmmakers.':'撮る人、踊る人のための<span>道具箱。</span>'}</h1><p>${desc}</p>
<nav aria-label="${en?'Filter apps':'アプリの絞り込み'}">${[en?'All':'すべて',...new Set(apps.map(a=>a.type))].map((t,i)=>`<button aria-pressed="${!i}">${esc(t)}</button>`).join('')}</nav>
<div class="grid">${cards}</div><script>
const tabs=[...document.querySelectorAll('button')]
tabs.forEach((tab,i)=>tab.onclick=()=>{
 tabs.forEach(t=>t.setAttribute('aria-pressed',t===tab))
 document.querySelectorAll('section').forEach(s=>s.hidden=!!i&&s.querySelector('small').textContent.split('　')[0]!==tab.textContent)
})
</script>`)
}
page('history',false,'更新履歴','アプリのリリースと変更点',`<article><a href="index.html">← アプリ一覧</a><h1>更新履歴</h1><h3>サイトの更新</h3>${JSON.parse(readFileSync('history.json','utf8')).map(h=>'<p><strong>'+esc(h.date)+'</strong>　'+esc(h.text)+'</p>').join('')}<h3>アプリの更新</h3>${apps.map(a=>'<p><a href="'+a.id+'.html">'+esc(a.name)+'</a>　'+(a.history.length?a.history.map(s=>esc(s)).join(' / '):'更新情報は準備中です。')+'</p>').join('')}</article>`)
for(const en of [false,true]){
 const lang=en?'en':'ja'
 const form='https://docs.google.com/forms/d/e/1FAIpQLSej-FwEZKFELoI46XY07IwEs2Xoqvwse_JzG_9GK_5L7NMTAg/viewform?hl='+lang
 const title=en?'Feedback and support':'ご要望・お問い合わせ'
 const intro=en?'Send feedback about YuCount, YuPosi, CRM Stars or CRM Thumbnail Provider. Choose the app, category and message. Only include an email if you want a reply. Responses are private.':'ゆカウント、ゆポジ、CRM Stars、CRM Thumbnail Provider の共通窓口です。対象アプリと種類を選び、内容をご記入ください。返信先は任意です。回答は公開されません。'
 page('support',en,title,intro,`<article><a href="${local('',en)}">← ${en?'All apps':'アプリ一覧'}</a>
 <h1>${title}</h1><p>${intro}</p>
 <p><a class="btn" href="${local('support',!en)}">${en?'日本語':'English'}</a>　<a href="${form}">${en?'Open Google Form':'Googleフォームを開く'} ↗</a></p>
 <iframe title="${title}" src="${form}&amp;embedded=true" width="100%" height="1450" style="border:0;margin-top:24px" loading="lazy" referrerpolicy="no-referrer"></iframe></article>`)
}
mkdirSync('dist',{recursive:true})
for(const [path,html] of pages)writeFileSync('dist'+path,html)
if(process.argv.includes('--serve'))createServer((req,res)=>{
 const html=pages.get(req.url==='/'?'/index.html':req.url)
 res.writeHead(html?200:404,{'Content-Type':'text/html; charset=utf-8'})
 res.end(html||'404')
}).listen(4178,'127.0.0.1')
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(url=>'<url><loc>'+url+'</loc></url>').join('\n')+'</urlset>')
writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n')
