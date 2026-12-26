(()=>{const dock=document.querySelector('.dock,.dock27');
const menu=dock.querySelector('.toggle');
const mode=dock.querySelector('.mode');
const box=document.querySelector('#parkour');
function toggleMenu(open){
  dock.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
  menu.textContent=open?'Закрыть':'Меню';
}

const source=new URL('parkour.mp4',document.currentScript.src);
let player,cleanup;
function clips(on){
 mode.setAttribute('aria-pressed',String(on));
 clearTimeout(cleanup);
 if(!on){
  box.classList.remove('playing');
  const previous=player;
  player=null;
  if(previous)cleanup=setTimeout(()=>{previous.pause();previous.remove()},320);
  return;
 }
 const video=document.createElement('video');
 player=video;
 video.muted=true;
 video.defaultMuted=true;
 video.playsInline=true;
 video.loop=true;
 video.disablePictureInPicture=true;
 video.disableRemotePlayback=true;
 video.tabIndex=-1;
 function reveal(){if(player===video&&!video.paused&&video.readyState>=2)box.classList.add('playing')}
 function fail(){if(player===video){clips(false);mode.textContent='Повторить'}}
 video.addEventListener('error',fail,{once:true});
 video.addEventListener('playing',()=>{
  if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(reveal);
  else requestAnimationFrame(()=>requestAnimationFrame(reveal));
 });
 box.replaceChildren(video);
 video.src=source.href;
 video.play().catch(fail);
}
window.addEventListener('pagehide',()=>clips(false));
matchMedia('(max-width:760px)').addEventListener('change',()=>{clips(false);toggleMenu(false)});
menu.onclick=()=>toggleMenu(!dock.classList.contains('open'));
mode.onclick=()=>{toggleMenu(false);mode.textContent='TikTok';clips(mode.getAttribute('aria-pressed')!=='true')};
dock.querySelectorAll('a').forEach(link=>link.onclick=()=>toggleMenu(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){toggleMenu(false);clips(false)}});
document.addEventListener('click',e=>{if(!dock.contains(e.target))toggleMenu(false)});})();

// The home page shares the same scrolling and heading effects as the case pages.
(()=>{
 const home=document.querySelector('main#top');
 if(!home||!home.querySelector('#work')||document.body.classList.contains('case-page'))return;
 const base=document.currentScript.src;
 const addScript=(file,ready)=>{
  const script=document.createElement('script');
  script.src=new URL(file,base).href;
  if(ready)script.addEventListener('load',ready,{once:true});
  document.head.append(script);
 };
 // Keep the original name entrance; release its final filter to the scroll effect.
 const title=home.querySelector('.cover h1');
 if(title)title.style.animationFillMode='backwards';
 addScript('scroll33.js?v=20261225a');
 const css=document.createElement('link');
 css.rel='stylesheet';
 css.href=new URL('assets/vendor/lenis.css',base).href;
 document.head.append(css);
 addScript('assets/vendor/lenis.min.js',()=>addScript('smooth-scroll.js?v=20261122a'));
})();
