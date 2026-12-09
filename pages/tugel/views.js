import {icon,logo,services,serviceIcon,roleNames,esc as h,days,dayText,dateTime,dayNames,markNames,reqNames} from "./shared.js";
export const me="ayaru";
const subjects={student:"Айару · 7 «Ә»",teacher:"Дана апай · 7 «Ә»",parent:"Айару · 7 «Ә»"};
const nav=[{id:"today",name:"Бүгін"},...services];
const navIcon=id=>id==="today"?"home":serviceIcon(id);
const pill=(s,text)=>`<span class="pill ${s}">${h(text)}</span>`;
const mark=(value)=>pill(value||"unset",markNames[value||"unset"]);
const smallButton=(txt,attrs,ic)=>`<button class="btn outline small" ${attrs}>${ic?icon(ic,16):""}${h(txt)}</button>`;
const heading=(title,sub)=>`<header class="page-title"><h1>${h(title)}</h1><p>${h(sub)}</p></header>`;
const openPage=(id,txt)=>`<a class="text-link" href="#cab/${id}">${h(txt)}</a>`;
export function newView(){return {page:"today",day:days[1],lesson:days[1]+"-1",schedule:days[1]+"-2",due:days[2],mail:null,filter:"all"};}
export function shell(d,v){
 const navlink=(n,mobile=false)=>`<a href="#cab/${n.id}" ${v.page===n.id?'aria-current="page"':""} class="${v.page===n.id?"on":""}">${icon(navIcon(n.id),21)}<span>${mobile?({today:"Бүгін",attend:"Қатысу",mail:"Хаттар",schedule:"Кесте",plan:"Жоспар"}[n.id]):n.name}</span></a>`;
 return `<a class="skip" href="#cabmain">Негізгі мазмұнға өту</a><div class="cab-layout"><aside class="sidebar"><a href="#home" class="side-brand" aria-label="Түгел, басты бет">${logo()}</a>
 <span class="side-label">СЫНЫП КАБИНЕТІ</span><nav aria-label="Кабинет бөлімдері">${nav.map(n=>navlink(n)).join("")}</nav><div class="side-foot"><button data-open="switch">${icon("link",18)} Демо кабинеттер</button><a href="#home">${icon("exit",18)} Басты бет</a></div></aside>
 <div class="cab-content"><div class="cabbar"><a href="#home" class="mobile-brand" aria-label="Түгел, басты бет">${logo()}</a><span class="class-id">${icon("book",17)} 7 «Ә» сыныбы</span><div class="cab-tools"><span id="network" class="network" role="status"><i></i> Байланыс бар</span><button class="profile" data-open="switch"><span class="avatar">${icon(d.role,17)}</span>${roleNames[d.role]}${icon("down",14)}</button></div></div>
 <main id="cabmain" class="cab-main" tabindex="-1"></main><div class="cab-foot">Ақтау қаласы · №34 жалпы білім беретін мектеп · 7–11 желтоқсан 2026</div></div>
 <nav class="bottom-nav" aria-label="Телефон мәзірі">${nav.map(n=>navlink(n,true)).join("")}</nav></div>`;
}
function dayTabs(items,selected,attr){
 return `<div class="day-tabs" aria-label="Күнді таңдау">${items.map(d=>`<button data-${attr}="${d}" aria-pressed="${d===selected}" class="${d===selected?"active":""}"><span>${dayNames[days.indexOf(d)]}</span><strong>${dayText(d)}</strong></button>`).join("")}</div>`;
}
function nextLesson(d){
 const lessons=d.lessons.filter(l=>l.day===d.day).sort((a,b)=>a.start.localeCompare(b.start));
 return lessons.find(l=>l.end>"10:15")||lessons.at(-1);
}
function today(d){
 const t=d.role==="teacher", l=nextLesson(d), math=d.lessons.find(x=>x.id===d.day+"-1"), m=d.marks[math.id]?.[me];
 const r=d.requests.find(x=>x.lesson===math.id&&x.student===me), count=d.requests.filter(x=>x.status==="pending").length;
 const messages=d.mail, recent=messages[0], tasks=d.tasks.filter(t=>t.due===days[2]);
 const mins=tasks.reduce((sum,t)=>sum+t.minutes,0), done=tasks.filter(t=>t.done[me]).length;
 const title=d.role==="parent"?"Айарудың күні":t?"Сыныптың күні":"Бүгін";
 return `${heading(title,"Сейсенбі, 8 желтоқсан · "+subjects[d.role])}
 <section class="next-card"><div><span class="card-kicker">${icon("calendar",18)} Келесі сабақ</span><h2>${h(l.subject)}</h2><div class="next-meta"><span>${icon("time",18)} ${h(l.start)}–${h(l.end)}</span><span>${icon("pin",18)} ${h(l.room)}-кабинет</span></div>
 ${l.previous&&l.previous.room!==l.room?`<span class="change-note">Бұрын ${h(l.previous.room)}-кабинет</span>`:""}<a class="btn hero-link" href="#cab/schedule">Кестені ашу</a></div>
 <div class="room-art" aria-hidden="true"><i></i><i></i><i></i><b>${h(l.room)}</b></div></section>
 <div class="today-pair"><article class="white-card"><div class="card-top"><span class="icon-tile mint">${icon("attend")}</span>${openPage("attend","Ашу")}</div><h2>Сыныпта</h2><p class="card-line">${t?(count?pill("pending",count+" өтініш қаралуда"):pill("present","Қатысу журналы")):mark(m)}<span>${h(math.subject)}</span></p><p class="note">${t?"Қатысуды белгілеу және түзету өтініштерін қарау.":r?"Түзету сұрауы · "+reqNames[r.status]:"Сабақ белгісін көріп, қажет болса түзету сұраңыз."}</p></article>
 <article class="white-card"><div class="card-top"><span class="icon-tile apricot">${icon("mail")}</span>${openPage("mail","Ашу")}</div><h2>Бір хабар</h2><p class="card-line"><strong>${h(recent.title)}</strong></p><p class="note">${recent.privateTo?"Мұғаліммен хат алмасу":recent.needsParent?"Оқушының жауабы мен ата-ананың растауы":"Сыныпқа арналған хабар"}</p></article></div>
 <article class="plan-strip"><span class="icon-tile lilac">${icon("plan")}</span><div><h2>Кешкі жоспар</h2><p>Ертеңге ${tasks.length} тапсырма${t?"":" · Орындалды "+done+"/"+tasks.length}</p></div><span class="duration">${icon("time",17)} ${mins} мин</span>${openPage("plan","Жоспарды ашу")}</article>
 ${d.log.length?`<section class="activity"><h2>Соңғы өзгерістер</h2>${d.log.slice(0,3).map(x=>`<p>${icon("check",15)} ${h(x.text)}</p>`).join("")}</section>`:""}`;
}
function requests(d,id,teacher){
 const list=d.requests.filter(x=>x.lesson===id);
 return list.length?`<div class="request-list">${list.map(r=>`<article class="request"><div class="row"><strong>${h(d.roster.find(p=>p.id===r.student)?.name)}</strong>${pill(r.status,reqNames[r.status])}</div><p>${h(markNames[r.previous])} → <strong>${h(markNames[r.requested])}</strong></p><p class="body-text">${h(r.reason)}</p><small class="note">${h(r.from)}</small>${r.reply?`<p class="reply">Мұғалім · ${h(r.reply)}</p>`:""}${teacher&&r.status==="pending"?`<div class="actions"><button class="btn pine small" data-approve="${r.id}">${icon("check",15)} Түзетуді растау</button>${smallButton("Қайтару",`data-decline="${r.id}"`)}</div>`:""}</article>`).join("")}</div>`:'<p class="empty">Бұл сабақ бойынша түзету сұрауы жоқ.</p>';
}
function attend(d,v){
 const t=d.role==="teacher",l=d.lessons.find(x=>x.id===v.lesson), list=d.lessons.filter(x=>x.day===d.day);
 const marks=d.marks[l.id]||{}, mine=marks[me], pending=d.requests.some(x=>x.lesson===l.id&&x.student===me&&x.status==="pending");
 return `${heading("Сыныпта","Сабаққа қатысу және белгіні түзету")}
 <div class="toolbar"><label>Сабақ <select id="att-lesson">${list.map(x=>`<option value="${x.id}" ${x.id===l.id?"selected":""}>${h(x.start)} · ${h(x.subject)}</option>`).join("")}</select></label></div>
 <div class="two-panels"><section class="white-card"><span class="card-kicker">${icon("attend",18)} ${t?"Сынып журналы":"Қатысу белгісі"}</span><h2>${h(l.subject)}</h2><p class="note">8 желтоқсан · ${h(l.start)}–${h(l.end)}</p><div class="roster">
 ${d.roster.map(p=>`<div class="person-row"><span class="initial">${h(p.name[0])}</span><strong>${h(p.name)}</strong>${mark(marks[p.id])}${t?`<button class="icon-btn mini" aria-label="${h(p.name)} белгісін өзгерту" data-mark="${p.id}">${icon("edit",16)}</button>`:""}</div>`).join("")}</div>
 ${!t&&mine&&!pending?'<button class="btn outline" data-open="request">Түзету сұрау</button>':""}</section>
 <section class="white-card"><span class="card-kicker">${icon("chat",18)} Өтініштер</span><h2>Түзету сұраулары</h2>${requests(d,l.id,t)}</section></div>`;
}
function schedule(d,v){
 const list=d.lessons.filter(x=>x.day===v.day).sort((a,b)=>a.start.localeCompare(b.start));
 const l=list.find(x=>x.id===v.schedule)||list[0], previous=l.previous;
 return `${heading("Келесі сабақ","7 «Ә» сыныбының апталық сабақ кестесі")}${dayTabs(days,v.day,"day")}
 <div class="two-panels"><section class="white-card"><span class="card-kicker">${icon("calendar",18)} ${dayText(v.day)}</span><h2>Сабақ кестесі</h2><div class="list">${list.map(x=>`<button class="lesson-row ${x.id===l.id?"selected":""}" data-lesson="${x.id}" aria-pressed="${l.id===x.id}"><span>${h(x.start)}</span><strong>${h(x.subject)}</strong><span>${icon("pin",15)} ${h(x.room)}</span></button>`).join("")}</div></section>
 <section class="detail-card"><span class="card-kicker">${icon("book",18)} Таңдалған сабақ</span><h2>${h(l.subject)}</h2><p>${icon("time",17)} ${h(l.start)}–${h(l.end)}</p><p>${icon("teacher",17)} ${h(l.teacher)}</p><div class="room-compare">${previous&&previous.room!==l.room?`<div><small>Бұрын</small><strong class="old-room">${h(previous.room)}</strong></div>`:""}<div><small>Кабинет</small><strong>${h(l.room)}</strong></div></div>
 ${previous&&(previous.start!==l.start||previous.end!==l.end)?`<p class="note">Алдыңғы уақыты · ${h(previous.start)}–${h(previous.end)}</p>`:""}${d.role==="teacher"?'<button class="btn pine" data-open="lesson">Кестені өзгерту</button>':previous?pill("present","Кесте жаңартылды"):""}</section></div>`;
}
function mail(d,v){
 const teacher=d.role==="teacher", filter=v.filter||"all", list=d.mail.filter(m=>filter==="all"||(filter==="direct")===!!m.privateTo);
 const m=list.find(x=>x.id===v.mail)||list[0];v.activeMail=m?.id;
 const labels={all:"Барлығы",class:"Сыныпқа",direct:"Жеке хаттар"};
 return `${heading("Бір хабар","Сынып хабарлары, жауаптар және жеке өтініштер")}<div class="toolbar spread"><div class="filters">${Object.entries(labels).map(([k,val])=>`<button data-filter="${k}" class="${filter===k?"active":""}" aria-pressed="${filter===k}">${val}</button>`).join("")}</div><button class="btn pine" data-open="${teacher?"publish":"note"}">${icon("plus",17)} ${teacher?"Хабар жазу":"Мұғалімге жазу"}</button></div>
 <div class="two-panels mail-cols"><section class="white-card mail-list"><h2>Хаттар <span class="muted-count">${list.length}</span></h2>${list.length?list.map(x=>`<button class="message-item ${m.id===x.id?"selected":""}" data-mail="${x.id}"><span class="mail-type">${icon(x.privateTo?"chat":"mail",16)} ${x.privateTo?"Жеке хат":"Сынып хабары"}</span><strong>${h(x.title)}</strong><small>${x.privateTo?h(x.author):dateTime(x.due)}</small></button>`).join(""):'<p class="empty">Бұл бөлімде хат жоқ.</p>'}</section>
 <section class="white-card mail-detail">${m?mailDetail(d,m):'<h2>Хат таңдау</h2><p class="empty">Жаңа хатты жоғарыдағы батырмамен жазыңыз.</p>'}</section></div>`;
}
function mailDetail(d,m){
 const t=d.role==="teacher",ans=m.answers[me]||{};
 const top=`<span class="card-kicker">${icon(m.privateTo?"chat":"mail",18)} ${h(m.author)}</span><h2>${h(m.title)}</h2>${m.due?`<p class="note">Жауап мерзімі · ${dateTime(m.due)}</p>`:""}<p class="body-text letter-body">${h(m.body)}</p>`;
 if(m.privateTo)return top+(m.reply?`<div class="reply"><strong>Мұғалімнің жауабы</strong><p>${h(m.reply)}</p></div>`:'<p class="note">Мұғалімнің жауабы күтілуде.</p>')+(t?`<button class="btn outline" data-open="reply">${m.reply?"Жауапты өзгерту":"Жауап беру"}</button>`:"");
 if(t){
 const responses=Object.values(m.answers), voted=responses.filter(a=>a.choice).length,confirmed=responses.filter(a=>a.parent==="yes").length;
 return top+`<div class="mini-stats"><div><b>${voted}/${d.roster.length}</b><small>Оқушы жауап берді</small></div>${m.needsParent?`<div><b>${confirmed}/${d.roster.length}</b><small>Ата-ана растады</small></div>`:""}</div><div class="answer-list">${d.roster.map(p=>{const a=m.answers[p.id]||{};return `<div><strong>${h(p.name)}</strong><span>${h(a.choice||"Жауап күтілуде")}${m.needsParent?" · "+(a.parent==="yes"?"Расталды":a.parent==="no"?"Қатыспайды":"Растау күтілуде"):""}</span></div>`;}).join("")}</div>`;}
 const student=d.role==="student", opts=student?(m.options.length?m.options:["Оқыдым"]):(m.needsParent?["yes","no"]:[]);
 return top+`<div class="response-summary"><div><small>Айарудың жауабы</small><strong>${h(ans.choice||"Әлі жауап берген жоқ")}</strong></div>${m.needsParent?`<div><small>Ата-ананың жауабы</small><strong>${ans.parent==="yes"?"Қатысуын растады":ans.parent==="no"?"Қатыспайды":"Растау күтілуде"}</strong></div>`:""}</div>${opts.length?`<p class="field-title">${student?"Сіздің жауабыңыз":"Айарудың қатысуын растайсыз ба?"}</p><div class="actions">${opts.map(o=>`<button class="btn ${(student?ans.choice:ans.parent)===o?"pine":"outline"}" data-answer="${h(o)}" aria-pressed="${(student?ans.choice:ans.parent)===o}">${student?h(o):o==="yes"?"Қатысуын растаймын":"Қатыспайды"}</button>`).join("")}</div>`:""}`;
}
function plan(d,v){
 const list=d.tasks.filter(t=>t.due===v.due),total=list.reduce((s,t)=>s+t.minutes,0),done=list.filter(t=>t.done[me]).reduce((s,t)=>s+t.minutes,0),teacher=d.role==="teacher";
 return `${heading("Кешкі жоспар","Тапсыру күні бойынша үй тапсырмалары мен жүктеме")}${dayTabs(days.slice(1),v.due,"due")}
 <div class="plan-summary"><span class="icon-tile lilac">${icon("plan",25)}</span><div><strong>${dayText(v.due)}ға тапсырылатын жұмыс</strong><p>${list.length} тапсырма${teacher?" · Жалпы сынып жүктемесі":" · "+(total-done)+" минут қалды"}</p></div><b>${total} <small>мин</small></b></div>
 <section class="white-card"><div class="row"><h2>Үй тапсырмалары</h2>${teacher?'<button class="btn pine small" data-open="task">'+icon("plus",16)+' Тапсырма қосу</button>':""}</div><div class="task-list">${list.length?list.map(x=>`<article class="task-row">${d.role==="student"?`<button class="tick ${x.done[me]?"checked":""}" data-taskdone="${x.id}" role="checkbox" aria-checked="${!!x.done[me]}" aria-label="${h(x.title)} орындалды">${x.done[me]?icon("check",16):""}</button>`:`<span class="task-icon">${icon(x.done[me]&&!teacher?"check":"book",19)}</span>`}<div><strong>${h(x.title)}</strong><small>${h(x.subject)}${!teacher&&x.done[me]?" · Орындалды":""}</small></div><span class="task-min">${x.minutes} мин</span>${teacher?`<button class="icon-btn mini" aria-label="Тапсырманы өңдеу" data-taskedit="${x.id}">${icon("edit",16)}</button>`:""}</article>`).join(""):'<p class="empty">Бұл күнге тапсырма берілмеген.</p>'}</div></section>`;
}
export function content(d,v){return ({today,attend,mail,schedule,plan}[v.page]||today)(d,v);}

