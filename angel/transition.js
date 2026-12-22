const link = document.querySelector('#intro a')
const home = document.querySelector('#home')
const portrait = document.querySelector('#portrait')
const canvas = document.querySelector('#noise')
const ctx = canvas.getContext('2d')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const random = Math.random
function mediaPath(file){
  const folder=siteConfig.mediaBase?siteConfig.mediaBase.replace(/\/$/,'')+'/':location.protocol==='file:'?'../elements/music/':'/media/'
  // Keep the original label on screen, but serve only listening copies from R2.
  const source=siteConfig.mediaBase ? file.replace(/\.wav$/i,'.mp3') : file
  return folder+encodeURIComponent(source)
}

// Draw a handful of torn, vertically smeared text blocks on each glitch frame.
function damage(strength, tint) {
  const {width:w, height:h} = canvas
  ctx.clearRect(0,0,w,h)
  ctx.font = '10px monospace'
  const palette = ['#fcfcf7','#7664ff','#f4eaff','#b6faff','#ffd3e0',tint]
  for(let n=0; n<strength*52; n++){
    const x = Math.floor(random()*w)
    const y = Math.floor(random()*h)
    const width = Math.floor(w*(.035+random()*.23))
    const height = Math.floor(h*(.015+random()*.24))
    ctx.fillStyle = palette[n%palette.length]
    ctx.fillRect(x,y,width,height)
    for(let i=0;i<width;i+=1+Math.floor(random()*3)){
      const length = (random()**3)*h*.17
      ctx.globalAlpha = random()*.83
      ctx.fillRect(x+i,y-length,1+random()*3,height+length*(1+random()))
    }
    ctx.globalAlpha = 1
    if(n%3===0){
      ctx.fillStyle=n%2?'#ffffffa8':'#161428ac'
      for(let j=10;j<height;j+=11){
        const row = '01 0  ANGEL  11  +  001 /  0  1  01 '.repeat(2)
        const start = Math.floor(random()*22)
        ctx.fillText(row.slice(start,start+Math.floor(width/6)),x,y+j)
      }
    }
  }
}

function reveal(){
  home.dispatchEvent(new Event('intro-enter'))
  location.hash = 'home'
  home.focus({preventScroll:true})
}

