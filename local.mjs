import http from "node:http";
import {DatabaseSync} from "node:sqlite";
import {readFile, mkdir, readdir} from "node:fs/promises";
import {resolve,dirname,extname,sep} from "node:path";
import {fileURLToPath} from "node:url";
import {networkInterfaces} from "node:os";
import {spawn} from "node:child_process";
import {classroomApi} from "./lib/class-api.mjs";
import {landing} from "./public/tugel/landing.js";
const root=dirname(fileURLToPath(import.meta.url)),pub=resolve(root,"public");
const storage=process.env.TUGEL_DATA_DIR||resolve(root,"local-data");
await mkdir(storage,{recursive:true});
const sql=new DatabaseSync(resolve(storage,"tugel.sqlite"));
sql.exec("PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS local_migrations (name TEXT PRIMARY KEY)");
for(const name of (await readdir(resolve(root,"drizzle"))).filter(x=>x.endsWith(".sql")).sort()){
 if(sql.prepare("SELECT name FROM local_migrations WHERE name=?").get(name))continue;
 const script=await readFile(resolve(root,"drizzle",name),"utf8");sql.exec("BEGIN IMMEDIATE");
 try{sql.exec(script);sql.prepare("INSERT INTO local_migrations(name) VALUES (?)").run(name);sql.exec("COMMIT");}
 catch(e){sql.exec("ROLLBACK");throw e;}
}
const db={prepare(query){return {bind(...args){const st=sql.prepare(query);return {first:()=>st.get(...args),run:()=>({meta:{changes:st.run(...args).changes}})};}};},
 batch(statements){sql.exec("BEGIN IMMEDIATE");try{const rows=statements.map(s=>s.run());sql.exec("COMMIT");return rows;}catch(e){sql.exec("ROLLBACK");throw e;}}};
const mime={".js":"text/javascript; charset=utf-8",".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".svg":"image/svg+xml",".webp":"image/webp",".pdf":"application/pdf"};
const html='<!doctype html><html lang="kk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f7f8f4"><meta name="description" content="Түгел — Ақтаудағы үлгі сыныптың сабақ кестесі, қатысуы, мектеп хаттары және үй тапсырмалары."><title>Түгел — мектептің цифрлық порталы</title><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/tugel/style.css"></head><body><div id="tugel">'+landing()+'</div><div id="overlay"></div><div id="toast" role="status" aria-live="polite"></div><script type="module" src="/tugel/app.js"></script></body></html>';
const server=http.createServer(async(req,res)=>{
 try{
 const url=new URL(req.url,"http://localhost");
 if(url.pathname.startsWith("/api/tugel/")){
   let length=0;const chunks=[];
   for await(const chunk of req){length+=chunk.length;if(length>12288){res.writeHead(413);res.end();return;}chunks.push(chunk);}
   const body=chunks.length?Buffer.concat(chunks):undefined;
   const result=await classroomApi(new Request(url,{method:req.method,headers:req.headers,body}),db);
   res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()));return;
 }
 if(!["GET","HEAD"].includes(req.method)){res.writeHead(405);res.end();return;}
 if(url.pathname==="/"){res.writeHead(200,{"Content-Type":mime[".html"]});res.end(req.method==="HEAD"?"":html);return;}
 const target=resolve(pub,"."+decodeURIComponent(url.pathname));
 if(!target.startsWith(pub+sep)){res.writeHead(404);res.end();return;}
 const bytes=await readFile(target);res.writeHead(200,{"Content-Type":mime[extname(target)]||"application/octet-stream","X-Content-Type-Options":"nosniff"});res.end(req.method==="HEAD"?"":bytes);
 }catch(e){res.writeHead(e?.code==="ENOENT"||e?.code==="EISDIR"?404:500);res.end();}
});
const tcpPort=Number(process.env.PORT||4178), lan=process.argv.includes("--lan");
server.listen(tcpPort,lan?"0.0.0.0":"127.0.0.1",()=>{
 const port=server.address().port;
 const url="http://127.0.0.1:"+port+"/";console.log("Tugel: "+url);
 if(lan){for(const adapters of Object.values(networkInterfaces()))for(const a of adapters||[])if(a.family==="IPv4"&&!a.internal)console.log("LAN: http://"+a.address+":"+port+"/");}
 if(process.argv.includes("--open")&&process.platform==="win32")spawn("explorer.exe",[url],{detached:true,stdio:"ignore",windowsHide:true}).unref();
});
server.on("error",e=>{console.error("Tugel:",e.message);process.exitCode=1;});

