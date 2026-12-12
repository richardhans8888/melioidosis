// Imperative drawing for the explorer: charts, map, microscope and simulator.
// Returns a cleanup function so React can unmount it cleanly.
export function initExplorer(D){
const ctrl=new AbortController(),signal=ctrl.signal;
const NS="http://www.w3.org/2000/svg";
function el(tag,attrs,parent,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e}
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- swipe navigation ---------- */
const track=document.getElementById("track"),pages=[...document.querySelectorAll(".page")],tabs=[...document.querySelectorAll(".tabs button")],dots=[...document.querySelectorAll(".dots span")];
const ids=pages.map(p=>p.id);let cur=0;
function mark(i){cur=i;tabs.forEach((t,j)=>t.setAttribute("aria-selected",j===i));dots.forEach((d,j)=>d.classList.toggle("on",j===i));
  document.getElementById("prev").disabled=i===0;document.getElementById("next").disabled=i===pages.length-1;
  if(location.hash.slice(1)!==ids[i]){try{history.replaceState(null,"","#"+ids[i])}catch(e){}}}
function go(i,smooth=true){i=Math.max(0,Math.min(pages.length-1,i));track.scrollTo({left:i*track.clientWidth,behavior:smooth&&!reduce?"smooth":"auto"});mark(i)}
let st;track.addEventListener("scroll",()=>{clearTimeout(st);st=setTimeout(()=>{const i=Math.round(track.scrollLeft/track.clientWidth);if(i!==cur)mark(i)},80)},{passive:true,signal});
tabs.forEach(t=>t.addEventListener("click",()=>go(+t.dataset.i)));
document.getElementById("prev").onclick=()=>go(cur-1);document.getElementById("next").onclick=()=>go(cur+1);
window.addEventListener("keydown",e=>{if(e.target.matches("input"))return;if(e.key==="ArrowRight")go(cur+1);if(e.key==="ArrowLeft")go(cur-1)},{signal});
function fromHash(){const i=ids.indexOf(location.hash.slice(1));go(i<0?0:i,false)}
window.addEventListener("hashchange",fromHash,{signal});window.addEventListener("resize",()=>go(cur,false),{signal});
requestAnimationFrame(fromHash);

/* ---------- microscope ---------- */
(function(){const cv=document.getElementById("scope"),cx=cv.getContext("2d");let W,H,rods=[];
  function size(){const r=cv.getBoundingClientRect(),d=devicePixelRatio||1;W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0)}
  size();const ro=new ResizeObserver(size);ro.observe(cv);signal.addEventListener("abort",()=>ro.disconnect());
  for(let i=0;i<38;i++)rods.push({x:Math.random(),y:Math.random(),a:Math.random()*Math.PI,s:.7+Math.random()*.6,vx:(Math.random()-.5)*.0006,vy:(Math.random()-.5)*.0006,va:(Math.random()-.5)*.004});
  function draw(){const c=css("--stain");cx.clearRect(0,0,W,H);
    for(const r of rods){const L=26*r.s*(W/440),T=9*r.s*(W/440);cx.save();cx.translate(r.x*W,r.y*H);cx.rotate(r.a);
      cx.globalAlpha=.28;cx.fillStyle=c;cx.beginPath();cx.roundRect(-L/2,-T/2,L,T,T/2);cx.fill();
      cx.globalAlpha=.95;cx.beginPath();cx.arc(-L/2+T*.55,0,T*.38,0,7);cx.arc(L/2-T*.55,0,T*.38,0,7);cx.fill();cx.restore();
      r.x+=r.vx;r.y+=r.vy;r.a+=r.va;if(r.x<-.05)r.x=1.05;if(r.x>1.05)r.x=-.05;if(r.y<-.05)r.y=1.05;if(r.y>1.05)r.y=-.05}
    if(!reduce&&!signal.aborted)requestAnimationFrame(draw)}
  draw()})();

/* ---------- timeline ---------- */
const TL=[["1911","First described","Whitmore and Krishnaswami find a glanders-like disease in Rangoon, Burma."],
["1921","Named","Stanton and Fletcher call it melioidosis, Greek for “like a distemper of asses”."],
["1966","The Vietnam time bomb","Infections surface years after soldiers come home. 343 US cases, 1967–73."],
["1992","Renamed","The bacterium gets its current name, Burkholderia pseudomallei."],
["2005","Typhoon Haitang","40 cases in southern Taiwan in the weeks after the July storm.",1],
["2016","Counted worldwide","First global estimate: 165,000 cases and 89,000 deaths a year."],
["2022","Found in the US","Detected in soil on the Mississippi Gulf Coast."],
["2025","West Africa","31 children with melioidosis reported from Koutiala, Mali.",1]];
document.getElementById("tl").innerHTML=TL.map(e=>`<div class="ev${e[3]?" hl":""}"><span class="y ${e[3]?"c-stain":""}">${e[0]}</span><span class="w">${e[1]}</span><p>${e[2]}</p></div>`).join("");

