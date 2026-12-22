// Run after the static build. A failed check blocks publishing on Netlify.
import assert from 'node:assert/strict'
import {readFile,stat} from 'node:fs/promises'
import {Script} from 'node:vm'
const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8')
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
assert(scripts.length>=3,'Missing UI scripts')
for(const [,code] of scripts)new Script(code)
assert(html.includes('id="home"') && html.includes('id="intro"'))
assert((await stat(new URL('../dist/credit.webp',import.meta.url))).size>0)
const config=JSON.parse(html.match(/const siteConfig=(.+)/)[1])
assert.equal(config.guestbook,Boolean(process.env.LUKA_API_BASE))
assert.equal(config.railwayToasts,config.guestbook)
for(const base of [config.mediaBase,config.apiBase].filter(Boolean)){
  const url=new URL(base)
  assert(url.protocol==='https:' && !url.username && !url.password && !url.search && !url.hash,'Use a public HTTPS base URL without credentials or query parameters')
}
const catalog=JSON.parse(await readFile(new URL('catalog.json',import.meta.url),'utf8'))
const files=[...catalog.audio.map(name=>name.replace(/\.wav$/i,'.mp3')),...catalog.video]
assert.equal(new Set(files).size,files.length,'Duplicate public media names')
assert(files.every(name=>/^[^/\\]+\.(mp3|mp4)$/i.test(name)),'Unexpected public media format')
console.log('Static site checks passed')