const intro=document.querySelector('#intro')
const wings=document.querySelector('#halo')
const feathers=wings.querySelectorAll('.feathers')
const bloom=document.querySelector('#bloom')
const soundButton=document.querySelector('#intro-sound')
const hoverAudio=matchMedia('(hover:hover) and (pointer:fine) and (min-width:601px)')
soundButton.hidden=!hoverAudio.matches||!siteConfig.introAudio
hoverAudio.addEventListener('change',()=>{
  soundButton.hidden=!hoverAudio.matches||!siteConfig.introAudio
  if(!hoverAudio.matches)setMuted(true)
})
function dismissSoundCue(){
  intro.classList.remove('sound-cue')
}
if(siteConfig.introAudio && hoverAudio.matches && location.hash!=='#home'){
  intro.classList.add('sound-cue')
  soundButton.addEventListener('animationend',dismissSoundCue,{once:true})
}
let previewSong,sound,mix,shimmer,muted=true,blocked=false,playing=false
let x=0,y=0,near=0,energy=0,phase=0,previous=0,frame,entering=false
const onIntro=()=>location.hash!=='#home'&&!document.hidden
const audible=()=>!muted&&!blocked&&sound?.state==='running'
function soundLabel(){
  soundButton.textContent=muted?'enable sound ♫':'mute sound ♫'
  soundButton.setAttribute('aria-pressed',String(!muted))
}
function unlock(gesture){
  if(!hoverAudio.matches||!window.AudioContext||muted)return
  if(gesture)blocked=false
  if(!sound){
    previewSong=new Audio()
    previewSong.preload='none'
    previewSong.loop=true
    if(siteConfig.mediaBase)previewSong.crossOrigin='anonymous'
    previewSong.src=mediaPath('everytime 2 (mastered).wav')+'#t=20'
    sound=new AudioContext()
    mix=sound.createGain()
    mix.gain.value=0
    sound.createMediaElementSource(previewSong).connect(mix).connect(sound.destination)
    shimmer=sound.createGain()
    shimmer.connect(sound.destination)
    sound.onstatechange=volume
  }
  if(gesture&&sound.state==='suspended')sound.resume().catch(()=>{})
}
// A-flat pentatonic glass bells. The high partials decay before the main note.
const pitches=[830.61,932.33,1046.50,1244.51,1396.91,1661.22,1864.66,2093]
function bell(output,index,start,peak,pan){
  const position=sound.createStereoPanner()
  position.pan.value=pan
  position.connect(output)
  for(const [ratio,level,tail] of [[1,1,1.8],[1.003,.32,2.1],[2.012,.35,.72],[2.72,.16,.28],[4.08,.08,.19]]){
    const tone=sound.createOscillator(),gain=sound.createGain()
    tone.frequency.value=pitches[index]*ratio
    gain.gain.setValueAtTime(0,start)
    gain.gain.linearRampToValueAtTime(peak*level,start+.006)
    gain.gain.exponentialRampToValueAtTime(peak*level*.17,start+tail*.36)
    gain.gain.exponentialRampToValueAtTime(.00001,start+tail)
    tone.connect(gain).connect(position)
    tone.start(start)
    tone.stop(start+tail)
  }
}
let aura
function hoverSound(active){
  if(active===Boolean(aura))return
  if(!active){
    clearTimeout(aura.timer)
    aura.bus.gain.setTargetAtTime(0,sound.currentTime,.065)
    aura=null
    return
  }
  const bus=sound.createGain()
  bus.connect(shimmer)
  aura={bus}
  // Overlap small runs with irregular spacing, even when the pointer is still.
  let previousRoot=-1
  function glisten(){
    const t=sound.currentTime
    let root=Math.floor(random()*4)
    if(root===previousRoot)root=(root+1)%4
    previousRoot=root
    const pan=random()*.7-.35
    bell(bus,root,t,.088,pan)
    bell(bus,root+2,t+.115+random()*.08,.052,-pan)
    bell(bus,root+4,t+.31+random()*.12,.031,pan*.6)
    aura.timer=setTimeout(glisten,690+random()*390)
  }
  glisten()
}
function sparkle(){
  if(!audible())return
  const now=sound.currentTime
  for(const [i,index] of [0,2,3,5,7].entries()){
    bell(shimmer,index,now+i*.09,.065*(.84**i),(i-2)*.15)
  }
}
let silence
function volume(){
  if(!mix)return
  clearTimeout(silence)
  const amount=audible()&&onIntro()&&!entering?near:0
  hoverSound(amount===1)
  mix.gain.setTargetAtTime(amount*.38,sound.currentTime,entering ? .13 : .085)
  if(amount>0&&!playing&&previewSong.paused){
    playing=true
    previewSong.play().catch(error=>{
      if(error.name!=='AbortError'){blocked=true;hoverSound(false)}
    }).finally(()=>{playing=false})
  }
  if(!amount)silence=setTimeout(()=>previewSong.pause(),entering?690:450)
}
soundButton.onclick=()=>setMuted(!muted)
function setMuted(value){
  dismissSoundCue()
  muted=value
  if(!muted)unlock(true)
  soundLabel()
  volume()
  if(!sound)return
  shimmer.gain.setTargetAtTime(muted?0:1,sound.currentTime,.025)
}
function pose(lift,size){
  wings.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+size+')'
  for(const wing of feathers)wing.style.transform='rotate('+lift+'deg) scaleY('+(1-lift*.008)+')'
}
function fly(now){
  if(entering||wings.hidden||!onIntro())return
  const dt=Math.min(.05,(now-previous)/1000)
  previous=now
  energy+=(near-energy)*(1-Math.exp(-dt*5))
  const step=dt*(.58+energy*.18)*Math.PI*2
  phase=(phase+step)%(Math.PI*2)
  pose(-Math.cos(phase)*(5+energy*2),.9+energy*.06)
  frame=requestAnimationFrame(fly)
}
function point(px,py){
  if(entering||!onIntro())return
  x=px;y=py
  const box=link.querySelector('.words').getBoundingClientRect()
  const dx=Math.max(box.left-x,0,x-box.right)
  const dy=Math.max(box.top-y,0,y-box.bottom)
  const radius=Math.min(230,innerHeight*.24,innerWidth*.30)
  const amount=Math.max(0,1-Math.hypot(dx,dy)/radius)
  near=amount*amount*(3-2*amount)
  link.style.setProperty('--light',near.toFixed(3))
  if(!sound)unlock(false)
  volume()
  const start=wings.hidden
  wings.hidden=false
  intro.classList.add('tracking')
  if(start||reduced.matches)pose(0,1)
  if(start&&!reduced.matches){
    previous=performance.now()
    frame=requestAnimationFrame(fly)
  }
}
function leave(){
  if(entering)return
  cancelAnimationFrame(frame)
  near=energy=0
  link.style.setProperty('--light','0')
  wings.hidden=true
  intro.classList.remove('tracking')
  volume()
}
intro.addEventListener('pointermove',e=>{
  if(e.target===soundButton){leave();return}
  point(e.clientX,e.clientY)
})
intro.addEventListener('pointerdown',e=>{
  if(e.target===soundButton||e.button!==0||entering)return
  unlock(true)
  point(e.clientX,e.clientY)
})
intro.addEventListener('pointerup',e=>{
  if(e.pointerType==='touch'&&e.target!==soundButton&&!entering){
    unlock(true)
    leave()
  }
})
intro.addEventListener('pointerleave',leave)
intro.addEventListener('pointercancel',leave)
link.addEventListener('focus',()=>{if(link.matches(':focus-visible'))point(innerWidth/2,innerHeight/2)})
link.addEventListener('blur',leave)
window.addEventListener('keydown',e=>{
  if(!onIntro()||entering||e.target===soundButton||e.key==='Escape')return
  unlock(true)
  volume()
})
window.addEventListener('blur',leave)
reduced.addEventListener('change',leave)