/* ---------- bucket simulator ---------- */
(function(){const g=document.getElementById("bugs"),bugs=[];g.innerHTML="";let start=.2;
  for(let i=0;i<9;i++){const x=95+i*46,b=el("g",{style:"transition:transform 1s cubic-bezier(.3,.7,.3,1)"},g);
    el("rect",{x:x-14,y:244,width:28,height:10,rx:5,fill:"var(--stain)",opacity:".45"},b);el("circle",{cx:x-9,cy:249,r:3.4,fill:"var(--stain)"},b);el("circle",{cx:x+9,cy:249,r:3.4,fill:"var(--stain)"},b);bugs.push(b)}
  const rain=document.getElementById("rain"),w=document.getElementById("water");
  function upd(){const mm=+rain.value,lv=Math.min(start+mm/150,1);document.getElementById("rainv").textContent=mm+" mm";
    w.setAttribute("y",270-230*lv);w.setAttribute("height",230*lv);document.getElementById("pct").textContent=Math.round(lv*100)+"% full";
    const up=lv>=.8;bugs.forEach((b,i)=>b.style.transform=up?`translateY(${-170-(i%3)*12}px)`:"translateY(0)");
    const v=document.getElementById("verdict");v.textContent=up?"Saturated. Bacteria reach the surface.":"Soil soaks it up. Bacteria stay deep.";v.style.color=up?"var(--stain)":"var(--live)"}
  function setS(s){start=s;document.getElementById("dry").setAttribute("aria-pressed",s<.5);document.getElementById("wet").setAttribute("aria-pressed",s>.5);upd()}
  document.getElementById("dry").onclick=()=>setS(.2);document.getElementById("wet").onclick=()=>setS(.7);rain.oninput=upd;upd()})();

/* ---------- map ---------- */
const GROUPS=[["train","Taiwan · training","var(--soil)"],["zs","Zero-shot test sites","var(--water)"],["afcase","African case reports","var(--stain)"],["env","African soil & blood surveys","var(--live)"],["pred","West Africa predictions","var(--fg)"]];
(function(){const svg=document.getElementById("map"),R0=9,H=410;svg.innerHTML="";document.getElementById("legend").innerHTML="";svg.setAttribute("viewBox",`0 0 1440 ${H}`);
  const lg=el("g",{},svg);
  D.land.forEach((hex,i)=>{if(i<R0||i>49)return;const bits=BigInt("0x"+hex).toString(2).padStart(144,"0");
    for(let j=0;j<144;j++)if(bits[j]==="1")el("circle",{cx:j*10+5,cy:(i-R0)*10+5,r:3.3,fill:"var(--dot)"},lg)});
  const P=(la,lo)=>[(lo+180)/2.5*10+5,(75-la)/2.5*10-R0*10+5];
  const layers={},tip=document.getElementById("tip"),box=svg.closest(".mapbox");
  for(const [k,,c] of GROUPS)layers[k]=el("g",{},svg);
  for(const p of D.pts){const [x,y]=P(p.la,p.lo),g=layers[p.t];let m;
    if(p.t==="train"){el("circle",{cx:x,cy:y,r:20,fill:"none",stroke:"var(--soil)","stroke-width":2,opacity:.5},g);m=el("circle",{cx:x,cy:y,r:9,fill:"var(--soil)"},g)}
    else if(p.t==="pred")m=el("circle",{cx:x,cy:y,r:5.5,fill:"var(--bg)",stroke:"var(--fg)","stroke-width":2},g);
    else m=el("circle",{cx:x,cy:y,r:p.t==="zs"?7:5.5,fill:GROUPS.find(q=>q[0]===p.t)[2],stroke:"var(--surface)","stroke-width":1.5},g);
    m.style.cursor="pointer";const label=p.t==="pred"?`${p.n} · soil peak week ${p.pk}`:p.n;
    const show=()=>{const r=m.getBoundingClientRect(),b=box.getBoundingClientRect();tip.textContent=label;tip.style.left=(r.left+r.width/2-b.left)+"px";tip.style.top=(r.top-b.top)+"px";tip.style.opacity=1};
    m.addEventListener("mouseenter",show);m.addEventListener("click",show);m.addEventListener("mouseleave",()=>tip.style.opacity=0)}
  const leg=document.getElementById("legend");
  GROUPS.forEach(([k,name,c])=>{const n=D.pts.filter(p=>p.t===k).length,b=document.createElement("button");b.className="chip";b.type="button";b.setAttribute("aria-pressed","true");
    b.innerHTML=`<i style="background:${k==="pred"?"transparent":c};${k==="pred"?"border:2px solid var(--fg)":""}"></i>${name} <span class="num" style="color:var(--muted)">${k==="train"?"10":n}</span>`;
    b.onclick=()=>{const on=b.getAttribute("aria-pressed")!=="true";b.setAttribute("aria-pressed",on);layers[k].style.display=on?"":"none"};leg.appendChild(b)})})();

