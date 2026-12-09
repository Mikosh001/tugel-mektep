import {icon,logo,services,serviceIcon,roleNames} from "./shared.js";
export function landing(){
return `<a class="skip" href="#main">Негізгі мазмұнға өту</a>
<header class="public-header"><div class="wrap head-inner"><a href="#home" aria-label="Түгел, басты бет">${logo()}</a>
<nav class="public-nav" aria-label="Басты мәзір"><a href="#about">Мектеп туралы</a><a href="#documents">Құжаттар</a><a href="#resources">Оқу қоры</a><a href="#contact">Байланыс</a></nav>
<div class="head-actions"><button class="btn small pine" data-open="roles">${icon("user",17)}Кіру</button><button class="mobile-menu icon-btn" data-open="menu" aria-label="Мәзірді ашу">${icon("menu")}</button></div></div></header>
<main id="main" class="wrap public-main">
<section class="hero"><div class="hero-copy"><span class="location">${icon("pin",16)} Ақтау қаласы · №34 жалпы білім беретін мектеп</span>
<h1>Мектептің<br><span>цифрлық</span> порталы</h1>
<p>Кесте, сабаққа қатысу, мектеп хаттары мен үй тапсырмасы — бәрі бір жерде.</p>
<button class="btn pine hero-cta" data-open="roles">${icon("panel",19)} Үлгі сыныпқа кіру</button>
<span class="hero-meta">Оқушыға, мұғалімге және ата-анаға</span></div>
<figure class="campus"><img src="./tugel/campus.webp" srcset="./tugel/campus-small.webp 640w, ./tugel/campus.webp 1179w" sizes="(max-width:760px) 95vw, 51vw" width="1179" height="714" alt="Ақтау қаласы №34 жалпы білім беретін мектептің спорт алаңы мен ауласынан түсірілген фотосурет" fetchpriority="high"><figcaption><i></i> Ақтау қаласы · №34 жалпы білім беретін мектеп</figcaption></figure></section>
<section class="service-section" aria-labelledby="service-title"><div class="section-head"><div><p class="eyebrow">СЫНЫП КАБИНЕТІ</p><h2 id="service-title">Күнде керек төрт қызмет</h2></div><p>Қызметті таңдап, үлгі сыныпта сынап көріңіз.</p></div>
<div class="service-grid">${services.map(s=>`<button class="service-card" data-service="${s.id}"><span class="icon-tile ${s.color}">${icon(serviceIcon(s.id),25)}</span><strong>${s.name}</strong><span>${s.desc}</span></button>`).join("")}</div></section>
<section class="demo-band"><div class="band-copy"><span class="eyebrow">БАЙҚАУ НҰСҚАСЫ</span><h2>Бір өзгеріс үш кабинетте қалай көрінеді?</h2><p>Мұғалім география өтетін кабинетті ауыстырады. Оқушы жаңа бөлмені кестеден көреді, ата-ана баласының күнін сол өзгеріспен бірге көреді.</p><button class="btn outline" data-open="guide">${icon("book",18)} Көрсетілім нұсқаулығы</button></div>
<div class="demo-roles">${Object.entries(roleNames).map(([r,n])=>`<button data-enter="${r}"><span class="icon-tile mint">${icon(r,21)}</span><span><strong>${n}</strong><small>${{student:"Сабағым мен тапсырмаларым",teacher:"Сыныптың кестесі мен өтініштері",parent:"Баламның мектептегі күні"}[r]}</small></span><span class="role-action">Кіру</span></button>`).join("")}</div></section>
<section class="open-section"><div class="section-head"><div><p class="eyebrow">АШЫҚ БӨЛІМДЕР</p><h2>Мектеп туралы ақпарат</h2></div></div>
<div class="open-grid"><a href="#about">${icon("book",27)}<span><strong>Мектеп портфолиосы</strong><small>Үлгі сынып пен жоба туралы</small></span></a><a href="#documents">${icon("files",27)}<span><strong>Ресми құжаттар</strong><small>Құқықтық қор және жоба құжаты</small></span></a><a href="#resources">${icon("layers",27)}<span><strong>Әдістемелік материалдар</strong><small>Шағын тест пен сабақ парағы</small></span></a></div></section></main>
<footer class="public-footer"><div class="wrap"><a href="#home" aria-label="Түгел, басты бет">${logo()}</a><span>Ақтау қаласы · №34 жалпы білім беретін мектеп · Жобаны жасаған: Абубакиров Ернар</span><a href="#contact">Байланыс</a></div></footer>`;
}