function finish(){
  cancelAnimationFrame(frame)
  entering=false
  canvas.hidden=bloom.hidden=true
  link.classList.remove('opening')
  leave()
  previewSong?.pause()
}
function ascend(event){
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
  event.preventDefault()
  if(entering)return
  unlock(true)
  point(event.detail?event.clientX:innerWidth/2,event.detail?event.clientY:innerHeight/2)
  dismissSoundCue()
  entering=true
  cancelAnimationFrame(frame)
  volume()
  sparkle()
  if(reduced.matches||!ctx){reveal();finish();return}
  link.classList.add('opening')
  const scale=Math.min(1,1100/innerWidth)
  canvas.width=Math.round(innerWidth*scale)
  canvas.height=Math.round(innerHeight*scale)
  bloom.style.setProperty('--x',x+'px')
  bloom.style.setProperty('--y',y+'px')
  const start=performance.now()
  let opened=false,step=-1
  function draw(now){
    const t=now-start
    if(!opened&&(t>=610||reduced.matches)){opened=true;reveal()}
    if(t>=1320||reduced.matches){finish();return}
    const spread=Math.min(1,t/600)
    pose(-28*spread,1.15+spread**3*12)
    bloom.style.setProperty('--r',Math.round(spread**3*155)+'vmax')
    bloom.style.opacity=String(Math.min(1,t/430,(1320-t)/590))
    canvas.hidden=bloom.hidden=false
    const next=Math.floor(t/60)
    if(step!==next){
      step=next
      const strength=[0,.015,.04,.03,.01,0,0,.03,.08,.04,0,0,.04,.18,.26,.17,.1,.05,.035,.01,0,0][step]
      damage(strength,'#fff6b8')
    }
    frame=requestAnimationFrame(draw)
  }
  frame=requestAnimationFrame(draw)
}
link.addEventListener('click',ascend)
window.addEventListener('hashchange',()=>{if(!entering||location.hash!=='#home')finish()})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(entering&&location.hash!=='#home')reveal();finish()}
})
