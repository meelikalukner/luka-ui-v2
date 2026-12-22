import {readdir} from 'node:fs/promises'
import {extname} from 'node:path'

const folder=new URL('../elements/music/',import.meta.url)
const types=new Map([['.mp3','audio/mpeg'],['.wav','audio/wav'],['.mp4','video/mp4']])
export const files=new Map()
export const library={audio:[],video:[]}
const entries=await readdir(folder,{withFileTypes:true}).catch(error=>{
  if(error.code==='ENOENT')return []
  throw error
})
const first=['idonwanna(mastered).wav','keep it (mastered) v3.wav','sucker short (mastered).wav']
function rank(name){const i=first.indexOf(name);return i<0?first.length:i}
entries.sort((a,b)=>rank(a.name)-rank(b.name)||a.name.localeCompare(b.name,'en',{numeric:true}))
for(const entry of entries){
  const type=types.get(extname(entry.name).toLowerCase())
  if(!entry.isFile()||!type)continue
  const path=encodeURIComponent(entry.name)
  files.set('/media/'+path,[new URL(path,folder),type])
  library[type.split('/')[0]].push(entry.name)
}
