(()=>{
 const key='starlight37'
 if(location.hash||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 try{if(sessionStorage.getItem(key)&&performance.getEntriesByType('navigation')[0]?.type!=='reload')return}catch{}
 const base=document.currentScript.src
 const layer=document.createElement('div')
 layer.setAttribute('aria-hidden','true')
 layer.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2147483647;background:#050505;overflow:hidden'
 const root=layer.attachShadow({mode:'closed'})
 root.innerHTML=`<style>
 main{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:min(16px,2vh);color:#fff}
 picture{display:grid;isolation:isolate;
 filter:drop-shadow(-1px 0 1px rgb(255 64 72 / 39%)) drop-shadow(1px 0 1px rgb(46 178 255 / 42%)) drop-shadow(0 0 6px rgb(255 255 255 / 22.8%)) drop-shadow(0 0 18px rgb(210 220 255 / 14.4%))}
 picture img{grid-area:1/1}picture .orbit{grid-area:1/1;width:min(36vw,26svh,200px);height:auto;mix-blend-mode:screen;animation:finish 400ms 760ms ease-in-out both}
 .orbit .sweep{stroke-dasharray:1;animation:draw 640ms 880ms cubic-bezier(.32,0,.2,1) both}
 @keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}} @keyframes finish{from{opacity:0}to{opacity:1}} img{width:min(36vw,26svh,200px);height:auto;animation:mark 600ms ease-out both,finish 440ms 940ms ease-in-out reverse forwards}
 svg{width:min(64vw,54svh,360px);height:auto;display:block;overflow:visible}
 main>svg path{animation:trail 720ms ease-in-out both}
 footer{width:min(48vw,216px);margin-top:16px;height:3px;background:#282828;overflow:hidden}
 i{display:block;width:100%;height:100%;background:#fafafa;transform-origin:left;transform:scaleX(0);transition:transform 240ms ease-out}
 @keyframes mark{from{opacity:0;transform:scale(.8);filter:blur(8px)}}
 @keyframes trail{
  0%{opacity:0;filter:blur(10px)}
  25%,46%{opacity:1;filter:blur(0)}
  68%{opacity:.42;filter:blur(5px)}
  100%{opacity:1;filter:blur(0)}
 }
 </style><main><picture><img alt="" width="512" height="512"><svg class="orbit" viewBox="0 0 256 256" aria-hidden="true">
 <mask id="revealMoon" maskUnits="userSpaceOnUse" x="0" y="0" width="256" height="256">
 <path fill="white" d="M116 0H142V64L256 72V137L180 145L180 180L140 185L132 194L130 224H126L124 193L116 186L74 181L57 162L49 143L44 131L38 128L45 125L53 110L74 89L80 68L116 65Z"/>
 <path class="sweep" d="M73 84C16 115 30 200 126 204C175 206 213 180 221 146" fill="none" stroke="white" stroke-width="32" pathLength="1"/>
 </mask><image width="256" height="256" mask="url(#revealMoon)"/></svg></picture><footer><i></i></footer></main>`
 document.body.append(layer)
 const mark=root.querySelector('img'),bar=root.querySelector('i')
 mark.src=new URL('starlight-motion.webp',base).href
 root.querySelector('image').setAttribute('href',new URL('starlight-mark.png',base).href)
 const start=performance.now()
 let closed=false,progress=0
 function advance(n){progress=Math.max(progress,n);bar.style.transform='scaleX('+progress+')'}
 function close(){
  if(closed)return
  closed=true
  advance(1)
  layer.animate([{opacity:1},{opacity:0}],{delay:240,duration:320,fill:'forwards'}).finished.then(()=>layer.remove())
 }
 setTimeout(close,2800)
 for(const event of ['pointerdown','wheel','keydown','touchstart','pagehide'])addEventListener(event,close,{once:true,passive:true})
 requestAnimationFrame(()=>advance(.16))
 document.addEventListener('DOMContentLoaded',()=>{
  const svg=document.querySelector('.mast21 svg')?.cloneNode(true)
  if(svg){
   svg.querySelectorAll('path').forEach((el,i)=>{el.style.animationDelay=(80+i*40)+'ms'})
   mark.parentElement.after(svg)
  }
  try{sessionStorage.setItem(key,'1')}catch{}
  advance(.36)
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,Math.max(0,ms-performance.now()+start)))
  Promise.all([mark.decode().catch(()=>{mark.hidden=true}),wait(440)]).then(()=>advance(.6))
  Promise.all([document.fonts.ready,wait(860)]).then(()=>advance(.84))
  Promise.all([document.fonts.ready,wait(1540),mark.decode().catch(()=>{})]).then(close)
 })
})()
