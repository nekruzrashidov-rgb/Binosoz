(()=>{
const q=(s,p=document)=>p.querySelector(s)
let last=''
function stylePage(){
 let lang=window.S?.lang||'ru',t=(ru,tg,en)=>lang==='tg'?tg:lang==='en'?en:ru
 document.querySelectorAll('.tower-logo,.lg-brand svg,.foot-brand svg').forEach(svg=>{let mark=document.createElement('span');mark.className='rich-mark';mark.setAttribute('aria-hidden','true');svg.replaceWith(mark)});let hero=q('.nr-hero'),box=q('.nr-hero-text')
 if(hero&&box&&!q('.rt-scenes',box)&&q('figcaption',hero)){
 let fig=q('.nr-hero-media'),cap=q('figcaption',fig),pic=q('picture',fig)||q('img',fig)
 const urls=['/img/concept.png','/img/day.jpg','/img/night.jpg']
 const bar=document.createElement('div');bar.className='rt-scenes'
 const select=i=>{
 let img=new Image;img.alt=t('Визуализация комплекса','Тасвири маҷмаа','Development illustration');img.fetchPriority='high';img.src=window.RTasset?RTasset(urls[i]):urls[i]
 pic.replaceWith(img);pic=img;cap.textContent=i?t('Архитектурная концепция','Консепсияи меъморӣ','Architectural concept'):t('Концепт · Иллюстрация','Консепсия · Тасвир','Concept illustration')
 Array.from(bar.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 }
 ;[t('Панорама','Панорама','Panorama'),t('Утро','Субҳ','Morning'),t('Ночь','Шаб','Night')].forEach((v,i)=>{let b=document.createElement('button');b.textContent=v;b.onclick=()=>select(i);bar.append(b)})
 box.append(bar);let tour=document.createElement('div');tour.className='rich-tour-links';for(const [label,url] of [[t('Войти в 3D','Ворид шудан ба 3D','Explore in 3D'),'/tour.html'],[t('Кинотур · 36 сек','Сайри синамоӣ · 36 с','Film tour · 36 sec'),'/tour.html?film=1']]){let a=document.createElement('a');a.href=url;a.textContent=label;tour.append(a)}box.append(tour);select(0)
 }
 let lg=q('.lg-pic img');if(lg&&!lg.dataset.concept){lg.dataset.concept='yes';lg.parentElement.querySelectorAll('source').forEach(x=>x.remove());lg.removeAttribute('srcset');lg.src=window.RTasset?RTasset('/img/concept.png'):'/img/concept.png'}

}
let pending=false;new MutationObserver(()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;stylePage()})}}).observe(document.body,{subtree:true,childList:true})
stylePage()
})()
