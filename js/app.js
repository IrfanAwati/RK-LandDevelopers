{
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

D.sites.forEach(s=>{s.en=s.name;s.name=KA?s.kn:s.name;s.district=pick(s,"district");s.line=pick(s,"line");if(new URLSearchParams(location.search).has("demo")&&s.demo)Object.assign(s,s.demo);s.sold=s.sold||[];s.hold=s.hold||[];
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
const state=(s,p)=>s.sold.includes(p.n)?"Sold out":s.hold.includes(p.n)?"Booked":s.updated?"Available":"";
const plotSvg=(s,p,poly,fs)=>{const[cx,cy]=mid(poly),st=state(s,p),tag=st=="Sold out"?T("SOLD"):st=="Booked"?T("BOOKED"):"";
 return`<g class="hit pl${st=="Sold out"?" bk":st=="Booked"?" hl":""}" data-n="${p.n}" data-size="${p.cut?"odd":p.label}" tabindex="0" role="button" aria-label="${T("Plot {n}",p)}, ${T("{x} sq ft",{x:num(p.a)})}${st?", "+T(st):""}"><polygon points="${pts(poly)}"/><text x="${cx.toFixed(1)}" y="${(cy-(tag?2:0)).toFixed(1)}" class="pn" font-size="${fs}">${p.n}</text><text x="${cx.toFixed(1)}" y="${(cy+fs*.85).toFixed(1)}" class="${tag?"pt":"pd"}" font-size="${tag?fs*(st=="Booked"?.74:.88):fs*.66}">${tag?tag:p.cut&&!s.survey?num(p.a):p.label}</text></g>`};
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

/* ---------- hero cards and tabs ---------- */
$("#cards").innerHTML=D.sites.map(s=>`<a class="card" href="#${s.id}" data-open="${s.id}">${thumb(s)}<span><b>${esc(s.name)}</b><small>${plots(s)}</small></span></a>`).join("");
const tabs=$("#tabs"),stage=$("#stage");let open=null,zoom=1;
tabs.innerHTML=D.sites.map((s,i)=>`<button class="tab" id="t-${s.id}" style="--n:${KA?s.knw:s.name.length}" data-open="${s.id}" aria-expanded="false" aria-controls="stage"><span class="line">${esc(s.line)}</span><span class="name">${esc(s.name)}</span><img src="${s.photo}" alt="" loading="lazy"><span class="lft"><em lang="${KA?"en":"kn"}">${KA?s.en:s.kn}</em><span>${esc(s.district)}</span><span class="pill go cta"><span class="o">Open the layout</span><span class="c">Close the layout</span></span></span><span class="chips"><i>${plots(s)}</i><i>${acres(s)}</i><i>${s.survey?"Surveyed":"Illustrative plan"}</i></span></button>`).join("");

const dl=r=>`<dl>${r.map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join("")}</dl>`,chips=k=>`<ul class="am">${k.map(k=>`<li><button data-am="${k}">${K[k].t}</button></li>`).join("")}</ul>`;
const range=s=>{const a=s.list.map(p=>p.a);return T("{a} to {b} sq ft",{a:num(Math.min(...a)),b:num(Math.max(...a))})};
const overview=s=>`<div><h3>${esc(s.name)}</h3><p class="where">${esc(s.district)}</p>${dl([["Plots",s.list.length],["Land",T("About {x}",{x:acres(s)})],["Plot areas",range(s)],["Open green",sq(s.park)]])}</div><div><h4>What is in this layout</h4>${chips(s.has)}<p class="act"><a class="pill go" href="${dir(s)}" target="_blank" rel="noopener">Get directions</a></p></div>`;
const back='<button class="back" data-back>Back to site overview</button>';
/* every plot has its own address, such as #mudhol-12; ?lang=kn opens it in Kannada */
const linkTo=(s,p)=>location.origin+location.pathname+(KA?"?lang=kn":"")+"#"+s.id+"-"+p.n;
const shareUrl=(s,p)=>"https://wa.me/?text="+encodeURIComponent(T("Plot {n}, {site}: {area} sq ft, road on the {face}.",{n:p.n,site:s.name,area:num(p.a),face:faces(p.face,1)})+(s.survey?"":" "+T("This layout is illustrative until its survey is ready."))+"\n"+T("R.K. Land Developers")+"\n"+linkTo(s,p));
/* length of each side in metres, grouped by the way it faces; a cut corner can give one direction two sides */
const sides=P=>{const g={North:[],East:[],South:[],West:[]};P.forEach((a,i)=>{const b=P[(i+1)%P.length],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)/FT;if(l>.1)g[Math.abs(dx)>=Math.abs(dy)?(dx>0?"North":"South"):(dy>0?"East":"West")].push(l.toFixed(2))});
 return Object.keys(g).filter(d=>g[d].length).map(d=>T("{d} {x} m",{d:T(d),x:g[d].join(" + ")})).join("<br>")};
const plotInfo=(s,p)=>{const st=state(s,p),r=[["Status",st?`<span class="st ${st=="Sold out"?"bk":st=="Booked"?"hl":"ok"}">${T(st)}</span>`:T("Ask us")]];
 if(s.survey)r.push(["Surveyed sides",["North","East","South","West"].map((d,i)=>T("{d} {x} m",{d:T(d),x:p.m[i].toFixed(2)})).join("<br>")],["In feet",T("About {x}",{x:ft(p.label)})]);else r.push(["Planned sides",sides(p.p)],["In feet",p.cut?T("Odd shape, within {x} ft",{x:p.label}):ft(p.label)]);
 r.push(["In guntas",(p.a/1089).toFixed(2)],["Road side",p.face.length>1?T("{x} (corner)",{x:faces(p.face)}):faces(p.face)],["Opens on to",T(p.road.n)+", "+(s.survey?T("9 m (30 ft)"):ft(p.road.w))]);
 return`<div>${back}<h3>${T("Plot {n}",p)}</h3><p class="where">${esc(s.name)}, ${esc(s.district)}</p><p class="big">${num(p.a)} <small>sq ft</small></p>${st=="Sold out"?"":`<p class="act"><button class="pill go" data-ask="${p.n}">Ask about this plot</button></p>`}<div class="share"><h4>Show this plot to your family</h4><a class="pill" href="${esc(shareUrl(s,p))}" target="_blank" rel="noopener">Send on WhatsApp</a><button class="pill" data-copy="${p.n}">Copy link</button></div></div><div>${dl(r)}<h4>At the plot edge</h4>${chips(["road","drain","water","light"])}</div>`};
const amInfo=(s,k)=>{const r=({road:()=>[["Width",s.survey?"9 metres (30 ft)":[...new Set(s.roads.map(r=>r.w))].sort((a,b)=>b-a).map((w,i,a)=>a.length>1?T("{a} ft and {b} ft",{a:a[0],b:a[1]}):ft(w))[0]]],park:()=>[["Area",sq(s.survey?s.park:s.areas.filter(a=>a.k=="park").reduce((t,a)=>t+area(clip(rect(a.r),s.boundary)),0))]],path:()=>[["Width","3 metres (10 ft)"]],power:()=>[["Buffer marked on the survey","17.5 m each side"]],gate:()=>s.survey?[["From","The 10 m village road, south side"]]:[]}[k]||(()=>[]))();
 return`<div>${back}<h3>${K[k].t}</h3><p class="where">${T("{x} site",{x:esc(s.name)})}</p></div><div><p>${K[k].d}</p>${dl(r)}</div>`};

const show=(html,moved)=>{const i=$("#info");i.innerHTML=html;speak(i);i.scrollTop=0;if(moved)i.scrollIntoView({behavior:calm?"auto":"smooth",block:"nearest"})};
const clear=()=>$$(".on",stage).forEach(e=>e.classList.remove("on"));
const pickAm=(s,k)=>{clear();const P=$(".plan",stage);P.classList.remove("no-"+k);const t=$(`[data-layer="${k}"]`,stage);if(t)t.setAttribute("aria-pressed","true");$$(`[data-k="${k}"]`,P).forEach(e=>e.classList.add("on"));show(amInfo(s,k),true)};
const addr=h=>history.replaceState(null,"",location.pathname+location.search+(h?"#"+h:""));
const pickPlot=(s,n)=>{clear();addr(s.id+"-"+n);$(`[data-n="${n}"]`,stage).classList.add("on");show(plotInfo(s,s.list.find(p=>p.n==n)),true)};
const legend=s=>{const c=k=>s.list.filter(p=>state(s,p)==k).length;if(!s.updated&&!c("Sold out")&&!c("Booked"))return"";
 return`<p class="legend">${[["ok","Available"],["hl","Booked"],["bk","Sold out"]].filter(x=>c(x[1])).map(x=>`<span class="st ${x[0]}">${T(x[1])} ${c(x[1])}</span>`).join("")}${s.updated?`<span>${T("Updated {x}",{x:day(s.updated,{day:"numeric",month:"long",year:"numeric"})})}</span>`:""}</p>`};
const day=(d,o)=>new Date(d+"T00:00").toLocaleDateString(KA?"kn-IN-u-nu-latn":"en-IN",o);
const openSite=(id,scroll)=>{const s=D.sites.find(s=>s.id==id);open=s?id:null;zoom=1;
 $$(".tab").forEach(t=>{const on=t.dataset.open==id;t.classList.toggle("is",on);t.setAttribute("aria-expanded",on)});tabs.classList.toggle("has",!!s);
 addr(s?id:"");if(!s){stage.classList.remove("open");stage.inert=true;return}
 stage.inert=false;stage.dataset.site=id;$('#t-'+id).after(stage);
 stage.firstElementChild.innerHTML=`<div class="bar"><label for="size">Plot size <select id="size"><option value="">All sizes</option>${sizes(s).map(z=>`<option value="${z}">${ft(z)}</option>`).join("")}${s.list.some(p=>p.cut)?'<option value="odd">Odd shapes</option>':""}</select></label>
 <div class="layers" role="group" aria-label="Show on plan">${[["drain","Drains"],["water","Water"],["light","Lights"],["tree","Trees"]].map(l=>`<button data-layer="${l[0]}" aria-pressed="true">${l[1]}</button>`).join("")}</div>
 <div class="zoom"><button data-z="-1" aria-label="Zoom out">−</button><button data-z="1" aria-label="Zoom in">+</button></div></div>${legend(s)}
 <div class="work"><div class="paper"><div class="scrl" tabindex="0" aria-label="Plan, scrolls when zoomed">${draw(s)}</div></div><aside id="info" aria-live="polite"></aside></div>
 <p class="note">${s.survey?"Tap any plot, road, path or park for its details. Plot numbers, shapes and sides are traced from the 2026-27 survey drawing; pieces 7 and 16 are the park. Drains, water line, lights and trees are drawn for illustration. Please rely on the signed survey copy for any purchase.":"Tap any plot, road, drain or park for its details. This layout is illustrative until the survey drawing is ready, so plot numbers and sizes will change."}</p>`;
 speak(stage);show(overview(s));stage.classList.add("open");if(scroll)setTimeout(()=>go($('#t-'+id)),60)};
document.addEventListener("click",e=>{const o=e.target.closest("[data-open]");if(!o)return;e.preventDefault();const id=o.dataset.open;openSite(o.classList.contains("tab")&&open==id?null:id,true)});
stage.addEventListener("click",e=>{const s=D.sites.find(s=>s.id==open),c=q=>e.target.closest(q);if(!s)return;let t;
 if(t=c("[data-n]"))pickPlot(s,+t.dataset.n);else if(t=c("[data-k]"))pickAm(s,t.dataset.k);else if(t=c("[data-am]"))pickAm(s,t.dataset.am);
 else if(c("[data-back]")){clear();show(overview(s))}
 else if(t=c("[data-layer]")){const on=t.getAttribute("aria-pressed")!="true";t.setAttribute("aria-pressed",on);$(".plan",stage).classList.toggle("no-"+t.dataset.layer,!on)}
 else if(t=c("[data-z]")){const w=$(".scrl",stage),r=(w.scrollLeft+w.clientWidth/2)/w.scrollWidth,q=(w.scrollTop+w.clientHeight/2)/w.scrollHeight;zoom=Math.min(3,Math.max(1,zoom+.5*t.dataset.z));$(".plan",stage).style.setProperty("--z",zoom);$(".plan",stage).classList.toggle("zoomed",zoom>1);w.scrollLeft=r*w.scrollWidth-w.clientWidth/2;w.scrollTop=q*w.scrollHeight-w.clientHeight/2}
 else if(t=c("[data-ask]")){$("#f-site").value=s.name;$("#f-note").value=T("I would like to know more about plot {n} ({area} sq ft).",{n:t.dataset.ask,area:num(s.list.find(p=>p.n==t.dataset.ask).a)});go($("#visit"))}
 else if(t=c("[data-copy]")){const u=linkTo(s,{n:t.dataset.copy}),ok=()=>{t.textContent=T("Link copied")};navigator.clipboard?navigator.clipboard.writeText(u).then(ok,()=>prompt(T("Copy link"),u)):prompt(T("Copy link"),u)}});
stage.addEventListener("keydown",e=>{const t=e.target.closest(".hit");if(t&&(e.key=="Enter"||e.key==" ")){e.preventDefault();t.dispatchEvent(new MouseEvent("click",{bubbles:true}))}});
stage.addEventListener("change",e=>{if(e.target.id!="size")return;const v=e.target.value;$$(".pl",stage).forEach(p=>p.classList.toggle("dim",!!v&&p.dataset.size!=v))});
const follow=()=>{const[,id,n]=location.hash.match(/^#([a-z]+)(?:-(\d+))?$/)||[],s=D.sites.find(s=>s.id==id);if(!s)return;const p=n&&s.list.find(p=>p.n==n);openSite(id,!p);if(!p)return;pickPlot(s,p.n);
 setTimeout(()=>{const w=$(".scrl",stage),g=$(`[data-n="${p.n}"]`,stage).getBoundingClientRect(),b=w.getBoundingClientRect();w.scrollTop+=g.top-b.top-b.height/2;go($(innerWidth<960?"#info":".work",stage))},900)};
addEventListener("hashchange",follow);stage.inert=true;setTimeout(follow);

/* ---------- day and night ---------- */
const root=document.documentElement,vb=$("#view"),sync=()=>{const n=root.dataset.view=="night";vb.setAttribute("aria-checked",n);$("span",vb).textContent=T(n?"Night":"Day")};
vb.addEventListener("click",()=>{root.dataset.view=root.dataset.view=="night"?"day":"night";try{localStorage.setItem("view",root.dataset.view)}catch(e){}sync()});sync();

const lb=$("#lang");lb.textContent=KA?"English":"ಕನ್ನಡ";lb.lang=KA?"en":"kn";
lb.addEventListener("click",()=>{try{localStorage.setItem("lang",KA?"en":"kn")}catch(e){}const u=new URL(location.href);u.searchParams.set("lang",KA?"en":"kn");history.replaceState(null,"",u);location.reload()});

/* ---------- why us: dots on the picture point to the list ---------- */
const mark2=k=>$$("#why [data-w]").forEach(e=>e.classList.toggle("on",e.dataset.w==k));
$$("#why [data-w]").forEach(e=>{e.addEventListener("pointerenter",()=>mark2(e.dataset.w));e.addEventListener("focus",()=>mark2(e.dataset.w))});
$$(".dot").forEach(d=>d.addEventListener("click",()=>{mark2(d.dataset.w);$(`.pts [data-w=${d.dataset.w}]`).scrollIntoView({behavior:calm?"auto":"smooth",block:"nearest"})}));
$("#advice").href=`https://wa.me/${D.whatsapp}?text=${encodeURIComponent(T("Hello R.K. Land Developers, I would like your advice on which site and plot would suit me."))}`;

/* ---------- before and after ---------- */
const ba=$("#ba"),rg=$("#range"),set=()=>ba.style.setProperty("--x",rg.value+"%");rg.addEventListener("input",set);set();

/* ---------- steps ---------- */
const steps=[["Find the land","images/survey.jpg","We look where others drive past","Idle, uneven ground is our starting point. We study its access, slope and soil before anything else."],
["Survey and plan","images/layout.jpg","Roads first, plots second","We place the roads and the park, then measure the plots around them. That way no plot is left without a proper road."],
["Build the basics","images/building.jpg","The work you will never have to redo","Levelling, roads, kerbs and drains come before the plots are handed over, because they are hard to add once homes stand."],
["Hand over your plot","images/plot.jpg","The next chapter is yours","You receive a measured plot with its corners marked. What you build on it, and when, is up to you."]];
const sl=$("#steps"),step=i=>{$$("button",sl).forEach((b,j)=>b.setAttribute("aria-pressed",i==j));$("#sp").innerHTML=`<img src="${steps[i][1]}" alt="${T(steps[i][2])}"><p><b>${T(steps[i][2])}</b></p><p>${T(steps[i][3])}</p>`};
sl.innerHTML=steps.map((s,i)=>`<li><button data-i="${i}">${s[0]}<span class="ring">${arrow}</span></button></li>`).join("");sl.addEventListener("click",e=>{const b=e.target.closest("button");if(b)step(+b.dataset.i)});step(1);

/* ---------- map ---------- */
const O={...D.office,lines:pick(D.office,"lines")},places=[...D.sites,{id:"office",name:T("Our office"),district:T("Jamkhandi"),lat:O.lat,lon:O.lon,office:1}],ml=$("#mlist");
ml.innerHTML=places.map(s=>`<li><button data-fly="${s.id}">${s.office?'<img class="lg" src="images/favicon.png" alt="">':`<img src="${s.photo}" alt="" loading="lazy">`}<span><b>${esc(s.name)}</b><small>${esc(s.district)}</small></span></button></li>`).join("");
if(window.L){const m=L.map("map",{scrollWheelZoom:false}),B=L.latLngBounds(places.map(s=>[s.lat,s.lon])),fit=()=>m.fitBounds(B,{padding:[60,60]});fit();
 const st=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,className:"osm",attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(m),
 sa=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:18,attribution:"Imagery &copy; Esri, Maxar, Earthstar Geographics"});
 L.control.layers({[T("Street")]:st,[T("Satellite")]:sa},null,{collapsed:false}).addTo(m);const mk={};
 places.forEach(s=>{mk[s.id]=L.marker([s.lat,s.lon],{title:s.name,icon:L.divIcon({className:"pin"+(s.office?" off":"")+(s.id=="mahalingpur"?" lf":""),html:`<svg viewBox="0 0 40 50" aria-hidden="true"><path d="M20 49C8 34 2 28 2 19a18 18 0 0 1 36 0c0 9-6 15-18 30z"/><circle cx="20" cy="19" r="7"/></svg><b>${esc(s.name)}</b>`,iconSize:[40,50],iconAnchor:[20,49],popupAnchor:[0,-46]})}).addTo(m)
  .bindPopup(s.office?`<b>${T("Our office")}</b><br>${O.lines.map(esc).join("<br>")}<br><a href="${dir(s)}" target="_blank" rel="noopener">${T("Directions")}</a>`:`<img src="${s.photo}" alt=""><b>${esc(s.name)}</b><br>${T("{n} plots, about {x}",{n:s.list.length,x:acres(s)})}<br><a href="#${s.id}" data-open="${s.id}">${T("Open the layout")}</a> <a href="${dir(s)}" target="_blank" rel="noopener">${T("Directions")}</a>`,{minWidth:190})});
 const mark=b=>$$("button",ml).forEach(x=>x.setAttribute("aria-pressed",x==b));
 ml.addEventListener("click",e=>{const b=e.target.closest("[data-fly]");if(!b)return;const s=places.find(s=>s.id==b.dataset.fly);mark(b);calm?m.setView([s.lat,s.lon],14):m.flyTo([s.lat,s.lon],14,{duration:1.4});mk[s.id].openPopup()});
 $("#all").addEventListener("click",()=>{m.closePopup();fit();mark()})}
else $("#map").innerHTML='<p class="nomap">The map could not load. Use the directions link in each layout above.</p>';

/* ---------- enquiry ---------- */
$("#f-site").innerHTML='<option value="">Not sure yet</option>'+D.sites.map(s=>`<option>${esc(s.name)}</option>`).join("");
const now=new Date();$("#f-date").min=[now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,"0")).join("-");
$("#form").addEventListener("submit",e=>{e.preventDefault();const v=i=>$(i).value.trim(),d=v("#f-date")&&day(v("#f-date"),{weekday:"long",day:"numeric",month:"long"});
 const t=[T("Hello R.K. Land Developers, I am {name}.",{name:v("#f-name")}),v("#f-site")?T("I would like to visit the {site} site.",{site:v("#f-site")}):T("I would like to visit one of your sites."),d&&T("Day: {d}.",{d}),v("#f-note")].filter(Boolean).join(" ");
 const a=document.createElement("a");a.href=`https://wa.me/${D.whatsapp}?text=${encodeURIComponent(t)}`;a.target="_blank";a.rel="noopener";a.click();$("#msg").textContent=T("WhatsApp is opening with your message. Press send there to finish.")});

