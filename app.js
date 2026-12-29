/* Edit these to change services, packages and the reward rule */
const SERVICES = ["Wedding","Debut","Birthday","Graduation","Corporate event"];
const PACKAGES = {
  "Wedding":["Ceremony only","Whole day","Prenup + whole day"],
  "Debut":["Program only","Whole day","Pre-debut + whole day"],
  "Birthday":["Program only","Half day","Whole day"],
  "Graduation":["Ceremony only","Ceremony + celebration","Pictorial + ceremony"],
  "Corporate event":["Half day","Whole day","Multi-day"]
};
const STAMPS_NEEDED = 5;

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let store = { bookings:{ "KMF-DEMO":{what:"Sample booking: Wedding, Whole day",step:3} }, stamps:2 };
try { store = JSON.parse(localStorage.getItem("kmf")) || store; } catch(e){}
const save = () => { try { localStorage.setItem("kmf", JSON.stringify(store)); } catch(e){} };
const fresh = () => store.bookings;

function toast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(t.h); t.h=setTimeout(()=>t.classList.remove("show"),3200); }

/* loader */
let pct=0;
const load=setInterval(()=>{ pct=Math.min(100,pct+3); $("#loadBar").style.width=pct+"%"; $("#loadPct").textContent=pct+"%";
  if(pct===100){ clearInterval(load); $("#loader").classList.add("done"); document.body.classList.remove("loading"); } },35);

/* services, booking */
let svc=0, pack=0, date=null, view=new Date(); view.setDate(1);
const today=new Date(); today.setHours(0,0,0,0);
const fmt=d=>d.toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"});

SERVICES.forEach((name,i)=>{
  const b=document.createElement("button"); b.className="svc";
  b.innerHTML=`<div class="art">${name[0]}</div><div><b>${name}</b><span>${PACKAGES[name].length} packages · Book now →</span></div>`;
  b.onclick=()=>{ pick(i); $("#book").scrollIntoView(); };
  $("#slider").append(b);
  const c=document.createElement("button"); c.textContent=name; c.onclick=()=>pick(i); $("#chips").append(c);
});
$$("[data-slide]").forEach(b=>b.onclick=()=>$("#slider").scrollBy({left:334*b.dataset.slide,behavior:"smooth"}));

function pick(i){ svc=i; pack=0; drawBooking(); }
function drawBooking(){
  const name=SERVICES[svc];
  $("#svcName").textContent=name;
  $$("#chips button").forEach((b,i)=>b.classList.toggle("on",i===svc));
  $("#packs").innerHTML=PACKAGES[name].map((p,i)=>`<button class="pack${i===pack?" on":""}" data-i="${i}">${p}<small>Price to follow</small></button>`).join("");
  $$(".pack").forEach(b=>b.onclick=()=>{pack=+b.dataset.i; drawBooking();});
  const y=view.getFullYear(), m=view.getMonth();
  $("#monthName").textContent=view.toLocaleDateString("en-US",{month:"long",year:"numeric"});
  const cal=$("#cal"); cal.innerHTML=[..."SMTWTFS"].map(d=>`<span>${d}</span>`).join("")+"<i></i>".repeat(new Date(y,m,1).getDay());
  for(let d=1; d<=new Date(y,m+1,0).getDate(); d++){
    const day=new Date(y,m,d), b=document.createElement("button");
    b.textContent=d; b.disabled=day<today;
    if(date && +day===+date) b.className="on";
    b.onclick=()=>{date=day; drawBooking();};
    cal.append(b);
  }
  $("#prev").disabled = y===today.getFullYear() && m===today.getMonth();
  $("#summary").textContent = date ? `${name}, ${PACKAGES[name][pack]}, ${fmt(date)}` : "Pick a date.";
  $("#confirm").disabled=!date;
}
$("#prev").onclick=()=>{view.setMonth(view.getMonth()-1); drawBooking();};
$("#next").onclick=()=>{view.setMonth(view.getMonth()+1); drawBooking();};
$("#confirm").onclick=()=>{
  const code="KMF-"+Math.random().toString(36).slice(2,6).toUpperCase();
  fresh()[code]={what:$("#summary").textContent,step:1};
  addStamp(); date=null; drawBooking();
  $("#code").value=code; track(code); burst();
  toast(`Demo booking saved. Your code is ${code}`);
  setTimeout(()=>$("#track").scrollIntoView(),900);
};

