const glyphs = {
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/>',
 attend:'<path d="M16 20v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-12 2 2 4-4"/><circle cx="10" cy="7.5" r="3.5"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m3 0h3"/>',
 plan:'<rect x="5" y="4" width="14" height="17" rx="3"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="m8.5 14 2.2 2.3 4.8-5"/>',
 pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/>',
 book:'<path d="M3 4c4-.7 6.2.1 9 2.2 2.8-2.1 5-2.9 9-2.2v15c-4-.6-6.3.1-9 2-2.7-1.9-5-2.6-9-2ZM12 6.2V21"/>',
 files:'<path d="M13 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8ZM13 2v6h6M8.5 12h7m-7 4h5"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8Zm-9 9 9 4.5 9-4.5m-18 5 9 4.5 9-4.5"/>',
 time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
 check:'<path d="m4.5 12 4.7 4.7L20 6.5"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>',
 student:'<path d="m2 9 10-5 10 5-10 5Zm4 2v5c3 3.5 9 3.5 12 0v-5m3-1v6"/>',
 teacher:'<rect x="3" y="3" width="18" height="13" rx="2"/><path d="M8 21l4-5 4 5m-4-5v5M7 8h4m3 3 3-3"/>',
 parent:'<circle cx="9" cy="7.5" r="3.5"/><path d="M2.5 20v-2a5 5 0 0 1 5-5H11a5 5 0 0 1 5 5v2m1-15a3.5 3.5 0 0 1 0 6m1 3a4 4 0 0 1 3 4v2"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',dots:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 link:'<path d="m10 13 4-4m-5 7-2 2a3.5 3.5 0 0 1-5-5l4-4a3.5 3.5 0 0 1 5-.2m2-1.8 2-2a3.5 3.5 0 0 1 5 5l-4 4a3.5 3.5 0 0 1-5 .2"/>',
 plus:'<path d="M12 5v14M5 12h14"/>', edit:'<path d="m4 16 11-11 4 4L8 20l-5 1ZM13 7l4 4"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>', bell:'<path d="M4 17h16c-2-2-2-4-2-8a6 6 0 0 0-12 0c0 4 0 6-2 8Zm5 3a3.4 3.4 0 0 0 6 0"/>',
 chat:'<path d="M21 11a8 8 0 0 1-8 8H8l-5 3 1.2-6A8.7 8.7 0 0 1 3 11a9 9 0 0 1 18 0Z"/>',
 signal:'<path d="M3 9a14 14 0 0 1 18 0M6 12a9 9 0 0 1 12 0m-9 3a4.5 4.5 0 0 1 6 0"/><circle cx="12" cy="18.5" r=".8"/>',
 door:'<path d="M3 21h18M6 21V4l12-1v18m-4-9h.3"/>', search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
 exit:'<path d="M10 4H5v16h5m5-12 4 4-4 4m-7-4h11"/>', leaf:'<path d="M20 3c1 11-3 16-10 15a6 6 0 0 1-5-8c2-5 10-3 15-7ZM4 21l10-11"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
 panel:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/>',
 user:'<circle cx="12" cy="8" r="3.5"/><path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2"/>',
 down:'<path d="m6 9 6 6 6-6"/>', phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>'
};
export const icon=(name,size=22)=>'<svg class="ico" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(glyphs[name]||"")+'</svg>';
export const logo=()=>'<span class="brand"><span class="tiles" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span>Түгел</span></span>';
export const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const services=[
 {id:"attend",name:"Сыныпта",desc:"Сабаққа қатысуды көру және қате белгіні түзету.",color:"mint"},
 {id:"mail",name:"Бір хабар",desc:"Мектеп хатын оқу, жауап беру және өтініш жіберу.",color:"apricot"},
 {id:"schedule",name:"Келесі сабақ",desc:"Сабақ уақытын, кабинет пен кесте өзгерісін білу.",color:"blue"},
 {id:"plan",name:"Кешкі жоспар",desc:"Үй тапсырмасын жоспарлау және жүктемені бөлісу.",color:"lilac"}
];
export const roleNames={student:"Оқушы",teacher:"Мұғалім",parent:"Ата-ана"};
export const serviceIcon=id=>id==="schedule"?"calendar":id;
export const days=["2026-12-07","2026-12-08","2026-12-09","2026-12-10","2026-12-11"];
export const dayNames=["Дүйсенбі","Сейсенбі","Сәрсенбі","Бейсенбі","Жұма"];
export const dayText=d=>Number(d?.slice(8,10))+" желтоқсан";
export const dateTime=d=>dayText(d)+" · "+String(d||"").slice(11,16);
export const markNames={present:"Қатысты",absent:"Қатыспады",late:"Кешікті",excused:"Себепті",unset:"Белгі қойылмады"};
export const reqNames={pending:"Қаралуда",approved:"Расталды",declined:"Қайтарылды"};
export const eduQuiz=[
 {q:"Сыныптың екі тапсырмасы 25 және 20 минут алады. Барлығы қанша уақыт керек?",options:["35 минут","45 минут","55 минут"],correct:1,why:"25 + 20 = 45 минут."},
 {q:"Картада 1 см жер бетінде 2 км-ге тең. Екі нүктенің арасы картада 3 см болса, жердегі қашықтық қанша?",options:["5 км","6 км","9 км"],correct:1,why:"3 × 2 = 6 км."},
 {q:"«Каспий жағалауы» тақырыбындағы мәтінге жоспар құрудың алғашқы қадамы қандай?",options:["Абзацтардың негізгі ойын анықтау","Сөйлемдерді көшіріп жазу","Сөздерді әліпби ретімен жазу"],correct:0,why:"Әр абзацтың негізгі ойы жоспардың бір тармағына айналады."}
];