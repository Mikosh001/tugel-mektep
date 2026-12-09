export const DAYS = ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11"];
export const TODAY = DAYS[1];
export const STUDENT = "ayaru";
export const ROLES = ["student", "teacher", "parent"];
export const MARKS = ["present", "absent", "late", "excused"];
export const names = {student:"Айару", teacher:"Дана апай", parent:"Айарудың ата-анасы"};

export function seed() {
  const roster = [
    {id:STUDENT, name:"Айару"}, {id:"ali", name:"Әли"},
    {id:"aruzhan", name:"Аружан"}, {id:"madi", name:"Мәди"}
  ];
  const times = [["08:30","09:15"],["09:25","10:10"],["10:30","11:15"],["11:25","12:10"],["12:20","13:05"]];
  const courses = {
    history:["Қазақстан тарихы","205","Айнұр апай"], math:["Математика","208","Дана апай"],
    geo:["География","204","Арман ағай"], kaz:["Қазақ тілі","210","Гүлнәр апай"],
    bio:["Биология","214","Айсұлу апай"], it:["Информатика","301","Мақсат ағай"],
    lit:["Қазақ әдебиеті","210","Гүлнәр апай"], art:["Көркем еңбек","104","Дина апай"]
  };
  const days = [["kaz","math","it","bio","art"],["history","math","geo","kaz","bio"],
    ["math","kaz","bio","it","lit"],["geo","math","history","art","kaz"],["it","bio","math","lit","geo"]];
  const lessons = days.flatMap((items,d)=>items.map((course,i)=>{
    const [subject,room,teacher] = courses[course];
    const change = d===1 && i===2;
    return {id:DAYS[d]+"-"+i,day:DAYS[d],subject,teacher,start:times[i][0],end:times[i][1],
      room:change?"312":room,previous:change?{room:"204",start:times[i][0],end:times[i][1],teacher}:null};
  }));
  const marks = {};
  for (const lesson of lessons.filter(x=>x.day<TODAY || (x.day===TODAY && x.end<="10:15"))) {
    marks[lesson.id] = Object.fromEntries(roster.map(p=>[p.id,"present"]));
  }
  marks[TODAY+"-1"] = {ayaru:"absent",ali:"present",aruzhan:"present",madi:"late"};
  return {roster,lessons,marks,requests:[],log:[],applied:[],
    mail:[{id:"expo",title:"Жоба көрмесі",body:"Жұма күні сыныптың жоба көрмесі өтеді. Оқушы жұмыс түрін таңдайды, ата-ана қатысуын растайды.",author:"Дана апай",
      due:"2026-12-11T14:00",options:["Постер","Тәжірибе"],needsParent:true,
      answers:{ali:{choice:"Постер",parent:"yes"},aruzhan:{choice:"Тәжірибе",parent:"yes"}}}],
    tasks:[
      {id:"m1",subject:"Математика",title:"№ 214–216 есептерді шығару",minutes:25,due:DAYS[2],done:{}},
      {id:"h1",subject:"Қазақстан тарихы",title:"Ұлы Жібек жолының картасын толтыру",minutes:20,due:DAYS[2],done:{}},
      {id:"b1",subject:"Биология",title:"Жапырақтың құрылысын белгілеу",minutes:15,due:DAYS[3],done:{}}
    ]};
}

export function project(state, role, version) {
  const teacher = role==="teacher";
  const one = map => teacher ? map : Object.fromEntries(Object.entries(map || {}).filter(([key])=>key===STUDENT));
  return {role,version,day:TODAY, roster:teacher?state.roster:state.roster.filter(p=>p.id===STUDENT),
    lessons:state.lessons,marks:Object.fromEntries(Object.entries(state.marks).map(([id,m])=>[id,one(m)])),
    requests:state.requests.filter(r=>teacher || r.student===STUDENT),
    mail:state.mail.map(m=>({...m,answers:one(m.answers)})),
    tasks:state.tasks.map(t=>({...t,done:one(t.done)})),
    log:state.log.filter(e=>teacher || !e.student || e.student===STUDENT).slice(0,20)};
}