/* ---------- sources ---------- */
const SRC=[["Cases","925","Taiwan CDC · NIDSS","Weekly cases (disease 025) by region, 2012–2025","https://nidss.cdc.gov.tw/"],
["Cases","575","Taiwan CDC open data","Onset date and township, 2003–2019","https://od.cdc.gov.tw/eic/Weekly_Age_County_Gender_025.csv"],
["Weather","67","NASA POWER","Daily rain and temperature at every site, 2002–2025","https://power.larc.nasa.gov/"],
["Soil","4","ERA5-Land","Soil moisture at 4 depths, 14 sites","https://open-meteo.com/"],
["Soil","3","NASA POWER soil wetness","Surface, root-zone and full-profile wetness","https://power.larc.nasa.gov/"],
["Soil","14","SoilGrids 2.0","Clay and sand content per site","https://soilgrids.org/"],
["Cases","475","Singapore MOH","Weekly notifications, 2012–2022","https://data.gov.sg/datasets/d_ca168b2cb763640d72c4600a68f9909e/view"],
["Papers","35","Published case series","India, Thailand, Australia, Malaysia, China, Vietnam, Brazil, Panama","https://europepmc.org/"],
["Papers","82","African case reports","25 countries · 16 cases with a month","https://doi.org/10.3390/tropicalmed3020062"],
["Surveys","39","African soil & serology","Nigeria, Gabon, Uganda, Sierra Leone, Ghana","https://doi.org/10.3201/eid2905.221138"]];
const pc={Cases:"var(--soil)",Weather:"var(--water)",Soil:"var(--live)",Papers:"var(--stain)",Surveys:"var(--live)"};
document.getElementById("sources").innerHTML=SRC.map(s=>`<div class="src"><div class="top"><span class="pill" style="color:${pc[s[0]]}">${s[0]}</span><span class="n num">${s[1]}</span></div><h3>${s[2]}</h3><p class="w">${s[3]}</p><a href="${s[4]}" target="_blank" rel="noopener">${new URL(s[4]).hostname.replace("www.","")} ↗</a></div>`).join("");

/* ---------- model grid ---------- */
const MG=[["Classic",["Logistic regression","Elastic net","SVM"]],["Tree ensembles",["Random forest","Gradient boosting","XGBoost","LightGBM"]],["Neural",["MLP"]],["Domain generalisation",["ERM","GroupDRO","IRMv1","V-REx"]],["Physics · 0 fitted",["Soil bucket"]]];
document.getElementById("modelgrid").innerHTML=MG.map((g,i)=>`<div class="mg${i===4?" phys":""}"><span class="h">${g[0]}</span><ul>${g[1].map(m=>`<li>${m}</li>`).join("")}</ul></div>`).join("");

/* ---------- chart helpers ---------- */
function hbars(svg,rows,{x0,x1,lo,hi,rowH,top,fmt,ticks,ref,refLabel}){
  const X=v=>x0+(v-lo)/(hi-lo)*(x1-x0),g=el("g",{class:"grid"},svg);
  ticks.forEach(t=>{el("line",{x1:X(t),x2:X(t),y1:top-6,y2:top+rows.length*rowH},g);el("text",{x:X(t),y:top+rows.length*rowH+18,"text-anchor":"middle",class:"ax"},svg,fmt(t))});
  const out=rows.map((r,i)=>{const y=top+i*rowH,row=el("g",{class:"bar-row"},svg);
    el("rect",{class:"hit",x:0,y:y,width:x1+50,height:rowH,fill:"transparent",rx:8},row);
    el("text",{x:x0-14,y:y+rowH/2+4,"text-anchor":"end",class:"lb"},row,r.label);
    el("rect",{x:X(lo),y:y+rowH*.22,width:Math.max(2,X(r.v)-X(lo)),height:rowH*.56,rx:5,fill:r.c},row);
    el("text",{x:X(r.v)+8,y:y+rowH/2+4,class:"vl",fill:r.c},row,fmt(r.v));return row});
  if(ref!=null){el("line",{x1:X(ref),x2:X(ref),y1:top-14,y2:top+rows.length*rowH,stroke:"var(--fg)","stroke-width":1.5,"stroke-dasharray":"4 4"},svg);
    el("text",{x:X(ref)+5,y:top-16,class:"lbm"},svg,refLabel)}
  return out}

