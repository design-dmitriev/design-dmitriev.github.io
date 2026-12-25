(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const titles=[...document.querySelectorAll('main h1,main h2,#contact h2')]
 const photos=[...document.querySelectorAll('.campaign-collage img')]
 let frame=0
 function paint(){
  frame=0
  const h=innerHeight
  const edges=titles.map(el=>el.getBoundingClientRect().bottom)
  const positions=photos.map(el=>el.parentElement.getBoundingClientRect().top)
  titles.forEach((el,i)=>{
   const blur=Math.min(8,Math.max(0,(h*.22-edges[i])*40/h))
   const value=blur&&!reduced.matches&&edges[i]>-16?'blur('+blur+'px)':''
   if(el.style.filter!==value)el.style.filter=value
  })
  photos.forEach((el,i)=>{
   const k=Math.max(0,Math.min(1,(h-positions[i])/(h*.55)))
   el.style.scale=reduced.matches?'':String(.9+.1*k*k*(3-2*k))
  })
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint)}
 reduced.addEventListener('change',queue)
 for(const name of ['scroll','resize','load'])addEventListener(name,queue,{passive:true})
 queue()
})()
