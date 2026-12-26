// 화면을 캡처하고, 항목별 답변을 review/answers.json에 저장하는 로컬 리뷰 서버를 연다.
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'

// 스킬 폴더가 아니라 앱 폴더에 설치된 Playwright를 쓴다
const { chromium } = createRequire(process.cwd() + '/package.json')('@playwright/test')
const root = process.cwd(), dir = resolve(root, 'review'), dist = resolve(root, 'dist'), PORT = Number(process.env.REVIEW_PORT ?? 4187)
const origin = `http://localhost:${PORT}`
const mode = process.argv[2]
const items = JSON.parse(await readFile(resolve(dir, 'items.json'), 'utf8'))
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webmanifest': 'application/manifest+json' }

const server = createServer(async (req, res) => {
  const end = (code, body = '', type = 'text/plain; charset=utf-8') => { res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' }); res.end(body) }
  try {
    const path = decodeURIComponent(new URL(req.url, origin).pathname)
    if (path === '/') return end(200, page(), types['.html'])
    if (path === '/answers' && req.method === 'GET') return end(200, await readFile(resolve(dir, 'answers.json'), 'utf8').catch(() => '{}'), 'application/json')
    if (path === '/answers' && req.method === 'POST') {
      if (req.headers.origin !== origin) return end(403)
      let body = ''
      for await (const c of req) { body += c; if (body.length > 500_000) return end(413) }
      const a = JSON.parse(body)
      await writeFile(resolve(dir, 'answers.json'), JSON.stringify({ savedAt: new Date().toISOString(), general: String(a.general ?? ''), items: Object.fromEntries(items.map(i => [i.id, { title: i.title, answer: a.items?.[i.id]?.answer ?? null, comment: String(a.items?.[i.id]?.comment ?? '') }])) }, null, 2))
      return end(200, 'ok')
    }
    if (path === '/site') { res.writeHead(302, { location: '/site/' }); return res.end() }
    const [base, rel] = path.startsWith('/site/') ? [dist, path.slice(6) || 'index.html'] : path.startsWith('/shots/') ? [resolve(dir, 'shots'), path.slice(7)] : [null]
    const file = base && resolve(base, rel)
    if (!file || !file.startsWith(base + sep)) return end(404)
    end(200, await readFile(file), types[extname(file)] ?? 'application/octet-stream')
  } catch (e) { end(e.code === 'ENOENT' ? 404 : 400, '열 수 없습니다.') }
})
server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `이미 ${origin} 에서 열려 있습니다.` : e); process.exit(1) })
await new Promise(ok => server.listen(PORT, 'localhost', ok))

if (mode !== '--serve') {
  await rm(resolve(dir, 'shots'), { recursive: true, force: true }); await mkdir(resolve(dir, 'shots'), { recursive: true })
  const browser = await chromium.launch({ channel: 'chrome' })
  await Promise.all([0, 1, 2, 3].map(async w => {
    for (const i of items.filter((_, k) => k % 4 === w)) {
      const page = await browser.newPage({ viewport: i.mobile ? { width: 390, height: 844 } : { width: 1360, height: 900 }, locale: 'ko-KR', reducedMotion: 'reduce' })
      await page.goto(`${origin}/site/${i.route}`); await page.evaluate(() => document.fonts.ready)
      for (const [act, a, b] of i.actions ?? []) {
        if (act === 'click') await page.locator(a).first().click()
        else if (act === 'fill') await page.locator(a).first().fill(b)
        else if (act === 'press') await page.keyboard.press(a)
        else throw new Error(`${i.id}: 모르는 동작 ${act}`)
      }
      if (i.highlight) await page.locator(i.highlight).first().evaluate(e => { e.style.outline = '4px solid #d6006c'; e.style.outlineOffset = '4px'; e.scrollIntoView({ block: 'center' }) })
      await page.waitForTimeout(200); await page.screenshot({ path: resolve(dir, 'shots', `${i.id}.png`) }); await page.close()
    }
  }))
  await browser.close()
  console.log(`화면 ${items.length}개를 캡처했습니다.`)
}
if (mode === '--capture') { server.close(); process.exit(0) }
console.log(`리뷰 사이트: ${origin}`)

