const find=s=>document.querySelector(s)
const photos=[...portrait.querySelectorAll('img')]
let shot=0

// Share one static grain layer across the intro and all four slides.
function addGrain(){
  const tile=document.createElement('canvas')
  tile.width=tile.height=256
  const ctx=tile.getContext('2d')
  const film=ctx.createImageData(tile.width,tile.height)
  for(let i=0;i<film.data.length;i+=4){
    const value=Math.random()*255
    film.data[i]=film.data[i+1]=film.data[i+2]=value
    film.data[i+3]=255
  }
  ctx.putImageData(film,0,0)
  const layer=document.createElement('div')
  layer.className='film'
  layer.setAttribute('aria-hidden','true')
  document.body.style.setProperty('--grain','url('+tile.toDataURL()+')')
  document.body.append(layer)
}
addGrain()
// Render one print per photo. Preserve detail in the lighter exposures.
function printPortrait(photo){
  if(photo.nextElementSibling?.tagName==='CANVAS'||!photo.naturalWidth)return
  const canvas=document.createElement('canvas')
  canvas.width=photo.naturalWidth
  canvas.height=photo.naturalHeight
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(photo,0,0)
  const frame=ctx.getImageData(0,0,canvas.width,canvas.height)
  const pixels=frame.data
  const [black,white,threshold,spread,noise]={
    2:[53,225,114,96,53],3:[13,236,48,180,25],
    11:[12,235,48,180,25],12:[21,239,64,158,35]
  }[photo.parentElement.dataset.id]
  for(let n=0;n<pixels.length;n+=4){
    const luma=pixels[n]*.35+pixels[n+1]*.5+pixels[n+2]*.15
    const exposure=Math.min(1,Math.max(0,(luma+(Math.random()-.5)*noise-threshold)/spread))
    pixels[n]=pixels[n+1]=pixels[n+2]=black+(white-black)*exposure+(Math.random()-.5)*14
  }
  ctx.putImageData(frame,0,0)
  feather(ctx,find('#cut'+photo.parentElement.dataset.id+' path'))
  photo.after(canvas)
}
// Soften just the alpha channel once. The original clip remains the click target.
function feather(ctx,outline){
  const {width,height}=ctx.canvas
  const blur=height*.0028
  const pad=Math.ceil(blur*4)
  const mask=document.createElement('canvas')
  mask.width=width+2*pad
  mask.height=height+2*pad
  const m=mask.getContext('2d')
  const transform=new DOMMatrix().translate(pad,pad).scale(width,height)
    .multiply(outline.transform.baseVal.getItem(0).matrix)
  const path=new Path2D()
  path.addPath(new Path2D(outline.getAttribute('d')),transform)
  m.fill(path,'evenodd')
  // Continue the mask across the frame boundaries to avoid a coloured seam.
  for(const x of [pad,pad+width-1]){
    m.drawImage(mask,x,pad,1,height,x===pad?0:pad+width,pad,pad,height)
  }
  for(const y of [pad,pad+height-1]){
    m.drawImage(mask,0,y,mask.width,1,0,y===pad?0:pad+height,mask.width,pad)
  }
  ctx.save()
  ctx.globalCompositeOperation='destination-in'
  ctx.filter='blur('+blur+'px)'
  ctx.drawImage(mask,-pad,-pad)
  ctx.restore()
}
const stickerArt=STICKER_LIBRARY
const collage=find('#collage')
find('#merch-tag img').src=stickerArt[14]
// Each row is a starting composition: artwork, centre (%), size (vmin), tilt.
const placements=[
  [[13,18,57,14,-16],[23,57,30,18,12],[20,65,84,21,6],[24,8,19,15,-18],[50,68,48,14,15],[39,6,85,13,-12]],
  [[21,7,40,13,-16],[27,72,13,14,10],[22,20,28,12,12],[12,9,16,18,-7],[43,70,35,12,10],[30,95,24,10,-10]],
  [[24,48,48,16,14],[10,56,22,26,-8],[29,7,82,20,-11],[15,66,47,18,25],[42,13,16,16,-14],[35,64,80,15,-18]],
  [[19,47,21,17,-12],[26,63,18,22,5],[18,72,46,13,18],[28,95,38,15,-18],[47,94,12,14,12],[40,64,35,12,9]]
]
const stickerNames=['cloud','roses','bust','kiss','kitten','blossoms','shoes','denim','bouquet','angel','cassette','rose','hearts','stars','bow','flowers','cloud','dolphin','stem','rabbit',
  'denim star','mouth','pin','lily','cat with glasses','headphones','tree','synth','motorcycle','CD','paper hearts','tulip','shooting stars','fangs','guitar','hand','pills','camera','cupcake','perfume','butterfly','coffee','egg','horse']
