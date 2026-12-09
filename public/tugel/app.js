import {landing} from "./landing.js";
import {roleNames,services,icon,esc,days,dayText,eduQuiz} from "./shared.js";
import {shell,content,newView} from "./views.js";
import {publicPages,publicDialog,cabinetDialog} from "./dialogs.js";
import {staticApi} from "./local-api.js";

const root=document.querySelector("#tugel"),overlay=document.querySelector("#overlay"),toastEl=document.querySelector("#toast");
const kitKey="tugel.demo.v1", tokenKey="tugel.tab.v1";
function stored(store,key){try{return JSON.parse(store.getItem(key));}catch{return null;}}
function remember(store,key,value){try{store.setItem(key,JSON.stringify(value));}catch{/* This tab remains usable. */}}
let kit=stored(localStorage,kitKey),token=stored(sessionStorage,tokenKey)||"",data=null,view=newView(),area="",currentDialog=null,dialogArg=null;
let targetPage="today",afterEnter="",pollTimer,toastTimer,connection=true,entryBusy=false,sessionEpoch=0,fetched=false;
const owned=()=>kit&&Object.values(kit.tokens||{}).includes(token)?kit:null;
function notify(text){toastEl.classList.add("show");toastEl.textContent=text;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{toastEl.classList.remove("show");toastEl.textContent="";},3000);}
function status(ok){connection=ok;const el=document.querySelector("#network");if(el){el.classList.toggle("offline",!ok);el.innerHTML="<i></i>"+(ok?"Байланыс бар":"Қайта қосылуда");}}
async function api(op,options={},auth=token){
 if(location.hostname.endsWith("github.io")){
  const res=await staticApi(op,options,auth);
  if(res.status===204)return null;
  let body;try{body=await res.json();}catch{throw new Error("Серверге қосылу мүмкін болмады.");}
  if(!res.ok){const err=new Error(body.error||"Қате шықты.");err.status=res.status;throw err;}return body;
 }
 const headers={"Accept":"application/json",...(auth?{Authorization:"Bearer "+auth}:{}),...(options.body?{"Content-Type":"application/json"}:{})};
 const res=await fetch("/api/tugel/"+op,{...options,cache:"no-store",headers});
 if(res.status===204)return null;
 let body;try{body=await res.json();}catch{throw new Error("Серверге қосылу мүмкін болмады.");}
 if(!res.ok){const err=new Error(body.error||"Қате шықты.");err.status=res.status;throw err;}return body;
}
function closeModal(){const dlg=overlay.querySelector("dialog");if(dlg?.open)dlg.close();overlay.innerHTML="";currentDialog=null;dialogArg=null;}
function closeUserModal(){const hash=location.hash.slice(1);closeModal();if(publicPages.includes(hash))history.replaceState(null,"",location.pathname+location.search+"#home");}
function showDialog(id,arg){
 let pair;
 if(publicPages.includes(id))pair=publicDialog(id);
 else if(data)pair=cabinetDialog(id,data,view,id==="switch"?token:arg,owned());
 if(!pair)return;
 const previous=document.activeElement;closeModal();currentDialog=id;dialogArg=arg;
 overlay.innerHTML=`<dialog class="sheet" aria-labelledby="sheet-title"><header class="sheet-head"><h2 id="sheet-title">${esc(pair[0])}</h2><button class="icon-btn" data-dismiss aria-label="Жабу">${icon("close",18)}</button></header><div class="sheet-body">${pair[1]}<p id="modal-error" class="error" role="alert"></p></div></dialog>`;
 const dlg=overlay.firstElementChild;dlg.showModal();dlg.addEventListener("cancel",e=>{e.preventDefault();closeUserModal();previous?.focus?.();});
 dlg.addEventListener("click",e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeUserModal();}});
 if(id==="task")forecast();
}
function showError(error){const el=overlay.querySelector("form .error")||overlay.querySelector("#modal-error");if(el)el.textContent=error.message;else notify(error.message);}
function draw(force=false){
 if(!data)return;
 if(force||area!=="cab"){root.innerHTML=shell(data,view);area="cab";}
 for(const a of root.querySelectorAll("a[href^='#cab/']")){if(!a.closest("nav"))continue;const active=a.hash==="#cab/"+view.page;a.classList.toggle("on",active);if(active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");}
 const main=document.getElementById("cabmain");main.innerHTML=content(data,view);status(connection);
 document.title=({today:"Бүгін",...Object.fromEntries(services.map(s=>[s.id,s.name]))}[view.page]||"Кабинет")+" · Түгел";
 if(currentDialog==="task")forecast();
}
function receive(next){if(!next||data&&next.version<=data.version)return;data=next;draw();}
async function poll(){
 clearTimeout(pollTimer);if(!data||area!=="cab")return;const epoch=sessionEpoch,auth=token;
 try{const next=await api("state?since="+data.version,{},auth);if(epoch!==sessionEpoch||area!=="cab")return;receive(next);status(true);}
 catch{if(epoch===sessionEpoch)status(false);}
 if(epoch===sessionEpoch&&area==="cab")pollTimer=setTimeout(poll,document.hidden?3500:950);
}
async function openCabinet(nextToken,page="today"){
 sessionEpoch++;const epoch=sessionEpoch;clearTimeout(pollTimer);
 const next=await api("state",{},nextToken);if(epoch!==sessionEpoch)return;
 token=nextToken;remember(sessionStorage,tokenKey,token);data=next;view=newView();view.page=page;
 closeModal();history.replaceState(null,"",location.pathname+location.search+"#cab/"+page);status(true);draw(true);window.scrollTo(0,0);
 pollTimer=setTimeout(poll,750);if(afterEnter){const id=afterEnter;afterEnter="";showDialog(id);}
}
async function enter(role){
 if(entryBusy||!Object.hasOwn(roleNames,role))return;entryBusy=true;const btns=overlay.querySelectorAll("button[data-enter]");btns.forEach(b=>b.disabled=true);
 try{
   if(!kit?.tokens?.[role]){kit=await api("class",{method:"POST"},"");remember(localStorage,kitKey,kit);}
   await openCabinet(kit.tokens[role],targetPage);targetPage="today";
 }catch(e){if(e.status===401){kit=null;remember(localStorage,kitKey,null);}showError(e);}
 finally{entryBusy=false;btns.forEach(b=>b.disabled=false);}
}
const setPublic=()=>{clearTimeout(pollTimer);sessionEpoch++;if(area!=="public"&&(area||!root.querySelector(".public-header")))root.innerHTML=landing();area="public";document.title="Түгел — мектептің цифрлық порталы";};
async function route(){
 const hash=decodeURIComponent(location.hash.slice(1));
 if(hash==="main"||hash==="cabmain"){document.getElementById(hash)?.focus();return;}
 if(hash.startsWith("join/")){
   const t=hash.slice(5);setPublic();closeModal();
   try{await openCabinet(t);}catch(e){history.replaceState(null,"","#home");showDialog("roles");showError(e);}return;
 }
 if(hash.startsWith("cab/")){
   const p=hash.slice(4);const page=["today",...services.map(s=>s.id)].includes(p)?p:"today";
   if(!data||area!=="cab"){if(token){try{await openCabinet(token,page);return;}catch(e){showError(e);}}
     targetPage=page;setPublic();showDialog("roles");return;}
   closeModal();view.page=page;draw();window.scrollTo(0,0);return;
 }
 targetPage="today";setPublic();if(publicPages.includes(hash))showDialog(hash);else{closeModal();window.scrollTo(0,0);}
}
async function mutate(action,message,close=false){
 if(!token)return false;
 const auth=token,epoch=sessionEpoch;
 const key=action.key||((globalThis.crypto?.randomUUID?.()||("tugel-"+Date.now()+"-"+Math.random().toString(36).slice(2))));
 try{const next=await api("action",{method:"POST",body:JSON.stringify({...action,key})},auth);
 if(epoch!==sessionEpoch)return false;if(close)closeModal();receive(next);status(true);if(message)notify(message);return true;
 }catch(e){showError(e);return false;}
}
function forecast(){
 const f=overlay.querySelector("#action-form");if(!f||f.dataset.form!=="task")return;
 const n=Math.max(0,Number(f.elements.minutes.value)||0), due=f.elements.due.value;
 const list=days.slice(1).map(date=>({date,sum:data.tasks.filter(t=>t.id!==dialogArg&&t.due===date).reduce((a,t)=>a+t.minutes,0)}));
 const selected=list.find(x=>x.date===due);if(!selected)return;
 const after=selected.sum+n;
 f.querySelector("#forecast").innerHTML=`<div class="forecast"><strong>Сол күннің жүктемесі</strong><p>${selected.sum} + ${n} = <b>${after} мин</b></p><div class="forecast-days">${list.map(x=>`<button type="button" data-forecast="${x.date}" aria-pressed="${x.date===due}" class="${x.date===due?"active":""}"><small>${dayText(x.date)}</small><b>${x.sum+n} мин</b></button>`).join("")}</div></div>`;
}
async function copyLink(role,el){
 const t=owned()?.tokens?.[role]||token,url=new URL(location.href);url.hash="join/"+t;
 const area=document.querySelector("#copy-area");
 try{if(!navigator.clipboard)throw Error();await navigator.clipboard.writeText(url.href);area.textContent=roleNames[role]+" сілтемесі көшірілді.";el.focus();}
 catch{area.innerHTML='<label class="field"><span>Сілтемені көшіріңіз</span><input readonly></label>';const inp=area.querySelector("input");inp.value=url.href;inp.select();}
}
document.addEventListener("click",async e=>{
 const el=e.target.closest("button,a");if(!el)return;const ds=el.dataset;
 if(el.matches("a[href^='#']")&&!el.target&&el.hash===location.hash){e.preventDefault();route();return;}
 if("dismiss" in ds){closeUserModal();return;}
 if(ds.service){targetPage=ds.service;showDialog("roles");return;}
 if(ds.open){if(ds.open==="roles")targetPage="today";showDialog(ds.open);return;}
 if(ds.enter){await enter(ds.enter);return;}
 if(ds.contact){targetPage="mail";afterEnter="note";await enter("parent");return;}
 if(ds.copy){await copyLink(ds.copy,el);return;}
 if(!data)return;
 if(ds.day){view.day=ds.day;view.schedule=data.lessons.find(l=>l.day===view.day).id;draw();return;}
 if(ds.lesson){view.schedule=ds.lesson;draw();return;}
 if(ds.due){view.due=ds.due;draw();return;}
 if(ds.mail){view.mail=ds.mail;draw();return;}
 if(ds.filter){view.filter=ds.filter;view.mail=null;draw();return;}
 if(ds.forecast){overlay.querySelector("[name=due]").value=ds.forecast;forecast();return;}
 for(const [attr,id] of [["mark","mark"],["decline","decline"],["taskedit","task"]])if(ds[attr]){showDialog(id,ds[attr]);return;}
 if(ds.approve){el.disabled=true;await mutate({type:"review",id:ds.approve,decision:"approved",reply:""},"Қатысу белгісі түзетілді.");el.disabled=false;return;}
 if(ds.answer){el.disabled=true;await mutate({type:"respond",id:view.activeMail,answer:ds.answer},"Жауабыңыз сақталды.");el.disabled=false;return;}
 if(ds.taskdone){const t=data.tasks.find(x=>x.id===ds.taskdone);el.disabled=true;await mutate({type:"complete",id:t.id,done:!t.done.ayaru},"Кешкі жоспар жаңарды.");el.disabled=false;}
});
document.addEventListener("change",e=>{if(e.target.id==="att-lesson"){view.lesson=e.target.value;draw();}if(e.target.name==="due"&&e.target.closest("[data-form='task']"))forecast();});
document.addEventListener("input",e=>{if(e.target.closest("[data-form='task']")&&e.target.name==="minutes")forecast();});
document.addEventListener("submit",async e=>{
 const f=e.target;if(f.id==="quiz-form"){e.preventDefault();const fd=new FormData(f),correct=eduQuiz.filter((q,i)=>Number(fd.get("q"+i))===q.correct).length;f.querySelector("#quiz-score").innerHTML=`<div class="quiz-result"><strong>Нәтиже · ${correct}/3</strong>${eduQuiz.map((q,i)=>`<p>${i+1}. ${esc(q.why)}</p>`).join("")}</div>`;return;}
 if(f.id!=="action-form")return;e.preventDefault();const btn=f.querySelector("button[type=submit]");if(btn.disabled)return;btn.disabled=true;
 const fields=Object.fromEntries(new FormData(f)),type=f.dataset.form, id=dialogArg;
 const actions={lesson:()=>({...fields,type,id:view.schedule}),mark:()=>({...fields,type,lesson:view.lesson,student:id}),
 request:()=>({...fields,type,lesson:view.lesson}),decline:()=>({...fields,type:"review",id,decision:"declined"}),
 publish:()=>({...fields,type,needsParent:!!fields.needsParent,options:(fields.options||"").split(/\r?\n/).map(v=>v.trim()).filter(Boolean)}),
 note:()=>({...fields,type}),reply:()=>({...fields,type,id:view.activeMail}),task:()=>({...fields,type,id,minutes:Number(fields.minutes)})};
 if(!actions[type]){btn.disabled=false;return;}
 const act=actions[type]();const success=await mutate(act,({lesson:"Кесте жарияланды.",mark:"Қатысу белгісі сақталды.",request:"Сұрау мұғалімге жіберілді.",decline:"Жауап жіберілді.",publish:"Хабар жарияланды.",note:"Жеке хат жіберілді.",reply:"Жауап жіберілді.",task:"Тапсырма жарияланды."})[type],true);
 if(success&&type==="task"){view.due=act.due;draw();}
 if(success&&(type==="publish"||type==="note")){view.filter=type==="note"?"direct":"class";view.mail=data.mail[0].id;draw();}
 btn.disabled=false;
});
window.addEventListener("hashchange",route);window.addEventListener("online",()=>{if(area==="cab")poll();});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&area==="cab")poll();});
if(!fetched){fetched=true;route();}

