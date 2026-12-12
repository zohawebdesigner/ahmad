(function(){
const $=(s,c=document)=>[...c.querySelectorAll(s)];
const rm=matchMedia("(prefers-reduced-motion:reduce)").matches;

/* split words into masked spans */
$("[data-split]").forEach(el=>{const out=[];el.childNodes.forEach(n=>{const em=n.nodeType===1&&n.tagName==="EM";const t=(n.textContent||"").trim();if(!t)return;t.split(/\s+/).forEach(w=>out.push(`<span class="w"><span class="wi">${em?`<em>${w}</em>`:w}</span></span>`))});if(out.length)el.innerHTML=out.join(" ")});

/* nav: compact solid bar once past the first viewport */
(function navShrink(){
const n=document.getElementById("nav");if(!n)return;
let t=false;
const upd=()=>{n.classList.toggle("solid",scrollY>120);t=false};
addEventListener("scroll",()=>{if(!t){requestAnimationFrame(upd);t=true}},{passive:true});upd();
})();

/* hamburger / full-screen site menu */
(function siteMenu(){
const btn=$("#menuBtn")[0],menu=$("#siteMenu")[0];if(!btn||!menu)return;
let open=false;
function set(v){open=v;btn.classList.toggle("open",v);menu.classList.toggle("open",v);menu.setAttribute("aria-hidden",String(!v));btn.setAttribute("aria-expanded",String(v));document.body.classList.toggle("menu-open",v)}
btn.addEventListener("click",()=>set(!open));
$(".sm-links a",menu).forEach(a=>a.addEventListener("click",()=>set(false)));
addEventListener("keydown",e=>{if(e.key==="Escape"&&open)set(false)});
})();

/* click / tap water splash */
(function splash(){
const fx=$("#fx")[0];if(!fx)return;const f=fx.getContext("2d");let ps=[],run=false;
const fs=()=>{fx.width=innerWidth;fx.height=innerHeight};fs();addEventListener("resize",fs);
addEventListener("pointerdown",e=>{if(rm)return;for(let i=0;i<26;i++){const a=-Math.PI*Math.random(),v=3+Math.random()*7;ps.push({x:e.clientX,y:e.clientY,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:2+Math.random()*4,l:1,c:Math.random()>.5?"#073976":"#50CBFA"})}if(!run){run=true;tick()}});
function tick(){f.clearRect(0,0,fx.width,fx.height);ps=ps.filter(p=>p.l>0);ps.forEach(p=>{p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.l-=.02;f.globalAlpha=Math.max(p.l,0);f.fillStyle=p.c;f.beginPath();f.arc(p.x,p.y,p.r,0,7);f.fill()});f.globalAlpha=1;ps.length?requestAnimationFrame(tick):run=false}
})();

/* chip filter (catalog pages) */
$(".chip").forEach(c=>c.onclick=()=>{$(".chip").forEach(x=>x.classList.toggle("on",x===c));const fl=c.dataset.f;$(".card").forEach(k=>k.classList.toggle("dim",fl!=="all"&&!k.dataset.for.split(" ").includes(fl)))});

/* enquiry form: client-side only, builds a mailto with the details filled in */
(function enquiryForm(){
const form=$("#enquiryForm")[0];if(!form)return;
const qp=new URLSearchParams(location.search);
const typeSel=form.querySelector("[name=type]"),msg=form.querySelector("[name=message]");
if(qp.get("type")&&typeSel)typeSel.value=qp.get("type");
if(qp.get("product")&&msg)msg.value=`I'd like to enquire about the ${qp.get("product")} format.`;
form.addEventListener("submit",e=>{
 e.preventDefault();
 const d=Object.fromEntries(new FormData(form).entries());
 const body=[`Name: ${d.name||""}`,`Email: ${d.email||""}`,`Phone: ${d.phone||""}`,`Company: ${d.company||""}`,`Enquiry type: ${d.type||""}`,"",d.message||""].join("\n");
 const mailto=`mailto:sales@devinewater.co.za?subject=${encodeURIComponent("Website enquiry – "+(d.type||"General"))}&body=${encodeURIComponent(body)}`;
 window.location.href=mailto;
 const ok=$("#formOk")[0];if(ok){ok.classList.add("show");ok.scrollIntoView({behavior:rm?"auto":"smooth",block:"center"})}
});
})();

if(!window.gsap||!window.ScrollTrigger){return}
gsap.registerPlugin(ScrollTrigger);

/* pinned zoom-word page hero */
(function zoomHero(){
$(".page-hero").forEach(h=>{
 const word=h.querySelector(".zoom-word");if(!word||rm)return;
 gsap.fromTo(word,{scale:.82,autoAlpha:0},{scale:1,autoAlpha:1,duration:1.1,ease:"power3.out"});
 gsap.to(word,{scale:1.18,autoAlpha:0,ease:"none",scrollTrigger:{trigger:h,start:"top top",end:"bottom top",scrub:.4}});
});
})();

/* reveals */
const ST=(el,s="top 92%")=>({trigger:el,start:s,toggleActions:"play none none none"});
$("[data-split]").forEach(el=>{const wi=$(".wi",el);if(rm)return;
 gsap.fromTo(wi,{yPercent:120},{yPercent:0,duration:1.15,ease:"expo.out",stagger:.055,scrollTrigger:ST(el)})});
$("[data-r]").forEach(el=>{if(rm)return;gsap.fromTo(el,{y:60,autoAlpha:0},{y:0,autoAlpha:1,duration:1.1,ease:"power3.out",clearProps:"transform",scrollTrigger:ST(el,"top 94%")})});
$(".card,.xcard,.value,.pstep,.tcard").forEach((c,i)=>{if(rm)return;gsap.fromTo(c,{y:70,autoAlpha:0},{y:0,autoAlpha:1,duration:.9,ease:"power3.out",delay:(i%3)*.08,clearProps:"transform,opacity,visibility",scrollTrigger:ST(c,"top 94%")})});
$(".tl-item").forEach((c,i)=>{if(rm)return;gsap.fromTo(c,{x:-40,autoAlpha:0},{x:0,autoAlpha:1,duration:.9,ease:"power3.out",clearProps:"transform,opacity,visibility",scrollTrigger:ST(c,"top 92%")})});
$("[data-count]").forEach(el=>{const t=+el.dataset.count,o={v:0};gsap.to(o,{v:t,duration:rm?0:1.8,ease:"power2.out",scrollTrigger:ST(el,"top 95%"),onUpdate:()=>el.textContent=String(Math.round(o.v))})});

/* parallax water-drops: each drifts at its own depth as ITS section scrolls through view */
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
