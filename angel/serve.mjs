import { createServer } from 'node:http'
import { stat } from 'node:fs/promises'
import { createReadStream } from 'node:fs'
import { pipeline } from 'node:stream/promises'
import {presets,site} from './build.mjs'

const port = Number(process.env.PORT || 3112)
const container=process.argv.includes('--container')
const host=container?'0.0.0.0':'127.0.0.1'
const media=site?[]:(await import('./media.mjs')).files
const files = new Map([
  ['/', [site?'../dist/index.html':'preview.html','text/html; charset=utf-8']],
  ['/credit.webp',['../public/megahurtz.webp','image/webp']],
  ...media
])
for(const name of presets){
  const path='/presets/vocals/'+encodeURIComponent(name)
  files.set(path,['../elements'+path,'application/octet-stream'])
}
createServer(async (req,res) => {
  const path = req.url.split('?')[0]
  if (['/home','/home.html','/index.html','/preview.html'].includes(path)) {
    return res.writeHead(302,{Location:path.startsWith('/home')?'/#home':'/'}).end()
  }
  const asset = files.get(path)
  if (!asset || (!container && !['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host))) return res.writeHead(404).end()
  try {
    const file = new URL(asset[0],import.meta.url)
    const {size} = await stat(file)
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
    const start = range ? Number(range[1]) : 0
    const end = range?.[2] ? Math.min(+range[2],size-1) : size-1
    if(start>end) return res.writeHead(416,{'Content-Range':'bytes */'+size}).end()
    if(range) res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`)
    res.writeHead(range?206:200,{'Content-Type':asset[1],'Cache-Control':'no-store',
      'Accept-Ranges':'bytes','Content-Length':end-start+1,'Cross-Origin-Resource-Policy':'same-origin'})
    if(req.method==='HEAD')return res.end()
    await pipeline(createReadStream(file,{start,end}),res)
  } catch {
    if(!res.headersSent)res.writeHead(500)
    res.end()
  }
}).listen(port,host,()=>console.log('http://'+host+':'+port+'/'))
