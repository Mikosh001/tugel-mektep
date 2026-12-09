import { DAYS, MARKS, STUDENT, names } from "./class-data.mjs";

export class InputError extends Error {
  constructor(message,status=400) { super(message); this.status=status; }
}
function valid(value, message) { if(!value) throw new InputError(message); }
function str(value,max,min=1) {
  valid(typeof value==="string" && value.trim().length>=min && value.trim().length<=max,"Өрістерді тексеріңіз.");
  return value.trim();
}
function one(list,val) { valid(list.includes(val),"Мәнді тізімнен таңдаңыз."); return val; }
function find(items,id) {
  const item=items.find(i=>i.id===id); if(!item) throw new InputError("Жазба табылмады.",404); return item;
}
function allow(roles,role) { if(!roles.includes(role)) throw new InputError("Бұл әрекетке кабинет құқығы жетпейді.",403); }
const roles = {lesson:["teacher"],mark:["teacher"],review:["teacher"],request:["student","parent"],
  publish:["teacher"],respond:["student","parent"],task:["teacher"],complete:["student"],note:["student","parent"],reply:["teacher"]};
const clock = /^([01]\d|2[0-3]):[0-5]\d$/;
export function applyAction(s,role,a) {
  if(!a || !Object.hasOwn(roles,a.type)) throw new InputError("Әрекет танылмады.");
  allow(roles[a.type],role);
  const id=()=>crypto.randomUUID();
  const stamp=new Date().toISOString();
  const event=(text,student)=>s.log.unshift({id:id(),text,student:student||null,at:stamp,by:names[role]});
  switch(a.type){
    case "lesson": {
      const l=find(s.lessons,a.id), room=str(a.room,24), teacher=str(a.teacher,55);
      valid(clock.test(a.start)&&clock.test(a.end)&&a.start<a.end,"Сабақ уақытын дұрыс жазыңыз.");
      valid(!s.lessons.some(c=>c.id!==l.id&&c.day===l.day&&a.start<c.end&&a.end>c.start),"Бұл уақыт басқа сабақпен қабаттасады.");
      if(l.room===room&&l.teacher===teacher&&l.start===a.start&&l.end===a.end) break;
      l.previous={room:l.room,start:l.start,end:l.end,teacher:l.teacher};
      Object.assign(l,{room,teacher,start:a.start,end:a.end});
      event(l.subject+" сабағының кестесі жаңарды."); break;
    }
    case "mark": {
      const l=find(s.lessons,a.lesson), pupil=find(s.roster,a.student);
      const marks=s.marks[l.id] ||= {}; marks[pupil.id]=one(MARKS,a.mark);
      event(l.subject+" сабағының қатысу белгісі жаңарды.",pupil.id); break;
    }
    case "request": {
      const l=find(s.lessons,a.lesson), current=s.marks[l.id]?.[STUDENT];
      valid(current,"Бұл сабаққа мұғалім әлі белгі қойған жоқ.");
      const requested=one(MARKS,a.mark);
      valid(current!==requested,"Жаңа белгіні таңдаңыз.");
      valid(!s.requests.some(r=>r.lesson===l.id&&r.student===STUDENT&&r.status==="pending"),"Сұрау мұғалімге жіберілген.");
      s.requests.unshift({id:id(),lesson:l.id,student:STUDENT,previous:current,requested,reason:str(a.reason,450),from:names[role],at:stamp,status:"pending"});
      event("Қатысу белгісін түзету сұралды.",STUDENT); break;
    }
    case "review": {
      const r=find(s.requests,a.id); valid(r.status==="pending","Өтініш қаралып қойған.");
      const accept=one(["approved","declined"],a.decision)==="approved";
      r.reply=str(a.reply||"",450,accept?0:1); r.status=accept?"approved":"declined"; r.closed=stamp;
      if(accept) (s.marks[r.lesson] ||= {})[r.student]=r.requested;
      event(accept?"Мұғалім түзетуді растады.":"Мұғалім түзету сұрауына жауап берді.",r.student); break;
    }
    case "publish": {
      const title=str(a.title,90), body=str(a.body,1200);
      valid(typeof a.due==="string"&&DAYS.includes(a.due.slice(0,10))&&a.due[10]==="T"&&clock.test(a.due.slice(11)),"Үлгі аптасынан мерзім таңдаңыз.");
      valid(Array.isArray(a.options)&&a.options.length<=4,"Жауап нұсқаларын тексеріңіз.");
      const options=a.options.map(v=>str(v,50)); valid(options.length!==1&&new Set(options).size===options.length,"Екі бөлек нұсқа беріңіз.");
      valid(s.mail.length<180,"Үлгі сыныптағы хат саны шегіне жетті.");
      s.mail.unshift({id:id(),title,body,due:a.due,options,needsParent:!!a.needsParent,author:names[role],answers:{}});
      event("Жаңа хабар: "+title);break;
    }
    case "respond": {
      const m=find(s.mail,a.id);const ans=m.answers[STUDENT] ||= {};
      if(role==="parent"){valid(m.needsParent,"Бұл хабар ата-ананың жауабын қажет етпейді.");ans.parent=one(["yes","no"],a.answer);}
      else ans.choice=one(m.options.length?m.options:["Оқыдым"],a.answer);
      break;
    }
    case "note": {
      const title=str(a.title,90),body=str(a.body,1000);
      valid(s.mail.length<180,"Үлгі сыныптағы хат саны шегіне жетті.");
      s.mail.unshift({id:id(),privateTo:STUDENT,title,body,fromRole:role,author:names[role],at:stamp,options:[],answers:{},reply:""});
      event("Мұғалімге хат жіберілді.",STUDENT);break;
    }
    case "reply": {
      const m=find(s.mail,a.id);valid(m.privateTo,"Жеке хатты таңдаңыз.");
      m.reply=str(a.body,1000);m.replyAt=stamp;event("Мұғалім жеке хатқа жауап берді.",STUDENT);break;
    }
    case "task": {
      const data={subject:str(a.subject,65),title:str(a.title,130),minutes:Number(a.minutes),due:one(DAYS.slice(1),a.due)};
      valid(Number.isInteger(data.minutes)&&data.minutes>=1&&data.minutes<=180,"Ұзақтығы 1–180 минут болуы керек.");
      if(a.id) Object.assign(find(s.tasks,a.id),data);
      else { valid(s.tasks.length<200,"Үлгі сыныптағы тапсырма саны шегіне жетті."); s.tasks.push({id:id(),...data,done:{}}); }
      event("Кешкі жоспар жаңарды: "+data.subject);break;
    }
    case "complete": {
      const t=find(s.tasks,a.id);valid(typeof a.done==="boolean","Тапсырма күйін таңдаңыз.");t.done[STUDENT]=a.done;break;
    }
  }
  s.log=s.log.slice(0,90);
}