/* ---------- people ---------- */
const tel=p=>{const d=p.replace(/\D/g,"");return"tel:+"+(d.length==10?"91":"")+d};
D.people.forEach(p=>p.name=pick(p,"name"));
$("#people").innerHTML=D.people.map(p=>`<li><img src="images/people/${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy"><div><b>${esc(p.name)}</b><a class="pill go" href="${tel(p.phone)}"><span class="cl">Call</span>${esc(p.phone)}</a></div></li>`).join("");
$("#office").innerHTML=O.lines.map(esc).join("<br>");$("#odir").href=dir(O);
$("#reach").innerHTML=D.people.map(p=>`<p>${esc(p.name)}: <a href="${tel(p.phone)}">${esc(p.phone)}</a></p>`).join("");
const social=[["WhatsApp",D.whatsappChannel||"https://wa.me/"+D.whatsapp,'<path d="M3.5 20.5 4.8 16A8.700 8.700 0 1 1 8 19.200z"/><path d="M9 8.300c-.8 2.700 3.600 7.200 6.600 6.500l.5-1.900-2-.9-.9 1c-1.200-.5-2-1.300-2.500-2.500l1-.9-.9-2z"/>'],
["Instagram",D.instagram,'<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M16.900 7.100h.01"/>']].filter(x=>x[1]);
$$(".social").forEach(e=>{e.innerHTML=social.map(x=>`<a class="pill" href="${esc(x[1])}" target="_blank" rel="noopener"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${x[2]}</svg>${x[0]}</a>`).join("")});
$("#yr").textContent=now.getFullYear();
document.title=T(document.title);speak(document.body);document.documentElement.classList.add("ready");
}