function page() {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  return `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MediGuide 리뷰</title><style>
*{box-sizing:border-box}body{margin:0;font:16px/1.65 "Malgun Gothic",sans-serif;color:#12302D;word-break:keep-all}h1,h2,p{margin:0}
header{position:sticky;top:0;z-index:2;color:#F1FAF7;background:#0E5A52;padding:.8rem 1.5rem;display:flex;flex-wrap:wrap;gap:.4rem 1.5rem;align-items:center}h1{font-size:1.25rem}header p{margin-right:auto}
main{max-width:88rem;margin:auto;padding:1.5rem}article{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(18rem,1fr);gap:2rem;padding:2rem 0;border-bottom:1px solid #C5D5D1;scroll-margin-top:4rem}
.shot{align-self:start}.shot img{display:block;width:100%;border:1px solid #C5D5D1}.shot.m img{width:min(100%,20rem);margin:auto}h2{font-size:1.3rem;line-height:1.4}article>div{display:grid;gap:.8rem;align-content:start}
.rec{background:#E8F1EE;padding:.7rem 1rem}fieldset{border:0;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:.5rem}legend{font-weight:700;margin-bottom:.3rem}
label.o{border:1px solid #12302D;border-radius:3px;padding:.45rem 1rem;cursor:pointer}label.o:has(:checked){background:#12302D;color:#fff}label.o:has(:focus-visible),a:focus-visible,button:focus-visible,textarea:focus-visible{outline:3px solid #1f5fa8;outline-offset:2px}.o input{position:absolute;opacity:0}
textarea{width:100%;font:inherit;padding:.6rem;border:1px solid #4C6462;border-radius:3px}button{font:inherit;background:#12302D;color:#fff;border:0;border-radius:3px;padding:.45rem 1rem;cursor:pointer}a{color:#1f5fa8}.g{padding:2rem 0;display:grid;gap:.6rem}
@media(max-width:800px){article{grid-template-columns:minmax(0,1fr)}header{position:static}}</style>
<header><h1>MediGuide 리뷰</h1><p id="count"></p><span id="save" role="status"></span><button id="copy">답변 복사</button></header><main>
<p>그림을 보고 항목마다 하나를 고르세요. 답변은 바로 저장됩니다. 다 고른 뒤 Claude에게 “리뷰 답변 반영해줘”라고 말하면 됩니다. <a href="/site/" target="_blank">실제 사이트 열기</a></p>
${items.map((i, n) => `<article id="${esc(i.id)}"><a class="shot${i.mobile ? ' m' : ''}" href="/shots/${esc(i.id)}.png" target="_blank"><img src="/shots/${esc(i.id)}.png" alt="${esc(i.title)} 화면, 크게 보기" loading="lazy"></a>
<div><h2>${n + 1}. ${esc(i.title)}</h2><p>${esc(i.question)}</p><p class="rec"><b>권장안</b> ${esc(i.recommend)}</p>
<fieldset><legend>답변</legend>${[['approve', '이대로 좋다'], ['change', '고친다'], ['hold', '나중에 정한다']].map(([v, t]) => `<label class="o"><input type="radio" name="${esc(i.id)}" value="${v}">${t}</label>`).join('')}</fieldset>
<label>의견<textarea rows="3" data-id="${esc(i.id)}" placeholder="고칠 점을 적어 주세요"></textarea></label><a href="/site/${esc(i.route)}" target="_blank">이 화면 직접 써 보기</a></div></article>`).join('')}
<label class="g"><b>그 밖의 의견</b><textarea id="general" rows="4"></textarea></label></main><script>
const ids=${JSON.stringify(items.map(i => i.id))},titles=${JSON.stringify(items.map(i => i.title)).replace(/</g, '\\u003c')},$=s=>document.querySelector(s);let t,loaded=false
const read=()=>({general:$('#general').value,items:Object.fromEntries(ids.map(i=>[i,{answer:$('input[name="'+i+'"]:checked')?.value??null,comment:$('[data-id="'+i+'"]').value}]))})
const count=()=>{const a=read();$('#count').textContent=ids.length+'개 중 '+ids.filter(i=>a.items[i].answer).length+'개 답변'}
const save=async()=>{try{const r=await fetch('/answers',{method:'POST',body:JSON.stringify(read())});if(!r.ok)throw 0;$('#save').textContent='저장됨'}catch{$('#save').textContent='저장 실패. 서버를 확인하고 답변 복사를 쓰세요.'}}
document.addEventListener('input',()=>{count();if(!loaded)return;$('#save').textContent='저장 중';clearTimeout(t);t=setTimeout(save,400)})
$('#copy').onclick=async()=>{const a=read(),n={approve:'승인',change:'수정',hold:'보류'};await navigator.clipboard.writeText(ids.map((i,k)=>(k+1)+'. ['+i+'] '+titles[k]+': '+(n[a.items[i].answer]??'미답변')+(a.items[i].comment?' / '+a.items[i].comment:'')).join('\\n')+(a.general?'\\n\\n그 밖의 의견: '+a.general:''));$('#save').textContent='복사됨'}
fetch('/answers').then(r=>r.json()).then(a=>{if(a.items)for(const i of ids){const x=a.items[i];if(!x)continue;if(x.answer){const e=$('input[name="'+i+'"][value="'+x.answer+'"]');if(e)e.checked=true}$('[data-id="'+i+'"]').value=x.comment??''}$('#general').value=a.general??'';loaded=true;count()}).catch(()=>{$('#save').textContent='이전 답변을 읽지 못했습니다.'})
</script></html>`
}