/* score */
const SC=[["8 models, all regions pooled",.826,"var(--water)","Eight models trained on all six Taiwan regions together. This is the number most papers would publish."],
["6 numbers, no weather",.817,"var(--stain)","We replaced all 185 weather features with one number per region. Almost the same score."],
["Same model, cases shuffled",.812,"var(--stain)","We scrambled which weeks had cases inside each region. A real weather model should collapse to 0.5. It barely moved."],
["Seasonal lookup table",.662,"var(--soil)","No machine learning: how often each region had a case in each week of past years. Nothing beat it."],
["Ranking weeks in one region",.643,"var(--water)","The honest test. Inside one region, the models fall below the lookup table."],
["V-REx · best 2024–25 method",.606,"var(--water)","Best of four domain-generalisation methods. It repairs the worst region but still loses to the table."],
["Moved to an unseen region",.481,"var(--bad)","Trained on other regions, tested on Central Taiwan. Worse than a coin flip."]];
(function(){const svg=document.getElementById("score");svg.innerHTML="";
  const rows=hbars(svg,SC.map(s=>({label:s[0],v:s[1],c:s[2]})),{x0:250,x1:830,lo:.4,hi:.9,rowH:44,top:24,fmt:v=>v.toFixed(2).replace(/^0/,""),ticks:[.4,.5,.6,.7,.8,.9],ref:.5,refLabel:"coin flip"});
  const ex=document.getElementById("explain");
  rows.forEach((r,i)=>{r.addEventListener("click",()=>{ex.innerHTML=`<b style="color:var(--fg)">${SC[i][1].toFixed(3)}</b> · ${SC[i][3]}`;ex.style.borderColor=SC[i][2]})});
  ex.innerHTML=`<b style="color:var(--fg)">0.826</b> · ${SC[0][3]}`})();

/* timing (weeks) */
document.getElementById("timing").innerHTML="";hbars(document.getElementById("timing"),[{label:"Rainfall",v:6.07,c:"var(--stain)"},{label:"ERA5-Land soil",v:3.08,c:"var(--soil)"},{label:"Our soil bucket",v:2.48,c:"var(--live)"},{label:"NASA soil wetness",v:1.86,c:"var(--soil)"}],
  {x0:150,x1:390,lo:0,hi:7,rowH:44,top:14,fmt:v=>v%1?v.toFixed(1)+" wk":v+"",ticks:[0,2,4,6]});
el("text",{x:150,y:214,class:"lbm"},document.getElementById("timing"),"weeks off from the real case peak · shorter is better");

/* africa */
document.getElementById("africa").innerHTML="";hbars(document.getElementById("africa"),[{label:"Random month",v:.5,c:"var(--faint)"},{label:"Rainfall",v:.62,c:"var(--stain)"},{label:"Soil wetness",v:.68,c:"var(--live)"}],
  {x0:130,x1:380,lo:0,hi:1,rowH:50,top:24,fmt:v=>v.toFixed(2),ticks:[0,.25,.5,.75,1]});
(function(){const s=document.getElementById("africa");el("text",{x:130,y:214,class:"lbm"},s,"how wet the case month was · p = 0.003 soil, 0.03 rain")})();