function stamp(button,id){
  button.dataset.art=id
  button.firstChild.src=stickerArt[id]
  button.setAttribute('aria-label','Swap '+stickerNames[id-10]+' sticker')
}
function swap(button){
  const pool=Object.keys(stickerArt).filter(id=>id!=='14'&&!collage.querySelector('[data-art="'+id+'"]'))
  stamp(button,pool[Math.floor(Math.random()*pool.length)])
  if(!reduced.matches)button.animate([
    {transform:'scale(.52) rotate(-23deg)',filter:'invert(1)'},
    {transform:'scale(1.17) rotate(7deg)',offset:.6},
    {transform:'none'}
  ],{duration:380,easing:'ease-out'})
}
function movable(button){
  let drag,moved=false
  button.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return
    moved=false
    drag={x:e.clientX,y:e.clientY,left:button.offsetLeft,top:button.offsetTop}
    button.setPointerCapture(e.pointerId)
  }
  button.onpointermove=e=>{
    if(!drag||!button.hasPointerCapture(e.pointerId))return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!moved&&Math.hypot(dx,dy)<6)return
    moved=true
    button.classList.add('lifted')
    const limit=(v,total)=>Math.max(5,Math.min(95,100*v/total))+'%'
    button.style.left=limit(drag.left+dx,collage.clientWidth)
    button.style.top=limit(drag.top+dy,collage.clientHeight)
  }
  button.onlostpointercapture=()=>{
    drag=null
    button.classList.remove('lifted')
  }
  button.onclick=e=>{if(!moved||e.detail===0)swap(button)}
}
function arrange(){
  collage.replaceChildren()
  placements[shot].forEach(([id,x,y,size,angle],i)=>{
    const button=document.createElement('button')
    button.className='sticker'
    button.title='Drag to move · click to swap'
    button.style.cssText='--x:'+x+'%;--y:'+y+'%;--size:'+size+'vmin;--tilt:'+angle+'deg;--delay:'+i*65+'ms'
    const img=new Image()
    img.alt=''
    img.draggable=false
    button.append(img)
    stamp(button,id)
    movable(button)
    collage.append(button)
  })
}
function showTheme(index){
  shot=index
  const layer=photos[shot].parentElement
  home.dataset.shot=layer.dataset.id
  home.dataset.theme=shot
  document.querySelector('#traffic-note')?.style.setProperty('--note-color',getComputedStyle(home).getPropertyValue('--green'))
  arrange()
  portrait.setAttribute('aria-label','Theme '+(shot+1)+' of '+photos.length+'. Next theme')
}
function cycle(delta){
  showTheme((shot+delta+photos.length)%photos.length)
}
showTheme(0)
home.addEventListener('intro-enter',()=>showTheme(Math.floor(Math.random()*photos.length)))
// Prepare prints before they fade in so switching never waits for a pixel loop.
photos.forEach(img=>img.decode().then(()=>printPortrait(img)))
portrait.onclick=find('#forward').onclick=()=>cycle(1)
find('#back').onclick=()=>cycle(-1)
window.addEventListener('keydown',e=>{
  if(location.hash!=='#home'||document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft')cycle(e.key==='ArrowRight'?1:-1)
})
const audio=find('audio'),movie=find('video')
const {audio:names,video:clips,titles}=MEDIA_LIBRARY

if(siteConfig.mediaBase)audio.crossOrigin='anonymous'
if(location.protocol==='file:')find('#links img').src='../public/megahurtz.webp'
function title(file){
  return file.replace(/\.(wav|mp3|mp4)$/i,'')
    .replace(/\s*\(mastered[^)]*\)( v?\d+)?$/i,'')
    .replace(/ - vocals fixed in the end| 24bit| mv$| - low$| (actually )?final( \d+)?/gi,'')
}
const number=n=>String(n).padStart(2,'0')
const list=find('.tracks')
const music=find('#music')
let current=0,channel=0
function resetEmbeds(){
  music.querySelector('iframe')?.remove()
  find('#playlist').setAttribute('aria-expanded','false')
  list.hidden=false
}
function start(){
  resetEmbeds()
  movie.pause()
  find('#message').textContent=''
  connectAudio()
  audio.play().catch(error=>{
    if(error.name!=='AbortError'){
      find('#message').textContent='Unable to play this track.'
      find('.now strong').textContent='Unable to play '+names[current]
    }
  })
}
function showCurrent(){
  const item=list.children[current]
  if(item && music.open && !list.hidden){
    const y=item.offsetTop
    if(y<list.scrollTop||y+item.offsetHeight>list.scrollTop+list.clientHeight)
      list.scrollTop=y-list.clientHeight/2
  }
}
function choose(n,autoplay=true){
  current=(n+names.length)%names.length
  const file=names[current]
  audio.src=mediaPath(file)
  find('#filename').textContent=file
  find('.now strong').textContent=title(file)
  find('#position').textContent=number(current+1)+' / '+number(names.length)
  Array.from(list.children).forEach((el,i)=>el.setAttribute('aria-current',String(i===current)))
  if(autoplay)start()
  showCurrent()
}
function toggle(){audio.paused?start():audio.pause()}
function stop(){audio.pause();audio.currentTime=0}
find('#filename').onclick=find('#toggle').onclick=find('#playTrack').onclick=toggle
find('#previous').onclick=find('#prevTrack').onclick=()=>choose(current-1)
find('#next').onclick=find('#nextTrack').onclick=audio.onended=()=>choose(current+1)
find('#stop').onclick=stop
audio.onplay=audio.onpause=()=>{
  const playing=!audio.paused
  find('#toggle').textContent=playing?'Ⅱ':'▶'
  find('#playTrack path').setAttribute('d',playing?'M5 4h5v16H5zm9 0h5v16h-5z':'M6 3v18l15-9z')
  for(const id of ['#toggle','#playTrack'])find(id).setAttribute('aria-label',playing?'Pause':'Play')
  find('#filename').title=playing?'Pause':'Play'
}
names.forEach((file,n)=>{
  const button=document.createElement('button')
  button.title=file
  button.textContent=titles[file] || title(file)
  button.onclick=()=>current===n?toggle():choose(n)
  list.append(button)
})
if(names.length)choose(0,false)
else{
  find('header').style.display='none'
  find('.now strong').textContent='listen on Spotify'
  for(const row of music.querySelectorAll('.transport,.timeline,.tracks'))row.style.display='none'
}
const seek=find('#seek')
seek.oninput=()=>{if(audio.duration)audio.currentTime=audio.duration*seek.value/100}
find('#volume').oninput=e=>audio.volume=Number(e.target.value)
function clock(seconds){
  return Number.isFinite(seconds)?Math.floor(seconds/60)+':'+number(Math.floor(seconds%60)):'–:––'
}
audio.ontimeupdate=audio.ondurationchange=audio.onemptied=()=>{
  find('#music time').textContent=clock(audio.currentTime)
  find('#duration').textContent=clock(audio.duration)
  seek.value=audio.duration?audio.currentTime/audio.duration*100:0
}
const meter=find('.now canvas').getContext('2d')
let analyser,bins,beatFrame
function connectAudio(){
  if(!analyser && window.AudioContext && location.protocol!=='file:'){
    const context=new AudioContext()
    analyser=context.createAnalyser()
    analyser.fftSize=2048
    analyser.smoothingTimeConstant=.25
    analyser.maxDecibels=0
    bins=new Uint8Array(analyser.frequencyBinCount)
    context.createMediaElementSource(audio).connect(analyser).connect(context.destination)
  }
  analyser?.context.resume()
}

