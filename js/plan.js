/* Shared by the website and the admin page: language, geometry and plan drawing. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],D=window.RK;
/* ---------- language: T() for text with numbers in it, speak() for everything else ---------- */
const KA=document.documentElement.lang=="kn",KN=KA?window.KN||{}:{},T=(s,v={})=>(KN[s]||s).replace(/\{(\w+)\}/g,(m,k)=>v[k]??m);
const speak=r=>{if(!KA)return;const w=document.createTreeWalker(r,4),q=[];while(w.nextNode())q.push(w.currentNode);
 q.forEach(n=>{if(n.parentNode.closest("script,style"))return;const t=n.data.replace(/\s+/g," ").trim();if(KN[t])n.data=n.data.replace(/\S[\s\S]*\S|\S/,()=>KN[t])});
 $$("[aria-label]",r).forEach(e=>{const t=e.getAttribute("aria-label");if(KN[t])e.setAttribute("aria-label",KN[t])})};
const pick=(o,k)=>KA&&o[k+"Kn"]||o[k];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),num=n=>Math.round(n).toLocaleString("en-IN");
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches,go=e=>e.scrollIntoView({behavior:calm?"auto":"smooth",block:"start"});
const arrow='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8.5 7H17v8.5"/></svg>';

/* ---------- geometry ---------- */
const FT=3.28084,rect=([x,y,w,h])=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const area=p=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0))/2;
const clip=(sub,B)=>{let out=sub;B.forEach((a,i)=>{const b=B[(i+1)%B.length],inp=out;out=[];
  const d=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
  inp.forEach((p,j)=>{const q=inp[(j+1)%inp.length],dp=d(p),dq=d(q);if(dp>=0)out.push(p);
    if((dp>=0)!==(dq>=0)){const t=dp/(dp-dq);out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])])}})});return out};
