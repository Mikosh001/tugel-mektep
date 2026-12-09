import {seed,project,ROLES} from "./class-data.mjs";
import {applyAction,InputError} from "./class-actions.mjs";
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"private, no-store","Vary":"Authorization"}});
const empty=()=>new Response(null,{status:204,headers:{"Cache-Control":"private, no-store","Vary":"Authorization"}});
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
const makeToken=()=>hex(crypto.getRandomValues(new Uint8Array(24)));
const hash=async token=>hex(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token))));
async function readBody(req){
  if(!req.headers.get("content-type")?.includes("application/json")) throw new InputError("JSON пішімі қажет.",415);
  const raw=await req.text();if(raw.length>7000) throw new InputError("Мәтін тым ұзын.",413);
  try{return JSON.parse(raw);}catch{throw new InputError("Сұрау пішімі жарамсыз.");}
}
export async function classroomApi(req,binding){
  try{
    if(!binding) return json({error:"Деректер қоры қолжетімсіз."},503);
    const db=typeof binding.withSession==="function"?binding.withSession("first-primary"):binding;
    const url=new URL(req.url), op=url.pathname.split("/").filter(Boolean).at(-1);
    if(op==="class"&&req.method==="POST"){
      const classroom=crypto.randomUUID(), tokens=Object.fromEntries(ROLES.map(r=>[r,makeToken()]));
      const hashes=await Promise.all(ROLES.map(r=>hash(tokens[r])));
      await db.batch([db.prepare("INSERT INTO classrooms (id,version,data) VALUES (?,1,?)").bind(classroom,JSON.stringify(seed())),
        ...ROLES.map((r,i)=>db.prepare("INSERT INTO sessions (token_hash,classroom,role) VALUES (?,?,?)").bind(hashes[i],classroom,r))]);
      return json({classroom,tokens},201);
    }
    if(!["state","action"].includes(op))return json({error:"Бет табылмады."},404);
    const token=req.headers.get("authorization")?.replace(/^Bearer /,"");
    if(!token||!/^[a-f0-9]{48}$/.test(token))throw new InputError("Кабинет сілтемесін қайта ашыңыз.",401);
    const key=await hash(token);
    const session=await db.prepare("SELECT s.role AS role, s.classroom AS classroom, c.version AS version FROM sessions s JOIN classrooms c ON c.id=s.classroom WHERE s.token_hash=?").bind(key).first();
    if(!session)throw new InputError("Кабинет сілтемесі табылмады.",401);
    const get=()=>db.prepare("SELECT version,data FROM classrooms WHERE id=?").bind(session.classroom).first();
    if(op==="state"&&req.method==="GET"){
      if(url.searchParams.get("since")===String(session.version))return empty();
      const row=await get();return json(project(JSON.parse(row.data),session.role,row.version));
    }
    if(op!=="action"||req.method!=="POST")return json({error:"Әдіс қолжетімсіз."},405);
    const a=await readBody(req);
    if(!a||typeof a.key!=="string"||!/^[a-zA-Z0-9-]{12,80}$/.test(a.key))throw new InputError("Сұрау кілті жарамсыз.");
    for(let attempt=0;attempt<8;attempt++){
      const row=await get(), state=JSON.parse(row.data);
      const marker=session.role+"/"+a.key;
      if(state.applied.includes(marker))return json(project(state,session.role,row.version));
      applyAction(state,session.role,a);
      state.applied=[marker,...state.applied.slice(0,159)];
      const res=await db.prepare("UPDATE classrooms SET data=?,version=version+1 WHERE id=? AND version=?").bind(JSON.stringify(state),session.classroom,row.version).run();
      if(res.meta.changes===1)return json(project(state,session.role,row.version+1));
    }
    return json({error:"Бірнеше өзгеріс қатар түсті. Қайта сақтаңыз."},409);
  }catch(e){
    if(e instanceof InputError)return json({error:e.message},e.status);
    console.error("classroom API",e instanceof Error?e.message:"unknown error");
    return json({error:"Серверге қосылу мүмкін болмады. Қайта көріңіз."},503);
  }
}