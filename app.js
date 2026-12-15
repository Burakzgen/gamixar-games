const $=s=>document.querySelector(s)
const games=[
 ['Piano Zoo Animals','PianoZooCatsDogs',1,'#80dfce','Make your own piano tune with animal sounds.'],
 ['Piano Zoo Dogs','PianoZooDogs',1,'#ffc379','Try new tunes on the piano with a pack of puppies.'],
 ['Piano Zoo Cats','PianoZooCats',1,'#c7afff','Play a song with a chorus of meows.'],
 ['Piano Candy','CandyChocoXyloPiano',1,'#ffafcf','Tap the candy-colored keys to find your tune.'],
 ['Fun Guitar','FunKidsGuitar',2,'#99c9ff','Strum the strings and explore guitar sounds.'],
 ['Aqua Xylophone','AquaXyloTunes',3,'#80e3fa','Play the xylophone under the sea.']
]
let filter=0
const dialog=$('dialog'), content=$('#content')
// Reveal each row as it enters the viewport, including after filtering.
const reveals=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting)continue
  target.classList.add('arrived')
  reveals.unobserve(target)
 }
},{threshold:.09})
function reveal(el){
 if(motion.matches)return
 el.classList.add('waiting')
 reveals.observe(el)
}
const shots=games.map((_,i)=>['shot'+i+(i===4?'.jpg':'.png'),'game'+i+'-2.webp','game'+i+'-3.webp'])
const labels=['All','Piano','Guitar','Xylophone']
// On touch screens show a short, silent preview once per card.
const previews=new IntersectionObserver(entries=>{
 for(const {target:card,isIntersecting} of entries){
  if(!isIntersecting||motion.matches||!matchMedia('(hover: none)').matches)continue
  previews.unobserve(card)
  let step=0
  const id=setInterval(()=>{
   if(!card.isConnected||motion.matches||dialog.open||step===3){
    clearInterval(id)
    delete card.dataset.slide
    return
   }
   card.dataset.slide=[1,2,0][step++]
  },1250)
 }
},{rootMargin:'-10% 0px -10% 0px',threshold:.6})
function render(){
 document.querySelectorAll('.card').forEach(el=>{reveals.unobserve(el);previews.unobserve(el)})
 $('#filters').innerHTML=labels.map((s,i)=>`<button aria-pressed="${filter===i}">${s}</button>`).join('')
 $('#grid').innerHTML=games.map(([name,id,c,bg],i)=>filter&&filter!==c?'':`
 <button class="card ${i>3?'tall':''}" style="--bg:${bg}" data-game="${i}" aria-label="Preview ${name}" aria-haspopup="dialog">
  <span class="cover" aria-hidden="true">
   ${shots[i].map((url,n)=>`<img class="frame f${n}" src="${url}" loading="lazy" alt="">`).join('')}
   <span class="strip">${'<b></b>'.repeat(3)}</span>
  </span>
  <span class="info"><img src="icon${i}.png" alt=""><span>${name}<small>${labels[c]}</small></span><svg><use href="#arrow"/></svg></span>
 </button>`).join('')
 document.querySelectorAll('.card').forEach(el=>{reveal(el);previews.observe(el)})
}
$('#filters').onclick=e=>{
 const i=[...e.currentTarget.children].indexOf(e.target)
 if(i>=0){filter=i;render();$('#filters').children[i].focus({preventScroll:true})}
}
function gallery(i){
 const [name,,category,bg,eng]=games[i]
 const slides=i===4?[shots[i][1],shots[i][0],shots[i][2]]:shots[i]
 let current=0
 content.innerHTML=`<div class="game ${i>3?'portrait':''}" style="--bg:${bg}">
  <div class="gallery">
   <div class="screens">${slides.map((url,n)=>`<img src="${url}" alt="${name} screenshot ${n+1}" ${n?'hidden':''}>`).join('')}</div>
   <div class="controls">
    <button aria-label="Previous screenshot">‹</button>
    <span aria-live="polite">1 / 3</span>
    <button aria-label="Next screenshot">›</button>
   </div>
  </div>
  <div class="details">
   <img class="badge" src="icon${i}.png" alt="">
   <small>${labels[category]} · Android</small>
   <h3 id="title">${name}</h3><p>${eng}</p>
   <a class="btn dark" href="https://play.google.com/store/apps/details?id=com.GamixarGames.${games[i][1]}"><svg><use href="#play"/></svg>Open on Google Play</a>
  </div>
 </div>`
 const frames=[...$('.screens').children]
 function advance(delta){
  current=(current+delta+frames.length)%frames.length
  frames.forEach((frame,n)=>frame.hidden=n!==current)
  $('.controls span').textContent=(current+1)+' / '+frames.length
 }
 $('.controls button:first-child').onclick=()=>advance(-1)
 $('.controls button:last-child').onclick=()=>advance(1)
 let startX
 $('.screens').onpointerdown=e=>{startX=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}
 $('.screens').onpointerup=e=>{
  const dx=e.clientX-startX
  if(Math.abs(dx)>36)advance(Math.sign(-dx))
 }
 dialog.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault()
   advance(e.key==='ArrowRight'?1:-1)
  }
 }
 dialog.showModal()
 $('.controls button:last-child').focus({preventScroll:true})
}
$('#grid').onclick=e=>{
 const card=e.target.closest('.card')
 if(card)gallery(Number(card.dataset.game))
}
let audio,timer
const colors=['#ff648a','#ff985a','#ffd44c','#6fe5aa','#38d8ed','#68a0ff','#a887ff','#ff86ea']
function sparks(parent,x,y,i){
 if(motion.matches)return
 for(let k=0;k<9;k++){
  const particle=document.createElement('span')
  particle.className='spark'
  particle.ariaHidden=true
  particle.textContent=k%3?'✦':'♪'
  particle.style.cssText='left:'+x+'px;top:'+y+'px;color:'+colors[(i+k)%8]
  parent.append(particle)
  const dx=90*Math.cos(k*.76),dy=-40-105*Math.random()
  particle.animate([{transform:'scale(.5)'},{opacity:1,offset:.35},{transform:'translate('+dx+'px,'+dy+'px) rotate('+dx+'deg) scale(1.3)',opacity:0}],{duration:600+Math.random()*380,easing:'ease-out'}).onfinish=()=>particle.remove()
 }
}
// Each played key launches a note in its own lane.
function lift(key,i,intro=false){
 if(motion.matches)return
 const sky=$('#sky')
 const note=document.createElement('span')
 note.className=intro?'rising intro':'rising'
 if(!intro)sky.querySelectorAll('.intro').forEach(el=>el.remove())
 const center=key.offsetLeft+key.offsetWidth/2
 const drift=(i<2?1:i>5?-1:Math.random()>.5?1:-1)*Math.min(34,key.offsetWidth*.52)
 note.style.cssText='left:'+center+'px;--tone:'+colors[i]+';--drift:'+drift+'px;--turn:'+((Math.random()-.5)*34)+'deg'
 note.innerHTML='<svg viewBox="0 0 40 48"><path d="M22 32V5Q22 1 26 3L37 10Q41 14 37 20L27 14V35C27 46 6 50 4 40C2 32 15 27 22 32Z"/></svg><b>✦</b><b>✦</b>'
 if(sky.childElementCount>24)sky.querySelector('.rising').remove()
 if(intro)note.style.animationDelay=(.08+i*.085)+'s'
 sky.append(note)
 note.onanimationend=e=>{if(e.target===note)note.remove()}
 sky.style.setProperty('--tone',colors[i])
 sky.style.setProperty('--pos',center+'px')
}
function note(i){
 const key=$('#board')?.children[i]
 if(key){
  key.classList.add('down')
  window.clearTimeout(key.release)
  key.release=setTimeout(()=>key.classList.remove('down'),210)
  lift(key,i)
  if(!motion.matches)$('#waves').querySelectorAll('b').forEach((bar,n)=>{
   bar.animate([{transform:'scaleY(1)'},{transform:'scaleY('+(1+6*Math.exp(-(((n-i*4)/6)**2))+2*Math.random())+')',offset:.12},{transform:'scaleY(1)'}],{duration:490})
  })
 }
 if(!window.AudioContext)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume()
 const now=audio.currentTime
 for(const h of [1,2,3,4]){
  const osc=audio.createOscillator(),gain=audio.createGain()
  osc.frequency.value=[261.63,293.66,329.63,349.23,392,440,493.88,523.25][i]*h
  gain.gain.setValueAtTime(0,now)
  gain.gain.linearRampToValueAtTime(.15/(h*h),now+.009)
  gain.gain.exponentialRampToValueAtTime(.0001,now+1.8/h)
  osc.connect(gain).connect(audio.destination)
  osc.start();osc.stop(now+1.9)
 }
}
$('#close').onclick=()=>dialog.close()
dialog.onclose=()=>{dialog.onkeydown=null;content.replaceChildren();clearInterval(timer);timer=null}
dialog.onclick=e=>{
 const r=dialog.getBoundingClientRect()
 if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
}
$('#piano').onclick=()=>{
 content.innerHTML=`<h3 id="title">Mini piano</h3><p>Glide across the keys<span class="shortcut"> or type A S D F G H J K</span>.</p>
 <div id="sky" aria-hidden="true"><svg class="staff" preserveAspectRatio="none" viewBox="0 0 600 180">${[0,1,2,3,4].map(n=>'<path transform="translate(0 '+(n*13)+')" d="M-5 56 Q75 12 170 52 T365 51 T605 46"/>').join('')}</svg><div id="waves" aria-hidden="true">${Array.from({length:32},(_,i)=>'<b style="background:'+colors[i>>2]+'"></b>').join('')}</div></div>
 <div id="board">${[...'CDEFGABC'].map((n,i)=>'<button style="--key:'+colors[i]+'">'+n+'</button>').join('')}</div>
 <button class="btn" id="demo">♫ Play melody</button>`
 dialog.showModal()
 const board=$('#board'),keys=[...board.children],held=new Map()
 keys.forEach((el,i)=>lift(el,i,true))
 keys.forEach((el,i)=>el.onclick=e=>{if(e.detail===0)note(i)})
 function strike(e){
  const i=keys.indexOf(document.elementFromPoint(e.clientX,e.clientY))
  if(i>=0&&held.get(e.pointerId)!==i)note(i)
  held.set(e.pointerId,i)
 }
 board.onpointerdown=e=>{
  if(e.button!==0)return
  board.setPointerCapture(e.pointerId)
  strike(e)
 }
 board.onpointermove=e=>{if(held.has(e.pointerId))strike(e)}
 board.onlostpointercapture=e=>held.delete(e.pointerId)
 $('#demo').onclick=()=>{
  function stop(){clearInterval(timer);timer=null;$('#demo').textContent='♫ Play melody'}
  if(timer)return stop()
  $('#demo').textContent='■ Stop melody'
  const seq=[0,2,4,7,6,4,2,1,0,2,5,7,6,4,2,0]
  note(seq.shift())
  timer=setInterval(()=>{if(seq.length)note(seq.shift());else stop()},270)
 }
}
document.onkeydown=e=>{
 const i='asdfghjk'.indexOf(e.key.toLowerCase())
 if($('#board')&&i>=0&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&e.key.length===1)note(i)
}
render()
reveal($('#studio .wrap'))
reveal($('.line'))
// Preview the three game screens as the pointer travels across the card.
function scrub(e){
 const card=e.target.closest('.card')
 if(!card||motion.matches||e.pointerType==='touch')return
 const r=card.getBoundingClientRect()
 const x=Math.min(1,Math.max(0,(e.clientX-r.x)/r.width))
 card.dataset.slide=Math.min(2,Math.floor(x*3))
 card.style.setProperty('--pan',((x-.5)*-5)+'%')
}
$('#grid').onpointermove=scrub
$('#grid').onpointerout=e=>{
 const card=e.target.closest('.card')
 if(card&&!card.contains(e.relatedTarget)){
  delete card.dataset.slide
  card.style.removeProperty('--pan')
 }
}