const mid=p=>{let A=0,x=0,y=0;p.forEach((a,i)=>{const b=p[(i+1)%p.length],c=a[0]*b[1]-b[0]*a[1];A+=c;x+=(a[0]+b[0])*c;y+=(a[1]+b[1])*c});return[x/(3*A),y/(3*A)]};
const pts=p=>p.map(a=>a.map(n=>+n.toFixed(1)).join()).join(" ");
const inPoly=(x,y,P)=>{let c=false;P.forEach((a,i)=>{const b=P[(i+1)%P.length];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c});return c};
const W={N:"North",S:"South",E:"East",W:"West"},faces=(f,low)=>{const a=[...f].map((c,i)=>T(i||low?W[c].toLowerCase():W[c]));return a[1]?T("{a} and {b}",{a:a[0],b:a[1]}):a[0]};
const along=(L,step,off)=>{const o=[];let d=step/2;for(let i=0;i<L.length-1;i++){const[a,b]=[L[i],L[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(;d<l;d+=step){const t=d/l,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;o.push([a[0]+t*(b[0]-a[0])+nx*off,a[1]+t*(b[1]-a[1])+ny*off])}d-=l}return o};

const K={
 road:{t:"Internal roads",d:"Every plot opens on to a proper road, wide enough for two vehicles to pass."},
 path:{t:"Footpaths",d:"Walking paths, 3 metres wide, along both edges of the green."},
 drain:{t:"Storm-water drains",d:"Drains run along the road edges and carry rain out of the layout, away from the plots."},
 park:{t:"Park",d:"Open green for everyone who lives here, with room for shade trees, a walk and children's play."},
 garden:{t:"Entrance garden",d:"A planted green beside the gate that keeps homes back from the approach road."},
 light:{t:"Street lights",d:"Lights along each road, so the layout is easy to walk after dark."},
 water:{t:"Water line",d:"A supply line under the roads, ready for a connection to each plot."},
 tree:{t:"Avenue trees",d:"Saplings along the roads to shade the street as homes come up."},
 community:{t:"Community space",d:"Ground kept aside for shared use, such as a hall or a place for functions."},
 utility:{t:"Water tank and power",d:"One corner for the overhead tank and transformer, kept away from the park."},
 gate:{t:"Entrance",d:"The single way into the layout."},
 power:{t:"220 kV power line",d:"A high-tension line crosses the site here. The survey keeps this whole stretch as park and buffer, so no house plots sit beneath it."}};

D.sites.forEach(s=>{s.en=s.name;s.name=KA?s.kn:s.name;s.district=pick(s,"district");s.line=pick(s,"line");s.sold=s.sold||[];s.hold=s.hold||[];
 if(s.survey){
  /* scan pixels to feet, then turned a quarter so the long side lies flat */
  const f=3.72,wide=()=>innerWidth>760;s.tf=wide()?([x,y])=>[(3500-y)/f,(x-300)/f]:([x,y])=>[(x-300)/f,(y-250)/f];s.wide=wide();
  s.list=s.plots.map(([n,p,m,face])=>{const w=(m[0]+m[2])/2,h=(m[1]+m[3])/2;return{n,raw:p,m,face,a:w*h*FT*FT,cut:Math.abs(m[0]-m[2])>.6||Math.abs(m[1]-m[3])>.6,label:`${Math.round(w*FT)}×${Math.round(h*FT)}`,road:{n:n==44||n==45?"Internal and village road":"Internal road",w:30}}});
  const k=s.list.reduce((t,p)=>t+p.a,0)/s.list.reduce((t,p)=>t+area(p.raw),0);s.total=area(s.boundary)*k;s.park=s.parks.reduce((t,p)=>t+area(p)*k,0);
  s.has=["road","drain","park","path","water","light","tree","power"];
 }else{
  s.list=[];let n=0;s.rows.forEach(b=>{const h=!!b.row;let[x,y]=b.row||b.col;b.sizes.forEach(f=>{
   const p=clip(rect(h?[x,y,f,b.depth]:[x,y,b.depth,f]),s.boundary),a=p.length>2?area(p):0;h?x+=f:y+=f;if(a<600)return;
   s.list.push({n:++n,p,a,face:b.face,road:s.roads[b.road],cut:a<f*b.depth-4,label:`${f}×${b.depth}`})})});
  s.total=area(s.boundary);s.park=s.areas.filter(a=>a.k=="park"||a.k=="garden").reduce((t,a)=>t+area(clip(rect(a.r),s.boundary)),0);
  s.has=["road","drain","park",...(s.areas.some(a=>a.k=="garden")?["garden"]:[]),"water","light","tree","community","utility"];
 }});

/* ---------- drawing ---------- */
const hit=(k,inner,c="")=>`<g class="hit ${c}" data-k="${k}" tabindex="0" role="button" aria-label="${K[k].t}">${inner}</g>`;
const state=(s,p)=>s.sold.includes(p.n)?"Sold out":s.hold.includes(p.n)?"On hold":s.updated?"Available":"";
const plotSvg=(s,p,poly,fs)=>{const[cx,cy]=mid(poly),st=state(s,p),tag=st=="Sold out"?T("SOLD"):st=="On hold"?T("HOLD"):"";
 return`<g class="hit pl${st=="Sold out"?" bk":st=="On hold"?" hl":""}" data-n="${p.n}" data-size="${p.cut?"odd":p.label}" tabindex="0" role="button" aria-label="${T("Plot {n}",p)}, ${T("{x} sq ft",{x:num(p.a)})}${st?", "+T(st):""}"><polygon points="${pts(poly)}"/><text x="${cx.toFixed(1)}" y="${(cy-(tag?2:0)).toFixed(1)}" class="pn" font-size="${fs}">${p.n}</text><text x="${cx.toFixed(1)}" y="${(cy+fs*.85).toFixed(1)}" class="${tag?"pt":"pd"}" font-size="${tag?fs*.88:fs*.66}">${tag?tag:p.cut&&!s.survey?num(p.a):p.label}</text></g>`};
const dots=(P,c,r,extra="")=>P.map(([x,y])=>`${extra?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${extra}" class="halo"/>`:""}<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`).join("");
const frame=(s,x0,y0,w,h,body,north)=>`<svg viewBox="${x0} ${y0} ${w} ${h}" class="plan" role="group" aria-label="${T("Layout plan of the {x} site",{x:s.name})}"><defs><clipPath id="c-${s.id}"><polygon points="${pts(s.B)}"/></clipPath></defs>${body}
 <g class="nth" transform="translate(${x0+w-20} ${y0+20})"><path d="M0-13 5 4 0 0-5 4z" transform="rotate(${north})"/><text x="${north?-15:0}" y="${north?4:15}">N</text></g><g class="sc" transform="translate(${x0+12} ${y0+h-8})"><path d="M0-4V0H100V-4M50-3V0"/><text x="106" y="1">100 ft</text></g></svg>`;

const drawSurvey=s=>{const Q=p=>p.map(s.tf),B=s.B=Q(s.boundary),xs=B.map(p=>p[0]),ys=B.map(p=>p[1]),pad=s.wide?26:22,x0=Math.min(...xs)-pad-14,y0=Math.min(...ys)-pad-4,w=Math.max(...xs)+pad-x0,h=Math.max(...ys)+pad+14-y0;
 const line=L=>`<polyline points="${pts(Q(L))}"/>`,P=s.list.map(p=>Q(p.raw));
 const free=([x,y])=>inPoly(x,y,B)&&!P.some(q=>inPoly(x,y,q));
 const lines=[s.spine,...s.cross].map(Q),lights=lines.flatMap(L=>along(L,66,11)).filter(free),trees=lines.flatMap(L=>along(L,34,-11)).filter(free);
 const parks=s.parks.map((q,i)=>{const p=Q(q),[cx,cy]=mid(p),tr=[];for(let k=0;k<(i?46:14);k++){const b=[Math.min(...p.map(a=>a[0])),Math.max(...p.map(a=>a[0])),Math.min(...p.map(a=>a[1])),Math.max(...p.map(a=>a[1]))],x=b[0]+5+(k*37.7)%(b[1]-b[0]-8),y=b[2]+5+(k*23.3)%(b[3]-b[2]-8);if(inPoly(x,y,p)&&Math.hypot((x-cx-(s.wide?24:0))/1.7,y-cy-(s.wide?0:23))>10)tr.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${3+k%3}" class="tr"/>`)}
  return`<polygon points="${pts(p)}"/>${tr.join("")}${i?`<text x="${cx+(s.wide?24:0)}" y="${cy+(s.wide?3:26)}" class="al" font-size="10">Park</text>`:""}`}).join("");
 const pw=Q(s.power),n=34,zz=Array.from({length:n+1},(_,i)=>{const t=i/n,dx=pw[1][0]-pw[0][0],dy=pw[1][1]-pw[0][1],l=Math.hypot(dx,dy),o=i%2?3:-3;return[pw[0][0]+dx*t-dy/l*o,pw[0][1]+dy*t+dx/l*o]});
 const vert=s.roadLabels.map(([x,y],i)=>{const[a,b]=s.tf([x,y]),sp=i<4||i==10,turn=s.wide?!sp:sp;return`<text x="${a}" y="${b}" class="rl" font-size="7.500"${turn?` transform="rotate(-90 ${a} ${b}) translate(0 2.500)"`:' dy="2.5"'}>${T("{x} ft road",{x:30})}</text>`}).join("");
 const g=s.tf(s.gate),ar=s.wide?`M${g[0]-28} ${g[1]}h20m-6-6 6 6-6 6`:`M${g[0]} ${g[1]+28}v-20m-6 6 6-6 6 6`,q=Q([[580,3350],[722,3350],[722,3420],[580,3420]]);
 return frame(s,x0,y0,w,h,`<g clip-path="url(#c-${s.id})">${hit("road",`<polygon points="${pts(B)}"/><g class="dash">${[s.spine,...s.cross].map(line).join("")}</g>`,"rd")}
  <g class="lay water hit" data-k="water">${[s.spine,...s.cross].map(L=>`<polyline points="${pts(Q(L).map(([x,y])=>s.wide?[x,y+5]:[x+5,y]))}"/>`).join("")}</g><g class="lay drain hit" data-k="drain">${s.blocks.map(b=>`<polygon points="${pts(Q(b))}"/>`).join("")}</g>
  ${hit("path",s.paths.map(p=>`<polygon points="${pts(Q(p))}"/>`).join(""),"fp")}${hit("park",parks,"ar park")}</g>
  ${s.list.map((p,i)=>plotSvg(s,p,P[i],10)).join("")}<g class="lay light hit" data-k="light">${dots(lights,"",1.8,4.5)}</g><g class="lay tree hit" data-k="tree">${dots(trees,"",3.4)}</g>${vert}
  <polygon points="${pts(B)}" class="wall"/>${hit("power",`<polyline points="${pts(zz)}" class="fat"/><polyline points="${pts(zz)}"/>`,"pw")}${hit("gate",`<polygon points="${pts(q)}" class="fat"/><path d="${ar}"/>`,"gt")}`,s.wide?90:0)};

