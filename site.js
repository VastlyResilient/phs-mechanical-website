// Royal motion, kept verbatim where measured; extended for PHS pages.
const HERO=["/phs-mechanical-website/img/fleet.jpg","/phs-mechanical-website/img/house.jpg","/phs-mechanical-website/img/condensers.jpg"];
const $=s=>document.querySelector(s);
// ---- hero autoplay (home only): 3 photos, 5s each; each remounts opacity .001/scale 1.1 -> 1 over 3s ----
const heroImgs=$('#heroImgs'),thumbs=$('#thumbs');
if(thumbs&&heroImgs&&!heroImgs.children.length){
  thumbs.innerHTML=HERO.map((s,i)=>`<div class="thumb" data-i="${i}"><div><img src="${s}" alt=""></div></div>`).join('');
  let cur=-1,timer=null;
  const show=i=>{ if(i===cur) return; cur=i;
    const el=document.createElement('div'); el.className='hero-img'; el.innerHTML=`<img src="${HERO[i]}" alt="">`;
    const old=heroImgs.firstElementChild; heroImgs.appendChild(el);
    const go=()=>requestAnimationFrame(()=>{el.classList.add('show'); if(old) setTimeout(()=>old.remove(),3000);});
    const im=el.querySelector('img'); im.complete?go():im.onload=go;
    [...thumbs.children].forEach((t,k)=>t.classList.toggle('on',k===i));
    clearTimeout(timer); timer=setTimeout(function tick(){ if(document.body.classList.contains('past')||document.hidden){ timer=setTimeout(tick,1000); return; } show((cur+1)%HERO.length); },5000); };
  thumbs.addEventListener('click',e=>{const t=e.target.closest('.thumb');if(t)show(+t.dataset.i)});
  show(0);
}
// ---- appear on view (once) ----
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:0,rootMargin:'0px 0px -8% 0px'});
requestAnimationFrame(()=>document.querySelectorAll('#hero .ap').forEach(el=>el.classList.add('in')));
document.querySelectorAll('.ap').forEach(el=>{ if(!el.closest('#hero')) io.observe(el); });
// ---- mobile menu ----
const nav=$('#nav');
$('#burger').addEventListener('click',()=>nav.classList.toggle('open'));
// nav turns solid once the first black section reaches the top (Royal: About; here the first section after hero/featured)
const firstSec=document.querySelector('.sec');
const navDark=()=>nav.classList.toggle('dark',!!firstSec&&scrollY>=firstSec.getBoundingClientRect().top+scrollY-64);
addEventListener('scroll',navDark,{passive:true}); navDark();
// ---- ticker (30px/s, hover .5x), stepped at ~30fps and paused off-screen ----
const track=$('#track'),tk=$('#ticker'); let tx=0,rate=1,setW=0,tkOn=false;
if(track){ const n=track.children.length; track.innerHTML+=track.innerHTML+track.innerHTML;
  const measure=()=>{const c=track.children; setW=c[n].offsetLeft-c[0].offsetLeft}; measure(); addEventListener('resize',measure);
  tk.addEventListener('mouseenter',()=>rate=.5); tk.addEventListener('mouseleave',()=>rate=1);
  new IntersectionObserver(es=>tkOn=es[0].isIntersecting).observe(tk); }
// ---- Lenis (Framer smooth scroll, duration 1) on desktop pointers only; phones keep native scroll ----
let lenis=null;
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){ try{ lenis=new Lenis({duration:1}); }catch(e){} }
let last=performance.now(),acc=0;
function raf(t){ const dt=Math.min(.1,(t-last)/1000); last=t;
  if(lenis) lenis.raf(t);
  if(track&&tkOn){ acc+=dt; if(acc>=1/30){ tx+=30*rate*acc; acc=0; if(tx>=setW) tx-=setW; track.style.transform=`translateX(${tx-setW}px)`; } }
  if(lenis||(track&&tkOn)) requestAnimationFrame(raf); else idle=true; }
let idle=false; requestAnimationFrame(raf);
if(track) new IntersectionObserver(es=>{ if(es[0].isIntersecting&&idle){ idle=false; last=performance.now(); requestAnimationFrame(raf);} }).observe(tk);
// pause the hero mouse hint once the hero is covered (Chrome idle rule)
const past=()=>document.body.classList.toggle('past',scrollY>innerHeight*.5); addEventListener('scroll',past,{passive:true}); past();
