import settings,{hostedVideos} from './config.mjs'
import {readFile, writeFile, mkdir, copyFile, readdir} from 'node:fs/promises'
export const site=process.argv.includes('--site')
const netlify=site && process.argv.includes('--netlify')
const preview=netlify && !settings.mediaBase

// Keep the preview self-contained and keep the original photos off the server.
const local = name => new URL(name,import.meta.url)
const template = await readFile(local('templates/intro.tpl'),'utf8')
const script = await readFile(local('transition.js'),'utf8')
const read = name=>readFile(local(name),'utf8')
const base64 = async name=>(await readFile(local(name))).toString('base64')
const styles = (await read('home.css')).replace('SIGNATURE',await base64('signature.png'))
let markup = await read('templates/home.tpl') + await read('templates/dialogs.tpl')
for (const n of [2,3,11,12]) markup=markup.replace('PHOTO_'+n,await base64('Luka'+n+'.webp'))
const stickers={}
for(let id=10;id<=53;id++)stickers[id]='data:image/webp;base64,'+await base64('stickers/'+id+'.webp')
// Hosted builds only need the list of filenames, not gigabytes of masters.
const library=site ? JSON.parse(await read('catalog.json')) : (await import('./media.mjs')).library
if(site)library.video=library.video.filter(name=>hostedVideos.includes(name))
if(!site && !process.argv.includes('--container') && (library.audio.length || library.video.length)){
  await writeFile(local('catalog.json'),JSON.stringify(library,null,2)+'\n')
}
// A first Netlify deploy can run before R2 has a public hostname.
if(preview){
  console.log('Set MEDIA_BASE_URL to enable the hosted player. Using Spotify and YouTube links.')
  library.audio=[]
  library.video=[]
}
const vocals=local('../elements/presets/vocals/')
await mkdir(vocals,{recursive:true})
export const presets=(await readdir(vocals,{withFileTypes:true}))
  .filter(entry=>entry.isFile() && !entry.name.startsWith('.') && /\.(fst|zip)$/i.test(entry.name))
  .map(entry=>entry.name)
  .sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))
const messages=(await read('toast-messages.txt')).split(/\r?\n/).map(line=>line.trim()).filter(Boolean)
if(!messages.length)throw Error('Add at least one message to angel/toast-messages.txt')
library.titles=JSON.parse(await read('track-titles.json'))
const homepage = (await read('home.js'))
  .replace('TOAST_MESSAGES',()=>JSON.stringify(messages).replaceAll('<','\\u003c'))
  .replace('VOCAL_PRESETS',()=>JSON.stringify(presets).replaceAll('<','\\u003c'))
  .replace('MEDIA_LIBRARY',()=>JSON.stringify(library).replaceAll('<','\\u003c'))
  .replace('STICKER_LIBRARY',()=>JSON.stringify(stickers))
const config=site?settings:{measurementId:'',guestbook:false,railwayToasts:false,mediaBase:''}
if(netlify){
  // Connect the live guestbook only after Railway allows the Netlify origin.
  config.guestbook=!!process.env.LUKA_API_BASE
  config.railwayToasts=config.guestbook
  if(config.guestbook&&!config.apiBase.startsWith('https://'))throw Error('Use HTTPS for LUKA_API_BASE')
}
config.introAudio=library.audio.includes('everytime 2 (mastered).wav')
if(site){
  if(!preview&&!config.mediaBase.startsWith('https://'))throw Error('Set MEDIA_BASE_URL to the HTTPS media folder before building the hosted site.')
  await mkdir(local('../dist/'),{recursive:true})
  const output=local('../dist/presets/vocals/')
  await mkdir(output,{recursive:true})
  for(const name of presets){
    const file=encodeURIComponent(name)
    await copyFile(new URL(file,vocals),new URL(file,output))
  }
  await copyFile(local('../public/megahurtz.webp'),local('../dist/credit.webp'))
}
await writeFile(local(site?'../dist/index.html':'preview.html'),template
  .replace('SITE_CONFIG',()=>JSON.stringify(config).replaceAll('<','\\u003c'))
  .replace('/* HOME STYLE */',()=>styles)
  .replace('<!-- HOME -->',()=>markup)
  .replace('/* HOMEPAGE */',()=>homepage)
  .replace('<!-- TRAFFIC NOTE -->',/^G-[A-Z0-9]+$/.test(config.measurementId.trim())
    ? `<div id="traffic-note">
      <button type="button" aria-label="Cookie notice" aria-controls="cookie-copy" aria-expanded="true">✧</button>
      <span id="cookie-copy">this site uses cookies to measure traffic ⁺</span>
    </div>` : '')
  .replace('/* TRANSITION */',()=>script))
