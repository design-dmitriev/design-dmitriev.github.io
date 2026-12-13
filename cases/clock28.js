(()=>{const clock=document.querySelector('.msk time');
const format=new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit'});
function tick(){const now=new Date();clock.dateTime=clock.textContent=format.format(now);
const [h,m]=clock.textContent.split(':').map(Number);
document.getElementById('hour24').setAttribute('transform','rotate('+(h*30+m/2)+' 40 40)');
document.getElementById('min24').setAttribute('transform','rotate('+m*6+' 40 40)');
setTimeout(tick,60020-now.getSeconds()*1000-now.getMilliseconds())}
tick();
})();