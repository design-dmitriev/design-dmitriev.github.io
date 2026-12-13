(()=>{
 if (!window.IntersectionObserver || !Element.prototype.animate) return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const active=new Set(), entries=new Map();
 const presets={
   text:[520,{opacity:0,translate:'0 12px',filter:'blur(10px)'}],
   lift:[600,{opacity:0,translate:'0 24px'}],
   cover:[760,{opacity:0,clipPath:'inset(5% 4% 5% 4%)',scale:'.98'}],
   ink:[540,{clipPath:'inset(0 100% 0 0)'}],
   pack:[800,{clipPath:'inset(0 0 100% 0)',opacity:.35}],
   print:[680,{opacity:0,translate:'0 32px',scale:'.97'}],
   slide:[620,{opacity:0,translate:'-16px 0'}]
 };
 const reveal=new IntersectionObserver(list=>{
   for(const e of list){
     if(!e.isIntersecting) continue;
     const el=e.target;
     reveal.unobserve(el);
     const [kind,wait]=entries.get(el);entries.delete(el);
     if(reduced.matches || el.matches(':focus-within') || location.hash==='#'+el.id)continue;
     const [duration,from]=presets[kind];
     const to={opacity:1};
     if(from.filter)to.filter='blur(0px)';
     if(from.translate)to.translate='0 0';
     if(from.scale)to.scale='1';
     if(from.clipPath)to.clipPath='inset(0)';
     const anim=el.animate([from,to],{duration,delay:wait,fill:'backwards',easing:'cubic-bezier(.2,.75,.2,1)'});
     active.add(anim);
     anim.onfinish=anim.oncancel=()=>active.delete(anim);
   }
 },{threshold:0});
 function group(selector,kind,delay=0,stagger=0){
   document.querySelectorAll(selector).forEach((el,i)=>{
     entries.set(el,[kind,delay+(i%4)*stagger]);reveal.observe(el);
   });
 }
 group('.lead26 h1','text');
 group('.lead26 p','text',100);
 group('.index27 a','lift',80,36);
 group('.case-opening','cover',120);
 group('.work-sector-head h2','text');
 group('.case-contribution,.notes30 p,main section:not(#website):not(#ozon) figcaption','text',100);
 group('.type30','lift',80);
 group('.packaging-stage','pack');
 group('.slides figure','slide',0,72);
 group('.chooser30 a','lift',0,56);
 group('#contact h2','text');
 group('#contact .links a','lift',0,72);
 function finish(){for(const a of active)a.cancel();active.clear()}
 reduced.addEventListener('change',finish);
 addEventListener('beforeprint',finish);
 document.addEventListener('focusin',e=>{for(const a of active)if(a.effect.target.contains(e.target))a.cancel()});
})();