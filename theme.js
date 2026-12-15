const motion=matchMedia('(prefers-reduced-motion: reduce)')
const root=document.documentElement
const scheme=matchMedia('(prefers-color-scheme: dark)')
function syncTheme(){
 let theme
 try{theme=localStorage.getItem('theme')}catch{}
 root.dataset.theme=theme||(scheme.matches?'dark':'light')
 document.querySelector('#theme')?.setAttribute('aria-pressed',root.dataset.theme==='dark')
}
syncTheme()
scheme.onchange=syncTheme
window.addEventListener('pageshow',syncTheme)
document.addEventListener('DOMContentLoaded',()=>{
 syncTheme()
 document.querySelector('#theme').onclick=e=>{
  const dark=root.dataset.theme!=='dark'
  const change=()=>{
   root.dataset.theme=dark?'dark':'light'
   e.target.closest('button').setAttribute('aria-pressed',dark)
   try{localStorage.setItem('theme',root.dataset.theme)}catch{}
  }
  if(!document.startViewTransition||motion.matches)return change()
  const r=e.currentTarget.getBoundingClientRect()
  const origin=(r.x+r.width/2)+'px '+(r.y+r.height/2)+'px'
  document.startViewTransition(change).ready.then(()=>{
   root.animate({clipPath:['circle(0 at '+origin+')','circle(150vmax at '+origin+')']},
    {duration:680,easing:'ease-in-out',pseudoElement:'::view-transition-new(root)'})
  }).catch(()=>{})
 }
})