/* tracker */
let current="KMF-DEMO";
function track(code){
  const b=fresh()[code];
  if(!b){ toast("No booking with that code. Try KMF-DEMO."); return; }
  current=code;
  $("#trackInfo").textContent=`${code} · ${b.what}`;
  $("#timeline").style.setProperty("--p",(b.step-1)/4);
  $$("#timeline li").forEach((li,i)=>{ li.classList.toggle("on",i<b.step); li.classList.toggle("now",i===b.step-1); });
}
$("#trackForm").onsubmit=e=>{e.preventDefault(); track($("#code").value.trim().toUpperCase());};
$("#advance").onclick=()=>{ const b=fresh()[current]; b.step=b.step%5+1; save(); track(current); };

/* loyalty card */
const card=$("#card");
function drawCard(punch){
  $("#count").textContent=store.stamps;
  $("#stamps").innerHTML=Array.from({length:STAMPS_NEEDED},(_,i)=>`<i class="${i<store.stamps?"full":""} ${i===punch?"punch":""}">${i+1}</i>`).join("");
  const ready=store.stamps>=STAMPS_NEEDED;
  card.classList.toggle("ready",ready); $("#redeem").disabled=!ready; $("#stamp").disabled=ready;
}
function addStamp(){
  if(store.stamps<STAMPS_NEEDED){ store.stamps++; drawCard(store.stamps-1); if(store.stamps===STAMPS_NEEDED){burst(); toast("Card complete! Reward unlocked.");} }
  save();
}
card.onclick=()=>card.classList.toggle("flip");
card.onkeydown=e=>{ if(e.key==="Enter"||e.key===" "){e.preventDefault(); card.click();} };
$("#stamp").onclick=()=>{ const wait=card.classList.contains("flip")?0:500; card.classList.add("flip"); setTimeout(addStamp,wait); };
$("#redeem").onclick=()=>{ store.stamps=0; save(); drawCard(); burst(); toast("Sample reward redeemed. A new card starts now."); };
$("#reset").onclick=()=>{ try{localStorage.removeItem("kmf");}catch(e){} location.reload(); };
const tilt=$("#tilt");
tilt.onpointermove=e=>{ if(calm) return; const r=tilt.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5; tilt.style.transform=`rotateX(${-y*16}deg) rotateY(${x*20}deg)`; };
tilt.onpointerleave=()=>tilt.style.transform="";

/* confetti made of film frames */
const fx=$("#fx"), fc=fx.getContext("2d"); let bits=[];
function burst(){
  if(calm) return;
  fx.width=innerWidth; fx.height=innerHeight;
  const idle=!bits.length;
  for(let i=0;i<110;i++) bits.push({x:innerWidth/2,y:innerHeight*.6,vx:Math.random()*14-7,vy:-Math.random()*16-3,r:Math.random()*6,s:Math.random()*8+6,c:["#fff","#bbb","#777"][i%3]});
  if(idle) rain();
}
function rain(){
  fc.clearRect(0,0,fx.width,fx.height);
  bits=bits.filter(b=>b.y<fx.height+30);
  bits.forEach(b=>{ b.vy+=.35; b.x+=b.vx; b.y+=b.vy; b.r+=.15; fc.save(); fc.translate(b.x,b.y); fc.rotate(b.r); fc.fillStyle=b.c; fc.fillRect(-b.s/2,-b.s/3,b.s,b.s*.66); fc.restore(); });
  if(bits.length) requestAnimationFrame(rain);
}

/* drawn scenes: soft bokeh lights */
const scenes=$$(".scene").map(c=>({c,mood:+c.dataset.scene,dots:Array.from({length:34},()=>({x:Math.random(),y:Math.random(),r:Math.random()*.09+.02,v:Math.random()*.0007+.0002}))}));
function paint(){
  scenes.forEach(s=>{
    const r=s.c.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight) return;
    const w=s.c.width=r.width|0, h=s.c.height=r.height|0, g=s.c.getContext("2d");
    const bg=g.createLinearGradient(0,0,s.mood%2?0:w,h); bg.addColorStop(0,["#4a4a4a","#222","#555"][s.mood]); bg.addColorStop(1,"#050505"); g.fillStyle=bg; g.fillRect(0,0,w,h);
    s.dots.forEach(d=>{ d.y-=d.v*(s.mood+1); if(d.y<-.1) d.y=1.1; g.fillStyle=`rgba(255,255,255,${.05+d.r})`; g.beginPath(); g.arc(d.x*w,d.y*h,d.r*w*.6,0,7); g.fill(); });
  });
  const t=performance.now()/1000, two=n=>String(n|0).padStart(2,"0");
  $$(".tc").forEach(e=>e.textContent=`00:${two(t/60%60)}:${two(t%60)}:${two(t*24%24)}`);
  if(!calm) requestAnimationFrame(paint);
}
paint();

