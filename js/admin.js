/* Admin page: log in, tap plots, choose their status. Every change is saved at once. */
{
const login=$("#login"),app=$("#app"),stage=$("#stage"),msg=$("#msg"),words={available:"available",hold:"on hold",sold:"sold"};
let site=D.sites[0],chosen=new Set(),undo=null,busy=false;
const call=async(url,opt={})=>{const r=await fetch(url,{...opt,headers:opt.body?{"Content-Type":"application/json"}:{}}),d=await r.json().catch(()=>({error:"server"}));if(!r.ok)throw Error(d.error||"server");return d};
const why={password:"That password is not right. Try again.",wait:"Too many wrong tries. Wait 10 minutes, then try again.",setup:"The login is not set up yet. Add ADMIN_PASSWORD (8 characters or more) in the Vercel project, then redeploy.",storage:"The change was not saved, because the storage did not answer. Check that the Blob store is connected in Vercel, then try again.",login:"Your login has ended. Log in again."};
const setup=m=>(m||[]).map(k=>({password:"The password is not set up: ADMIN_PASSWORD was not found.",short:"ADMIN_PASSWORD is too short. Use 8 characters or more.",storage:"The storage is not connected: no Blob store was found."})[k]).concat(m&&m.length?"Fix this in the Vercel project, then redeploy.":[]).join(" ");
const reason=e=>why[e.message]||"The website did not answer. Check your internet and try again.";
const names=a=>(a.length>1?"Plots ":"Plot ")+(a.length>6?a.slice(0,6).join(", ")+" and "+(a.length-6)+" more":a.join(", "));
const statusOf=n=>site.sold.includes(n)?"sold":site.hold.includes(n)?"hold":"available";

const say=(t,kind="")=>{msg.className=kind;msg.textContent=t};
const prompt2=()=>{const a=[...chosen].sort((x,y)=>x-y);say(a.length?names(a)+" selected":"No plots selected");$$(".acts button").forEach(b=>b.disabled=busy||!a.length)};
const paint=()=>{
 stage.dataset.site=site.id;
 $("#pick-site").innerHTML=D.sites.map(s=>`<button class="pill" data-site-id="${s.id}" aria-pressed="${s==site}">${esc(s.name)}</button>`).join("");
 $("#sum").innerHTML=legend(site);$("#plan").innerHTML=draw(site);
 $$("#plan [data-k]").forEach(e=>{e.removeAttribute("tabindex");e.removeAttribute("role")});
 $$("#plan .pl").forEach(g=>{const on=chosen.has(+g.dataset.n);g.classList.toggle("on",on);g.setAttribute("aria-pressed",on)})};

const save=async(changes,done)=>{
 busy=true;prompt2();say("Saving…");
 const back=changes.map(c=>({...c,to:statusOf(c.plot)}));
 try{
  const base=Object.fromEntries(D.sites.map(s=>[s.id,{sold:s.sold,hold:s.hold}]));
  useStatus(await call("/api/status",{method:"POST",body:JSON.stringify({changes,base})}));
  chosen.clear();busy=false;paint();prompt2();say(done+" ","ok");
  if(undo!==false){undo=back;const b=document.createElement("button");b.className="back";b.textContent="Undo";b.onclick=()=>{const u=undo;undo=false;save(u,"Undone.")};msg.append(b)}else undo=null;
 }catch(e){undo=null;busy=false;prompt2();if(e.message=="login")return door(reason(e));say(reason(e),"err")}};

$("#pick-site").addEventListener("click",e=>{const b=e.target.closest("[data-site-id]");if(!b||busy)return;site=D.sites.find(s=>s.id==b.dataset.siteId);chosen.clear();paint();prompt2()});
const tap=e=>{const g=e.target.closest(".pl");if(!g||busy)return;const n=+g.dataset.n;chosen.has(n)?chosen.delete(n):chosen.add(n);g.classList.toggle("on",chosen.has(n));g.setAttribute("aria-pressed",chosen.has(n));prompt2()};
stage.addEventListener("click",tap);stage.addEventListener("keydown",e=>{if(e.key=="Enter"||e.key==" "){if(e.target.closest(".pl"))e.preventDefault();tap(e)}});
$(".acts").addEventListener("click",e=>{const to=e.target.dataset.to;if(!to||!chosen.size)return;const a=[...chosen].sort((x,y)=>x-y);
 save(a.map(plot=>({site:site.id,plot,to})),`Saved. ${names(a)} in ${site.name} ${a.length>1?"are":"is"} now ${words[to]}.`)});

const door=t=>{app.hidden=true;login.hidden=false;$("#le").textContent=t||"";$("#pw").value="";$("#pw").focus()};
const enter=async()=>{let bad="";try{useStatus(await call("/api/status?fresh"))}catch(e){if(e.message=="login")return door(reason(e));bad=reason(e)}
 login.hidden=true;app.hidden=false;paint();prompt2();if(bad)say(bad.replace("The change was not saved, because the","The"),"err")};
$("#lf").addEventListener("submit",async e=>{e.preventDefault();const b=$("#lf button");b.disabled=true;$("#le").textContent="";try{await call("/api/login",{method:"POST",body:JSON.stringify({password:$("#pw").value})});$("#pw").value="";await enter()}catch(x){door(reason(x))}b.disabled=false});
$("#out").addEventListener("click",async()=>{try{await call("/api/login",{method:"DELETE"});chosen.clear();door()}catch(e){say(reason(e),"err")}});
call("/api/login").then(x=>x.signedIn?enter():door(setup(x.missing))).catch(e=>door(reason(e)));
}
