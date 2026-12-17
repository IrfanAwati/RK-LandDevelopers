{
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
const plotInfo=(s,p)=>{const st=state(s,p),r=[["Status",st?`<span class="st ${st=="Sold out"?"bk":st=="On hold"?"hl":"ok"}">${T(st)}</span>`:T("Ask us")]];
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
/* saved status: redraw the open plan in place when something changed */
const repaint=()=>{const s=D.sites.find(s=>s.id==open);if(!s)return;const on=$(".pl.on",stage),old=$(".legend",stage),P=$(".plan",stage),N=document.createElement("div");N.innerHTML=draw(s);speak(N);
 $$(".pl",N).forEach(g=>{const o=$(`.pl[data-n="${g.dataset.n}"]`,P),k=["on","dim"].filter(k=>o.classList.contains(k));o.replaceWith(g);g.classList.add(...k)});
 if(old)old.replaceWith(...[]);$(".bar",stage).insertAdjacentHTML("afterend",legend(s));speak(stage);
 if(on)show(plotInfo(s,s.list.find(p=>p.n==on.dataset.n)))};
let seen="";const refresh=()=>fetch("/api/status").then(r=>r.ok?r.json():null).then(x=>{if(x&&x.at!=seen&&useStatus(x)){seen=x.at;repaint()}}).catch(()=>{});
refresh();document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});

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