/* accordion */
const items=$$("#acc li"); let at=0;
function openItem(i){ at=i; items.forEach((li,n)=>li.classList.toggle("on",n===i)); $("#whyScene").dataset.scene=i; scenes[1].mood=i; if(calm) paint(); }
items.forEach((li,i)=>li.onclick=()=>{openItem(i); clearInterval(auto); auto=setInterval(step,4500);});
const step=()=>openItem((at+1)%items.length);
let auto=calm?0:setInterval(step,4500);

/* live card */
const plans=[["Wedding","Ceremony → Reception"],["Debut","Entrance → Eighteen roses"],["Graduation","March → Family portraits"],["Corporate event","Keynote → Awarding"]];
let p=0, q=0;
setInterval(()=>{ q+=1.4; if(q>100){q=0; p=(p+1)%plans.length; $("#liveTitle").textContent=plans[p][0]; $("#liveSub").textContent=plans[p][1];} $("#liveBar").style.width=q+"%"; },60);

/* hero spotlight, magnetic buttons, ripple */
$("#home").onpointermove=e=>{ if(calm) return; const h=e.currentTarget; h.style.setProperty("--x",e.clientX+"px"); h.style.setProperty("--y",e.pageY+"px"); $("#emblem").style.transform=`translate(${(e.clientX-innerWidth/2)/60}px,${(e.clientY-innerHeight/2)/60}px)`; };
$$(".magnet").forEach(b=>{ b.onpointermove=e=>{ const r=b.getBoundingClientRect(); b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.2}px,${(e.clientY-r.top-r.height/2)*.3}px)`; }; b.onpointerleave=()=>b.style.transform=""; });
document.addEventListener("click",e=>{ const b=e.target.closest(".btn"); if(!b) return; const r=b.getBoundingClientRect(), s=document.createElement("span"); s.className="ripple"; s.style.left=(e.clientX-r.left)+"px"; s.style.top=(e.clientY-r.top)+"px"; b.append(s); setTimeout(()=>s.remove(),600); });

/* scroll: reveals, counters, words, film strip, nav pill */
const io=new IntersectionObserver(es=>es.forEach(e=>{ if(!e.isIntersecting) return; e.target.classList.add("in"); io.unobserve(e.target);
  e.target.querySelectorAll("[data-count]").forEach(n=>{ let i=0; const h=setInterval(()=>{ n.textContent=++i; if(i>=+n.dataset.count) clearInterval(h); },900/n.dataset.count); });
}),{threshold:.2});
$$(".reveal").forEach(el=>io.observe(el));
const words=$(".words"); words.innerHTML=words.textContent.split(" ").map(w=>`<span>${w}</span>`).join(" ");
const links=$$("#nav a");
function movePill(){
  let on=0; links.forEach((a,i)=>{ const s=$(a.hash); if(s.getBoundingClientRect().top<innerHeight*.45) on=i; });
  links.forEach((a,i)=>a.classList.toggle("on",i===on));
  $("#pill").style.left=links[on].offsetLeft+"px"; $("#pill").style.width=links[on].offsetWidth+"px";
}
function onScroll(){
  $("#progress").style.width=scrollY/(document.body.scrollHeight-innerHeight)*100+"%";
  const w=words.getBoundingClientRect(), k=(innerHeight*.9-w.top)/(innerHeight*.5);
  words.querySelectorAll("span").forEach((s,i,all)=>s.classList.toggle("lit",i<k*all.length));
  const st=$("#strip"), r=st.parentElement.getBoundingClientRect(), t=Math.min(1,Math.max(0,(innerHeight-r.top-r.height*.6)/(innerHeight*.7)));
  st.style.transform=`translateX(${-t*Math.max(0,st.scrollWidth-innerWidth)}px)`;
  movePill();
}
addEventListener("scroll",onScroll,{passive:true}); addEventListener("resize",onScroll);

drawBooking(); drawCard(); track("KMF-DEMO"); onScroll();