const drawGrid=s=>{const B=s.B=s.boundary,xs=B.map(p=>p[0]),ys=B.map(p=>p[1]),x0=Math.min(...xs)-34,y0=Math.min(...ys)-26,w=Math.max(...xs)+34-x0,h=Math.max(...ys)+36-y0,R=s.roads.map(r=>r.r);
 const inRoad=(x,y,i)=>R.some((r,j)=>j!==i&&x>r[0]&&x<r[0]+r[2]&&y>r[1]&&y<r[1]+r[3]),ok=(x,y,i)=>!inRoad(x,y,i)&&inPoly(x,y,B);
 let drains="",water="",dash="",lights=[],trees=[];
 R.forEach((r,i)=>{const hz=r[2]>r[3],L=hz?r[2]:r[3],wd=hz?r[3]:r[2],P=(t,o)=>hz?[r[0]+t,r[1]+o]:[r[0]+o,r[1]+t];
  const seg=o=>{let out="",st=null;for(let t=0;t<=L;t+=2){const[x,y]=P(t,o),f=!inRoad(x,y,i);if(f&&st===null)st=t;if((!f||t+2>L)&&st!==null){if(t-st>6)out+=`<polyline points="${pts([P(st,o),P(t,o)])}"/>`;st=null}}return out};
  drains+=seg(2)+seg(wd-2);dash+=seg(wd/2);water+=`<polyline points="${pts([P(0,wd*.32),P(L,wd*.32)])}"/>`;
  for(let t=30;t<L-8;t+=62){const p=P(t,7);if(ok(...p,i))lights.push(p)}for(let t=48;t<L-8;t+=31){const p=P(t,wd-7);if(ok(...p,i))trees.push(p)}});
 const areas=s.areas.map(a=>{const p=clip(rect(a.r),B),[cx,cy]=mid(p),[x,y,aw,ah]=a.r;let deco="";const green=a.k=="park"||a.k=="garden";
  if(a.k=="park")deco=`<polygon points="${pts(clip(rect([x+9,y+9,aw-18,ah-18]),B))}" class="walk"/>`;
  if(green)for(let i=0;i<aw*ah/640;i++){const tx=x+14+(i*47.3)%(aw-26),ty=y+14+(i*29.7)%(ah-26);if(inPoly(tx,ty,p)&&Math.hypot((tx-cx)/2.6,ty-cy)>11)deco+=`<circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="${4+i%3}" class="tr"/>`}
  if(a.k=="utility")deco=`<circle cx="${cx}" cy="${cy-9}" r="8" class="tank"/><circle cx="${cx}" cy="${cy-9}" r="4" class="tank"/>`;
  return hit(a.k,`<polygon points="${pts(p)}"/>${deco}<text x="${cx}" y="${cy+(a.k=="utility"?11:3)}" class="al" font-size="${green?10:8}">${{park:"Park",garden:"Garden",community:"Community",utility:"Water, power"}[a.k]}</text>`,"ar "+a.k)}).join("");
 const[gx,gy]=s.gate,dn=gy>300,gr=dn?[gx-23,gy-4,46,8]:[gx-4,gy-23,8,46];
 return frame(s,x0,y0,w,h,`<polygon points="${pts(B)}" class="ground"/>${areas}<g clip-path="url(#c-${s.id})">${hit("road",R.map(r=>`<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}"/>`).join("")+`<g class="dash">${dash}</g>`,"rd")}<g class="lay water hit" data-k="water">${water}</g><g class="lay drain hit thin" data-k="drain">${drains}</g></g>
  ${s.list.map(p=>plotSvg(s,p,p.p,10.5)).join("")}<g class="lay light hit" data-k="light">${dots(lights,"",2,5)}</g><g class="lay tree hit" data-k="tree">${dots(trees,"",4)}</g>
  ${s.roadLabels.map(([x,y,v])=>`<text x="${x}" y="${y}" class="rl" font-size="8"${v?` transform="rotate(-90 ${x} ${y}) translate(0 3)"`:' dy="3"'}>${T("{x} ft road",{x:s.id=="mahalingpur"&&!v?40:30})}</text>`).join("")}<polygon points="${pts(B)}" class="wall"/>
  ${hit("gate",`<rect x="${gr[0]}" y="${gr[1]}" width="${gr[2]}" height="${gr[3]}" rx="2"/><path d="${dn?`M${gx} ${gy+27}v-18m-5 5 5-5 5 5`:`M${gx-27} ${gy}h18m-5-5 5 5-5 5`}"/>`,"gt")}`,0)};
const draw=s=>s.survey?drawSurvey(s):drawGrid(s);

const thumb=s=>{const f=p=>s.survey?p.map(([x,y])=>[(3500-y)/3.72,(x-300)/3.72]):p,b=f(s.boundary),xs=b.map(p=>p[0]),ys=b.map(p=>p[1]),G=s.survey?s.parks.map(f):s.areas.filter(a=>a.k=="park").map(a=>clip(rect(a.r),s.boundary));
 return`<svg viewBox="${Math.min(...xs)-6} ${Math.min(...ys)-6} ${Math.max(...xs)-Math.min(...xs)+12} ${Math.max(...ys)-Math.min(...ys)+12}" class="mini" aria-hidden="true"><polygon points="${pts(b)}"/>${s.list.map(p=>`<polygon points="${pts(f(p.raw||p.p))}"/>`).join("")}${G.map(g=>`<polygon points="${pts(g)}" class="g"/>`).join("")}</svg>`};
const prod=z=>z.split("×").reduce((x,y)=>x*y),sizes=s=>[...new Set(s.list.filter(p=>!p.cut).map(p=>p.label))].sort((a,b)=>prod(a)-prod(b));
const dir=s=>`https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lon}`,acres=s=>T("{x} acres",{x:(s.total/43560).toFixed(1)}),sq=n=>T("{x} sq ft",{x:num(n)}),ft=x=>T("{x} ft",{x}),plots=s=>T("{n} plots",{n:s.list.length});

/* ---------- plot status: js/data.js holds the starting lists; changes saved on the admin page replace them ---------- */
const useStatus=x=>{if(!x||!x.sites)return false;D.sites.forEach(s=>{const v=x.sites[s.id];if(v){s.sold=v.sold;s.hold=v.hold;s.updated=x.at}});return true};
const day=(d,o)=>new Date(d.length>10?d:d+"T00:00").toLocaleDateString(KA?"kn-IN-u-nu-latn":"en-IN",o);
const legend=s=>{const c=k=>s.list.filter(p=>state(s,p)==k).length;if(!s.updated&&!c("Sold out")&&!c("On hold"))return"";
 return`<p class="legend">${[["ok","Available"],["hl","On hold"],["bk","Sold out"]].filter(x=>c(x[1])).map(x=>`<span class="st ${x[0]}">${T(x[1])} ${c(x[1])}</span>`).join("")}${s.updated?`<span>${T("Updated {x}",{x:day(s.updated,{day:"numeric",month:"long",year:"numeric"})})}</span>`:""}</p>`};
