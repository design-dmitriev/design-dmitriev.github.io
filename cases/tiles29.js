(()=>{
const root=document.querySelector('#product-card'),roll=root.querySelector('.roll29'),btn=root.querySelector('.layout29'),items=[...roll.children],motion=matchMedia('(prefers-reduced-motion: reduce)');
const loadFull=el=>{el.src=el.dataset.full};
const thumbs=items.map(img=>img.cloneNode());
let rows=[],active=false,frame=0,last=0,offset=0,width=0,step=0,version=0,ready=false;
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
 const sample=rows[0].find(el=>!el.hidden);
 step=parseFloat(getComputedStyle(sample).width)+parseFloat(getComputedStyle(roll).gap);
 frame=requestAnimationFrame(draw)
}
async function layout(grid){
 const current=++version;
 ready=false;cancelAnimationFrame(frame);roll.classList.remove('ready30');
 root.classList.toggle('moving29',!grid);
 btn.textContent=grid?'Показать лентой':'Показать сеткой';
 btn.setAttribute('aria-pressed',String(grid));roll.replaceChildren();
 if(grid){items.forEach(loadFull);roll.append(...items);return}
 const list=thumbs.slice();
 for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 rows=[0,1,2].map(i=>{
 const track=document.createElement('div');track.className='track30';
 const row=list.slice(i*28,i*28+28);
 row.forEach(img=>{img.loading='eager';img.hidden=false;img.style.display='block'});
 track.append(...row);roll.append(track);return row
 });
 await Promise.all(list.map(async img=>{try{await img.decode()}catch{loadFull(img);await img.decode()}}));
 if(current!==version)return;
 ready=true;resume()
}
new ResizeObserver(resume).observe(roll.parentElement);
new IntersectionObserver(([entry])=>{active=entry.isIntersecting;resume()},{rootMargin:'320px'}).observe(roll.parentElement);
btn.onclick=()=>layout(root.classList.contains('moving29'));
root.querySelector('details').ontoggle=e=>{if(e.target.open)e.target.querySelectorAll('img').forEach(loadFull)};
layout(motion.matches)
})();