// Animate the printed artwork and lettering, leaving the click targets still.
const labels=home.querySelectorAll('nav > button span,nav > a span')
const bounces=new Set()
function bounce(node,height,tilt,delay){
  const motion=node.animate([
    {transform:'none',easing:'ease-out'},
    {transform:'translateY(-'+height+'px) rotate('+tilt+'deg) scale(1.05)',offset:.28,easing:'ease-in'},
    {transform:'translateY(1px) scale(1.01,.97)',offset:.78},
    {transform:'none'}
  ],{duration:245,delay})
  bounces.add(motion)
  motion.onfinish=motion.oncancel=()=>bounces.delete(motion)
}
function hitBeat(strength){
  const lift=Math.min(18,innerHeight*.022)*strength
  home.querySelectorAll('.sticker:not(.lifted) img,#merch-tag img').forEach((img,i)=>{
    bounce(img,lift*(i%2?.8:1),(i%2?-4:4)*strength,i%2*22)
  })
  labels.forEach((label,i)=>bounce(label,lift*.34,0,i*9))
}
function stopBeat(){
  cancelAnimationFrame(beatFrame)
  for(const motion of bounces)motion.cancel()
  bounces.clear()
  meter.clearRect(0,0,96,24)
}
function followMusic(){
  stopBeat()
  if(!analyser||audio.paused||document.hidden||reduced.matches)return
  const hz=analyser.context.sampleRate/analyser.fftSize
  const low=Math.max(1,Math.round(35/hz)),high=Math.ceil(170/hz)
  let average=0,previous=0,lastHit=-Infinity,lastSample=-Infinity
  function sample(now){
    beatFrame=requestAnimationFrame(sample)
    if(now-lastSample<25)return
    lastSample=now
    analyser.getByteFrequencyData(bins)
    // Compare each bass attack with the recent level to ignore sustained notes.
    let bass=0
    for(let i=low;i<=high;i++)bass+=10**((bins[i]-255)/51)
    bass=Math.sqrt(bass/(high-low+1))
    if(now-lastHit>235 && bass>.016 && bass>average*1.22 && bass>previous*1.13){
      hitBeat(Math.min(1,.48+2.6*(bass-average)))
      lastHit=now
    }
    previous=bass
    average+=(bass-average)*.105
    if(!music.open)return
    meter.clearRect(0,0,96,24)
    meter.fillStyle=getComputedStyle(meter.canvas).color
    for(let i=0;i<24;i++){
      const height=Math.max(1,(bins[Math.round(2**(1+i/3))]-60)/8)
      meter.fillRect(i*4,12-height/2,2,height)
    }
  }
  beatFrame=requestAnimationFrame(sample)
}
audio.onplaying=followMusic
for(const event of ['pause','waiting','emptied','ended'])audio.addEventListener(event,stopBeat)
document.addEventListener('visibilitychange',followMusic)
reduced.addEventListener('change',followMusic)
find('#playlist').onclick=()=>{
  if(music.querySelector('iframe')){resetEmbeds();showCurrent();return}
  audio.pause()
  const frame=document.createElement('iframe')
  frame.title='Spotify playlist'
  frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture'
  frame.src='https://open.spotify.com/embed/playlist/0zLzL0j1iLcujonECJc4MM?theme=0'
  list.hidden=true
  list.after(frame)
  find('#playlist').setAttribute('aria-expanded','true')
}
function tune(delta){
  if(!clips.length){
    movie.hidden=true
    find('.channels').style.display='none'
    find('#channel').textContent='watch on YouTube'
    return
  }
  audio.pause()
  channel=(channel+delta+clips.length)%clips.length
  find('#channel').textContent=number(channel+1)+' / '+number(clips.length)
  find('#videos output').textContent=title(clips[channel])
  movie.src=mediaPath(clips[channel])
  movie.play().catch(()=>{})
  if(!reduced.matches)movie.animate([{opacity:.25},{opacity:1}],{duration:350})
}
find('#up').onclick=movie.onended=()=>tune(1)
find('#down').onclick=()=>tune(-1)
movie.onplay=()=>audio.pause()
const vocalFiles=find('#vocal-files')
const presets=VOCAL_PRESETS
const presetNotes={
  'vocals-with-PitchHiker.fst':'uses only native FL Studio plugins, including PitchHiker for pitch correction.',
  'vocals-with-Autotune.fst':'requires AutoTune for pitch correction. FL Studio doesn’t include this third-party plugin.'
}
for(const name of presets){
  const item=document.createElement('li')
  const link=document.createElement('a')
  const folder=location.protocol==='file:'?'../elements/presets/vocals/':'./presets/vocals/'
  link.href=folder+encodeURIComponent(name)
  link.download=name
  link.textContent=name
  item.append(link)
  if(presetNotes[name]){
    const note=document.createElement('p')
    note.id='preset-note-'+vocalFiles.childElementCount
    note.textContent=presetNotes[name]
    link.setAttribute('aria-describedby',note.id)
    item.append(note)
  }
  vocalFiles.append(item)
}
if(!presets.length){
  const empty=document.createElement('li')
  empty.textContent='vocal presets coming soon ♡'
  vocalFiles.append(empty)
}
// Only contact Stripe when the visitor opens the presets panel.
function loadDonation(){
  if(document.querySelector('#stripe-script'))return
  const status=find('#stripe-status')
  const script=document.createElement('script')
  script.id='stripe-script'
  script.src='https://js.stripe.com/v3/buy-button.js'
  script.async=true
  status.textContent='loading Stripe…'
  script.onload=()=>{status.hidden=true}
  script.onerror=()=>{
    script.remove()
    status.textContent='Couldn’t load Stripe. '
    const retry=document.createElement('button')
    retry.type='button'
    retry.textContent='try again'
    retry.onclick=loadDonation
    status.append(retry)
  }
  document.head.append(script)
}
for(const button of document.querySelectorAll('[data-panel]')){
  const panel=find('#'+button.dataset.panel)
  button.setAttribute('aria-haspopup','dialog')
  button.setAttribute('aria-controls',panel.id)
  button.onclick=()=>{
    panel.showModal()
    if(panel.id==='presets')loadDonation()
    if(panel.id==='guestbook'&&siteConfig.guestbook)loadPage(0)
    if(panel.id==='videos')tune(0)
    if(panel.id==='music')showCurrent()
  }
  const close=document.createElement('button')
  close.className='close'
  close.textContent='×'
  close.setAttribute('aria-label','Close')
  close.onclick=()=>panel.close()
  panel.prepend(close)
  panel.setAttribute('aria-label',panel.id)
  panel.onclose=()=>{
    movie.pause()
    resetEmbeds()
  }
  panel.onclick=e=>{
    if(e.target!==panel)return
    const box=panel.getBoundingClientRect()
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)panel.close()
  }
}
window.addEventListener('hashchange',()=>{
  if(location.hash!=='#home'){
    find('dialog[open]')?.close()
    stop()
  }
})
const notes=[]
const guestbook=find('#guestbook'),form=guestbook.querySelector('form')
const statusText=find('#storage'),pages=find('#pages')
const api=siteConfig.apiBase?.replace(/\/$/,'')
let page=0,request=0,saving=false
function showNotes(entries){
  const container=find('#notes')
  container.replaceChildren(...entries.map(note=>{
    const p=document.createElement('p')
    p.textContent=note.name+' ✧ '+note.message
    return p
  }))
  container.scrollTop=0
}
async function loadPage(index){
  const id=++request
  statusText.textContent='loading guestbook…'
  try{
    const response=await fetch(api+'/guestbook?page='+index+'&limit=5',{signal:AbortSignal.timeout(12000)})
    if(!response.ok)throw Error()
    const result=await response.json()
    if(id!==request)return
    showNotes(result.content)
    page=index
    pages.hidden=result.totalPages<=1
    find('#newer').disabled=page===0
    find('#older').disabled=page+1>=result.totalPages
    statusText.textContent=result.totalElements+' entries · public guestbook'
  }catch{
    if(id===request)statusText.textContent='Couldn’t load the guestbook. Reopen to retry.'
  }
}
find('#newer').onclick=()=>loadPage(page-1)
find('#older').onclick=()=>loadPage(page+1)
if(!siteConfig.guestbook){
  statusText.textContent='Prototype • entries stay in this browser.'
  try{notes.push(...JSON.parse(localStorage.getItem('bling-notes')||'[]'))}catch{}
  showNotes(notes)
}
form.onsubmit=async e=>{
  e.preventDefault()
  const note=Object.fromEntries(new FormData(form))
  if(saving||!note.name.trim()||!note.message.trim())return
  if(!siteConfig.guestbook){
    notes.unshift(note)
    try{localStorage.setItem('bling-notes',JSON.stringify(notes))}catch{
      statusText.textContent='Storage unavailable. Entries stay until reload.'
    }
    form.reset()
    showNotes(notes)
    return
  }
  saving=true
  ++request
  statusText.textContent='sending…'
  for(const field of form.elements)field.disabled=true
  try{
    const response=await fetch(api+'/guestbook',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...note,submittedAt:new Date().toISOString()}),
      signal:AbortSignal.timeout(15000)
    })
    if(!response.ok)throw Error()
    form.reset()
    await loadPage(0)
  }catch{
    statusText.textContent='Couldn’t confirm your entry. Check before resending.'
  }finally{
    saving=false
    for(const field of form.elements)field.disabled=false
  }
}
// Local transmissions. Pick from a shuffled bag so each line gets a turn.
let messages=TOAST_MESSAGES
const toast=find('#transmission')
const typed=toast.querySelector('.typed')
const announcement=find('.announcement')
let pending=[],lastLine,toastTimer
function nextLine(){
  if(!pending.length)pending=messages.slice()
  let index=Math.floor(Math.random()*pending.length)
  if(pending[index]===lastLine)index=(index+1)%pending.length
  lastLine=pending.splice(index,1)[0]
  return lastLine
}
function scheduleToast(){
  clearTimeout(toastTimer)
  toastTimer=null
  toast.hidden=true
  announcement.textContent=''
  if(location.hash!=='#home'||document.hidden||find('dialog[open]'))return
  if(!messages.length)return
  const delay=lastLine?22000+Math.random()*23000:5000+Math.random()*4000
  toastTimer=setTimeout(()=>transmit(nextLine()),delay)
}
function transmit(line){
  toast.querySelector('time').textContent=new Date().toTimeString().slice(0,8)
  toast.hidden=false
  announcement.textContent=line
  let count=reduced.matches?line.length:0
  function type(){
    count+=Math.random()<.2?2:1
    typed.textContent=line.slice(0,count)
    toast.classList.toggle('typing',count<line.length)
    toastTimer=count<line.length?setTimeout(type,60):setTimeout(scheduleToast,7000)
  }
  type()
}
toast.querySelector('button').onclick=scheduleToast
document.addEventListener('visibilitychange',scheduleToast)
window.addEventListener('hashchange',scheduleToast)
for(const dialog of document.querySelectorAll('dialog')){
  new MutationObserver(scheduleToast).observe(dialog,{attributes:true,attributeFilter:['open']})
}

