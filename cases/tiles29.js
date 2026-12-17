(()=>{
const root=document.querySelector('#product-card');
if(!root)return;
const roll=root.querySelector('.roll29'),controls=root.querySelector('.view29');
if(!roll||!controls||!roll.children.length)return;
const buttons=[...controls.querySelectorAll('[data-card-view]')],items=[...roll.children],motion=matchMedia('(prefers-reduced-motion: reduce)');
const loadFull=el=>{el.src=el.dataset.full};
const thumbs=items.map(img=>{const thumb=img.cloneNode();thumb.addEventListener('error',()=>{if(thumb.dataset.full&&thumb.getAttribute('src')!==thumb.dataset.full)loadFull(thumb)});return thumb});
let rows=[],active=false,frame=0,last=0,offset=0,width=0,step=0,ready=false;
function draw(now){
 frame=0;
 if(!active||!ready||!step)return;
 if(last)offset+=Math.min(50,now-last)/1000;
 last=now;
 rows.forEach((row,i)=>{
 const phase=offset*[.14,-.12,.15][i]+i*.36;
 const length=row.length;
 for(let j=0;j<length;j++){
 const x=((j+phase+1)%length+length)%length-1;
 const img=row[j];
 if(x*step>width+step){if(!img.hidden){img.hidden=true;img.style.display='none'}continue}
 if(img.hidden){img.hidden=false;img.style.display='block'}
 img.style.transform='translate3d('+x*step+'px,0,0)';
 }
 });
 roll.classList.add("ready30");frame=requestAnimationFrame(draw);
}
function resume(){
 cancelAnimationFrame(frame);last=0;
 if(!ready||!active)return;
 width=roll.clientWidth;
 const sample=rows[0]?.find(el=>!el.hidden);
 if(!sample||!width)return;
 step=parseFloat(getComputedStyle(sample).width)+(parseFloat(getComputedStyle(roll).columnGap)||0);
 if(step>0)frame=requestAnimationFrame(draw)
}
function layout(grid){
 ready=false;cancelAnimationFrame(frame);roll.classList.remove('ready30');
 root.classList.toggle('moving29',!grid);
 buttons.forEach(btn=>btn.setAttribute('aria-pressed',String((btn.dataset.cardView==='grid')===grid)));
 roll.replaceChildren();
 if(grid){items.forEach(loadFull);roll.append(...items);return}
 const list=thumbs.slice();
 for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 rows=[0,1,2].map(i=>{
 const track=document.createElement('div');track.className='track30';
 const row=list.slice(i*28,i*28+28);
 row.forEach(img=>{img.loading='eager';img.hidden=false;img.style.display='block'});
 track.append(...row);roll.append(track);return row
 });
 ready=true;resume()
}
new ResizeObserver(resume).observe(roll.parentElement);
new IntersectionObserver(([entry])=>{active=entry.isIntersecting;resume()},{rootMargin:'320px'}).observe(roll.parentElement);
buttons.forEach(btn=>btn.addEventListener('click',()=>{
 if(btn.getAttribute('aria-pressed')!=='true')layout(btn.dataset.cardView==='grid');
}));
layout(motion.matches);
controls.hidden=false;
})();
