(function(){
const $=(s,c=document)=>[...c.querySelectorAll(s)];
const rm=matchMedia("(prefers-reduced-motion:reduce)").matches;

/* split words into masked spans, used for the line-reveal animation */
$("[data-split]").forEach(el=>{const out=[];el.childNodes.forEach(n=>{const em=n.nodeType===1&&n.tagName==="EM";const t=(n.textContent||"").trim();if(!t)return;t.split(/\s+/).forEach(w=>out.push(`<span class="w"><span class="wi">${em?`<em>${w}</em>`:w}</span></span>`))});if(out.length)el.innerHTML=out.join(" ")});

/* nav: curved band at top of the home hero, compact solid bar everywhere else / once scrolled */
(function navShrink(){
const n=document.getElementById("nav");if(!n)return;
const hero=document.querySelector(".hero");
if(!hero){n.classList.add("solid");return}
let t=false;
const upd=()=>{n.classList.toggle("solid",scrollY>hero.offsetHeight-140);t=false};
addEventListener("scroll",()=>{if(!t){requestAnimationFrame(upd);t=true}},{passive:true});upd();
})();

/* hero parallax (home only): bg and bottle drift at different speeds while the hero is in view */
(function heroParallax(){
const hero=document.querySelector(".hero");if(!hero)return;
const bgInner=hero.querySelector(".hero-bg-inner"),bottle=hero.querySelector(".hero-bottle");
if(rm||!bgInner||!bottle)return;
let ticking=false;
function apply(){const r=hero.getBoundingClientRect();const y=Math.min(Math.max(-r.top,0),r.height);bgInner.style.transform=`translateY(${y*.16}px)`;bottle.style.transform=`translateY(${y*-.12}px)`;ticking=false}
function onScroll(){if(!ticking){requestAnimationFrame(apply);ticking=true}}
window.addEventListener("scroll",onScroll,{passive:true});apply();
})();

/* click / tap water splash (every page) */
(function splash(){
const fx=$("#fx")[0];if(!fx)return;const f=fx.getContext("2d");let ps=[],run=false;
const fs=()=>{fx.width=innerWidth;fx.height=innerHeight};fs();addEventListener("resize",fs);
addEventListener("pointerdown",e=>{if(rm)return;for(let i=0;i<26;i++){const a=-Math.PI*Math.random(),v=3+Math.random()*7;ps.push({x:e.clientX,y:e.clientY,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:2+Math.random()*4,l:1,c:Math.random()>.5?"#073976":"#50CBFA"})}if(!run){run=true;tick()}});
function tick(){f.clearRect(0,0,fx.width,fx.height);ps=ps.filter(p=>p.l>0);ps.forEach(p=>{p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.l-=.02;f.globalAlpha=Math.max(p.l,0);f.fillStyle=p.c;f.beginPath();f.arc(p.x,p.y,p.r,0,7);f.fill()});f.globalAlpha=1;ps.length?requestAnimationFrame(tick):run=false}
})();

/* format finder (products page) */
$(".chip").forEach(c=>c.onclick=()=>{$(".chip").forEach(x=>x.classList.toggle("on",x===c));const f=c.dataset.f;$(".card").forEach(k=>k.classList.toggle("dim",f!=="all"&&!k.dataset.for.split(" ").includes(f)))});

if(!window.gsap||!window.ScrollTrigger){return}
gsap.registerPlugin(ScrollTrigger);

/* ===== pinned zoom word (sub-page heroes), awwwards-style scroll-scrub zoom ===== */
$(".page-hero").forEach(sec=>{
const word=sec.querySelector(".zoom-word"),eye=sec.querySelector(".eye"),sub=sec.querySelector(".sub");
if(rm){return}
gsap.set(word,{scale:.55,opacity:.35});
gsap.timeline({scrollTrigger:{trigger:sec,start:"top top",end:"+=100%",scrub:.6,pin:true,anticipatePin:1}})
 .to(word,{scale:1,opacity:1,ease:"power1.out"},0)
 .to(eye,{opacity:1,y:0,ease:"power1.out"},.05)
 .to(sub,{opacity:1,y:0,ease:"power1.out"},.25)
 .to(word,{scale:1.35,opacity:0,ease:"power1.in"},.7);
});

/* ===== pinned bottle step sequence (home — "The Devine difference") ===== */
(function bottleSteps(){
const section=document.getElementById("difference");if(!section)return;
const steps=$(".step",section),bar=$(".progress-bar",section)[0],cur=$(".progress-current",section)[0],bottleImg=$(".visual img",section)[0];
function activate(n){steps.forEach((s,i)=>{gsap.to(s,{autoAlpha:i===n?1:0,y:i===n?0:-20,duration:i===n?.55:.3,ease:"power3.out",overwrite:true})});if(cur)cur.textContent=String(n+1).padStart(2,"0")}
let act=-1;gsap.set(steps,{y:25});activate(0);
if(bottleImg)gsap.set(bottleImg,{rotate:-6,scale:.92});
gsap.timeline({scrollTrigger:{trigger:section,start:"top top",end:"+=320%",scrub:.6,pin:".scroll-wrapper",anticipatePin:1,invalidateOnRefresh:true,
 onUpdate:s=>{const prog=s.progress;const i=Math.min(3,Math.floor(prog*4));if(i!==act){act=i;activate(i)}gsap.set(bar,{scaleX:prog});if(bottleImg)gsap.set(bottleImg,{rotate:-6+prog*12,scale:.92+prog*.22})}}});
})();

/* ===== reveals ===== */
const ST=(el,s="top 92%")=>({trigger:el,start:s,toggleActions:"play none none none"});
$("[data-split]").forEach(el=>{const wi=$(".wi",el);if(rm)return;
 gsap.fromTo(wi,{yPercent:120},{yPercent:0,duration:1.15,ease:"expo.out",stagger:.055,scrollTrigger:ST(el)})});
$("[data-r]").forEach(el=>{if(rm)return;gsap.fromTo(el,{y:60,autoAlpha:0},{y:0,autoAlpha:1,duration:1.1,ease:"power3.out",clearProps:"transform",scrollTrigger:ST(el,"top 94%")})});
$(".card").forEach((c,i)=>{if(rm)return;gsap.fromTo(c,{y:80,autoAlpha:0},{y:0,autoAlpha:1,duration:.9,ease:"power3.out",delay:(i%3)*.1,clearProps:"transform,opacity,visibility",scrollTrigger:ST(c,"top 94%")})});
$(".xcard").forEach((c,i)=>{if(rm)return;gsap.fromTo(c,{y:60,autoAlpha:0},{y:0,autoAlpha:1,duration:.8,ease:"power3.out",delay:(i%3)*.08,clearProps:"transform,opacity,visibility",scrollTrigger:ST(c,"top 94%")})});

/* ===== parallax water-drops: each drifts at its own depth as ITS section scrolls through view ===== */
(function drops(){
const list=$(".drop");if(!list.length||rm)return;
list.forEach(d=>{
 const speed=parseFloat(d.dataset.speed||"1");
 const host=d.closest("section,header,footer")||d.parentElement;
 gsap.fromTo(d,{y:70*speed,rotation:-speed*8},{y:-70*speed,rotation:speed*8,ease:"none",scrollTrigger:{trigger:host,start:"top bottom",end:"bottom top",scrub:.4}});
 gsap.to(d,{x:"+=10",duration:2.6+speed,repeat:-1,yoyo:true,ease:"sine.inOut",delay:speed*.3});
});
})();

/* refresh once fonts/images settle */
const rf=()=>ScrollTrigger.refresh();
addEventListener("load",rf);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(rf);
})();