// One shared Railway connection. The API counts a visit whenever a stream opens.
let stream
function syncStream(){
  if(!siteConfig.railwayToasts||!window.EventSource)return
  if(location.hash!=='#home'){
    closeStream()
    return
  }
  if(stream)return
  stream=new EventSource(api+'/stream/angel')
  stream.addEventListener('angelPresets',event=>{
    let lines
    try{lines=JSON.parse(event.data)}catch{return}
    if(!Array.isArray(lines))return
    messages=lines.filter(line=>typeof line==='string' && line.trim()).map(line=>line.trim())
    pending=[]
    scheduleToast()
  })
  stream.addEventListener('guestbookEntry',()=>{
    if(siteConfig.guestbook&&guestbook.open&&page===0&&!saving)loadPage(0)
  })
}
function closeStream(){
  stream?.close()
  stream=null
}
window.addEventListener('pagehide',closeStream)
window.addEventListener('pageshow',syncStream)
window.addEventListener('hashchange',syncStream)
syncStream()
scheduleToast()

const noteButton=document.querySelector('#traffic-note button')
if(noteButton){
  let timer
  function reveal(open,temporary=false){
    clearTimeout(timer)
    noteButton.setAttribute('aria-expanded',String(open))
    if(temporary)timer=setTimeout(()=>reveal(false),10000)
  }
  reveal(true,true)
  noteButton.addEventListener('pointerenter',e=>{
    if(e.pointerType==='mouse')reveal(true)
  })
  noteButton.addEventListener('pointerleave',e=>{
    if(e.pointerType==='mouse'&&!noteButton.matches(':focus-visible'))reveal(false)
  })
  noteButton.onfocus=()=>{if(noteButton.matches(':focus-visible'))reveal(true)}
  noteButton.onblur=()=>reveal(false)
  noteButton.onclick=()=> {
    const open=noteButton.getAttribute('aria-expanded')==='false'
    reveal(open,open)
  }
  noteButton.onkeydown=e=>{if(e.key==='Escape')reveal(false)}
}