/* dumbbell */
(function(){const svg=document.getElementById("dumb");svg.innerHTML="";const x0=230,x1=860,top=60,rh=29,X=v=>x0+v/3.2*(x1-x0),g=el("g",{class:"grid"},svg);
  const n=D.tim.length;[0,.5,1,1.5,2,2.5,3].forEach(t=>{el("line",{x1:X(t),x2:X(t),y1:top-8,y2:top+n*rh},g);el("text",{x:X(t),y:top+n*rh+20,"text-anchor":"middle",class:"ax"},svg,t+" mo")});
  const L=[["soil bucket","var(--live)","c"],["rainfall","var(--stain)","s"],["rainfall +1 month","var(--faint)","x"]];
  L.forEach((l,i)=>{const lx=x0+i*190;mk(l[2],lx,24,l[1]);el("text",{x:lx+14,y:28,class:"lbm"},svg,l[0])});
  function mk(t,x,y,c,p=svg){if(t==="c")return el("circle",{cx:x,cy:y,r:7,fill:c},p);if(t==="s")return el("rect",{x:x-6,y:y-6,width:12,height:12,rx:2,fill:c},p);
    const q=el("g",{stroke:c,"stroke-width":2.4,"stroke-linecap":"round"},p);el("line",{x1:x-5,y1:y-5,x2:x+5,y2:y+5},q);el("line",{x1:x-5,y1:y+5,x2:x+5,y2:y-5},q);return q}
  D.tim.forEach((r,i)=>{const y=top+i*rh+rh/2,row=el("g",{},svg);el("title",{},row,`${r.s}: soil ${r.soil} · rain ${r.rain} · rain+1 ${r.lag} months`);
    el("text",{x:x0-14,y:y+4,"text-anchor":"end",class:"lb"},row,r.s);
    el("line",{x1:X(r.soil),x2:X(r.rain),y1:y,y2:y,stroke:"var(--line)","stroke-width":3},row);
    mk("x",X(r.lag),y,"var(--faint)",row);mk("s",X(r.rain),y,"var(--stain)",row);mk("c",X(r.soil),y,"var(--live)",row)});
  const nt=D.tim.filter(r=>r.g==="tw").length,sy=top+nt*rh;
  el("line",{x1:20,x2:x1,y1:sy,y2:sy,stroke:"var(--fg)","stroke-width":1,"stroke-dasharray":"3 4",opacity:.5},svg);
  el("text",{x:20,y:top+10,class:"vl",fill:"var(--soil)"},svg,"TAIWAN");el("text",{x:20,y:sy+20,class:"vl",fill:"var(--water)"},svg,"ZERO-SHOT")})();

/* west africa */
(function(){const svg=document.getElementById("wa");svg.innerHTML="";const x0=200,x1=880,top=58,rh=26,lo=10,hi=52,X=w=>x0+(w-lo)/(hi-lo)*(x1-x0),n=D.wa.length,g=el("g",{class:"grid"},svg);
  el("rect",{x:X(34),y:top-8,width:X(37)-X(34),height:n*rh+8,fill:"var(--stain)",opacity:.16},svg);
  el("text",{x:X(35.5),y:top+n*rh+38,"text-anchor":"middle",class:"vl",fill:"var(--stain)"},svg,"wk 34–37");
  [10,20,30,40,50].forEach(t=>{el("line",{x1:X(t),x2:X(t),y1:top-8,y2:top+n*rh},g);el("text",{x:X(t),y:top+n*rh+20,"text-anchor":"middle",class:"ax"},svg,"wk "+t)});
  const lx=[x0,x0+190,x0+340];
  el("rect",{x:lx[0],y:18,width:26,height:10,rx:5,fill:"var(--water)",opacity:.35},svg);el("text",{x:lx[0]+34,y:28,class:"lbm"},svg,"soil saturated");
  el("circle",{cx:lx[1]+6,cy:23,r:6,fill:"var(--live)"},svg);el("text",{x:lx[1]+18,y:28,class:"lbm"},svg,"soil peak");
  el("rect",{x:lx[2],y:17,width:11,height:11,rx:2,fill:"var(--stain)"},svg);el("text",{x:lx[2]+18,y:28,class:"lbm"},svg,"rain peak");
  D.wa.forEach((r,i)=>{const y=top+i*rh+rh/2,row=el("g",{},svg);el("title",{},row,`${r.s}: soil peak week ${r.pk}, rain peak week ${r.rk}, saturated weeks ${r.a}–${r.b}`);
    el("text",{x:x0-14,y:y+4,"text-anchor":"end",class:"lb"},row,r.s);el("text",{x:x0-14,y:y+4,"text-anchor":"start",class:"ax",dx:-x0+30},row,"");
    el("rect",{x:X(r.a),y:y-6,width:X(r.b)-X(r.a),height:12,rx:6,fill:"var(--water)",opacity:.35},row);
    el("rect",{x:X(r.rk)-5,y:y-5,width:10,height:10,rx:2,fill:"var(--stain)"},row);el("circle",{cx:X(r.pk),cy:y,r:6,fill:"var(--live)"},row)});
  el("text",{x:20,y:top+8,class:"vl",fill:"var(--muted)"},svg,"↑ NORTH");el("text",{x:20,y:top+n*rh-4,class:"vl",fill:"var(--muted)"},svg,"↓ COAST")})();

return ()=>ctrl.abort();
}
