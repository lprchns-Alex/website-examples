'use strict';
const plans = [
  {type:'1+1', ref:'КОРПУС E · КВАРТИРА 12', title:'Личное пространство', description:'Отдельная спальня, открытая кухня-гостиная и балкон для неспешных утренних ритуалов.', area:'67,68', net:'50,16', bedrooms:'01', parking:'01', image:'assets/plan-1plus1-e12.jpg', crop:'205 160 680 710', source:'https://www.23projects.net/en/23-square/82'},
  {type:'2+1', ref:'КОРПУС E · КВАРТИРА 7', title:'Больше места для жизни', description:'Две спальни, отдельные кухня и гостиная, две ванные комнаты. Пространство для семьи, гостей и личных увлечений.', area:'136,14', net:'101,62', bedrooms:'02', parking:'01', image:'assets/plan-2plus1-e7.jpg', crop:'460 160 420 725', source:'https://www.23projects.net/en/23-square/75'},
  {type:'3+1', ref:'КОРПУС E · КВАРТИРА 10', title:'У каждого — своё место', description:'Три спальни и общая гостиная. Для большой семьи, домашнего кабинета и вечеров вместе на балконе.', area:'153,94', net:'116,48', bedrooms:'03', parking:'02', image:'assets/plan-3plus1-e10.jpg', crop:'110 195 1050 680', source:'https://www.23projects.net/en/23-square/80'},
  {type:'4+1', ref:'КОРПУС F · КВАРТИРА 1', title:'Дом с собственным садом', description:'Двухуровневая резиденция с четырьмя спальнями, террасой и садом. Больше свободы для вашей жизни.', area:'284,73', net:'214,91', bedrooms:'04', parking:'02', image:'assets/plan-4plus1-f1.jpg', crop:'265 185 825 730', source:'https://www.23projects.net/en/23-square/92'}
];
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => Array.from(root.querySelectorAll(selector));
let selectedPlan=0;
const planTabs=$$('[data-plan]');
function selectPlan(index){
  selectedPlan=index;
  const p=plans[index];
  planTabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});
  $('#plan-panel').setAttribute('aria-labelledby',`tab-${index+1}`);
  $('#apartment-ref').textContent=p.ref;
  $('#apartment-title').textContent=p.title;
  $('#apartment-description').textContent=p.description;
  $('#apartment-area').replaceChildren(document.createTextNode(p.area+' '),Object.assign(document.createElement('span'),{textContent:'м²'}));
  $('#apartment-bedrooms').textContent=p.bedrooms;
  $('#apartment-parking').textContent=p.parking;
  $('#plan-format').textContent=p.type;
  $('#plan-image').setAttribute('href',p.image);
  $('#plan-art').setAttribute('viewBox',p.crop);
  p.crop.split(' ').forEach((value,i)=>$('#plan-clip').setAttribute(['x','y','width','height'][i],value));
  $('#plan-art').setAttribute('aria-label',`Планировка квартиры ${p.type}`);
  $('#plan-page').textContent=`0${index+1} / 04`;
  $('#area-note').textContent=`Полезная площадь — ${p.net} м². Общая площадь включает стены и долю общих зон.`;
  $('#plan-bottom-text').textContent=`${p.parking==='01'?'Парковочное место включено':'Два парковочных места включены'}`;
}
function tabKeyboard(tabs,onSelect){tabs.forEach((tab,i)=>tab.addEventListener('keydown',event=>{
  let next=i;
  if(event.key==='ArrowRight')next=(i+1)%tabs.length;
  else if(event.key==='ArrowLeft')next=(i-1+tabs.length)%tabs.length;
  else if(event.key==='Home')next=0;
  else if(event.key==='End')next=tabs.length-1;
  else return;
  event.preventDefault();onSelect(next);tabs[next].focus();
}));}
planTabs.forEach((tab,i)=>tab.addEventListener('click',()=>selectPlan(i)));
tabKeyboard(planTabs,selectPlan);
$('#apartment-cta').addEventListener('click',()=>{
 const p=plans[selectedPlan];
 $('#contact-context').textContent=`Обсудим резиденцию ${p.type}, ${p.area} м²: актуальную стоимость, наличие и удобное время для просмотра.`;
});
const gallery=[
 {image:'assets/hero.jpg',title:'Архитектура и территория',note:'Архитектурная визуализация',alt:'Архитектурная визуализация комплекса 23 Square с открытым бассейном'},
 {image:'assets/garden.jpg',title:'Сады и прогулочные пространства',note:'Архитектурная визуализация',alt:'Архитектурная визуализация сада и прогулочных зон 23 Square'},
 {image:'assets/spa.jpg',title:'SPA и пространства отдыха',note:'Архитектурная визуализация',alt:'Визуализация интерьера SPA в 23 Square'},
 {image:'assets/showroom-living.png',title:'Интерьер, который можно увидеть',note:'Фотография реального шоурума · формат 1+1',alt:'Реальная демонстрационная квартира 1+1'},
 {image:'assets/lobby.png',title:'Лобби для встреч и новых идей',note:'Архитектурная визуализация',alt:'Визуализация лобби с библиотекой и мягкой мебелью'},
 {image:'assets/showroom-bedroom.png',title:'Личное пространство',note:'Фотография реального шоурума · формат 1+1',alt:'Реальная спальня в демонстрационной квартире'}
];
let galleryIndex=0;
const galleryDialog=$('#gallery-dialog');
function showGallery(index){
 galleryIndex=(index+gallery.length)%gallery.length;
 const g=gallery[galleryIndex];
 $('#gallery-title').textContent=g.title;
 $('#gallery-image').src=g.image;$('#gallery-image').alt=g.alt;
 $('#gallery-counter').textContent=`0${galleryIndex+1} / 0${gallery.length}`;
 $('#gallery-note').textContent=g.note;
}
function openDialog(dialog){dialog.showModal();document.body.classList.add('modal-open');$('.dialog-close',dialog).focus();}
$$('[data-gallery]').forEach(b=>b.addEventListener('click',()=>{showGallery(Number(b.dataset.gallery));openDialog(galleryDialog);}));
$('.gallery-nav.prev').addEventListener('click',()=>showGallery(galleryIndex-1));
$('.gallery-nav.next').addEventListener('click',()=>showGallery(galleryIndex+1));
galleryDialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();showGallery(galleryIndex+1);}if(e.key==='ArrowLeft'){e.preventDefault();showGallery(galleryIndex-1);}});
const planDialog=$('#plan-dialog');
$('#plan-zoom').addEventListener('click',()=>{
 const p=plans[selectedPlan];
 $('#plan-dialog-title').textContent=`Резиденция ${p.type} · ${p.area} м²`;
 $('#plan-full-image').src=p.image;$('#plan-full-image').alt=`Оригинальная планировка резиденции ${p.type} с экспликацией помещений`;
 $('#plan-source').href=p.source;openDialog(planDialog);
});
$$('dialog').forEach(dialog=>{
 $('.dialog-close',dialog).addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>document.body.classList.remove('modal-open'));
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
});
$$('[data-progress]').forEach(button=>button.addEventListener('click',()=>{
 const real=button.dataset.progress==='construction';
 $$('[data-progress]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});
 $('#progress-image').src=real?'assets/construction.jpg':'assets/hero.jpg';
 $('#progress-image').alt=real?'Реальная фотография строительной площадки 23 Square':'Архитектурная визуализация будущего комплекса 23 Square';
 $('#progress-photo-label').textContent=real?'Фото с официального сайта проекта':'Архитектурная визуализация';
}));
const faqGroups=[
 [
  ['Когда планируется сдача проекта?','По информации застройщика, сдача запланирована на 2027 год. Срок передачи и обязательства сторон уточните в договоре выбранной квартиры.'],
  ['Какие форматы квартир есть в 23 Square?','В проекте представлены форматы 1+1, 2+1, 3+1 и 4+1. На этой странице можно рассмотреть четыре примера планировок, включая двухуровневую резиденцию с садом.'],
  ['Можно ли уже посмотреть готовый интерьер?','Да, у проекта есть демонстрационные квартиры. С отделом продаж можно согласовать личный визит или онлайн-просмотр.'],
  ['Что входит в инфраструктуру комплекса?','В проекте предусмотрены сады, открытый и крытый бассейны, SPA, пространства для спорта, лобби, коворкинг, крытый паркинг и коммерческая зона 23 Shops.'],
  ['Включена ли парковка в стоимость?','По информации проекта, для форматов 1+1 и 2+1 предусмотрено одно место в крытом паркинге, для 3+1 и 4+1 — два. Условия по выбранной квартире уточняются при покупке.']
 ],
 [
  ['Где узнать актуальную стоимость квартиры?','Стоимость и доступность зависят от конкретной квартиры. Отдел продаж подготовит предложение по выбранной планировке и согласует условия покупки.'],
  ['Есть ли рассрочка?','На сайте застройщика заявлены варианты оплаты. Актуальный график, первоначальный взнос и условия рассрочки нужно согласовать для конкретной квартиры.'],
  ['Можно ли начать покупку дистанционно?','Можно начать с онлайн-презентации, просмотра планировок и обсуждения условий. Порядок дальнейшего оформления согласуется с отделом продаж.'],
  ['Какие документы нужно проверить перед покупкой?','Попросите отдел продаж предоставить документы по объекту и выбранной квартире, условия договора, порядок оформления Тапу и срок передачи. Их можно передать вашему юристу для проверки.'],
  ['Подходит ли квартира для ВНЖ или гражданства?','Возможность оформления зависит от действующих требований и конкретного объекта. До принятия решения запросите у отдела продаж документы и индивидуальную проверку условий.']
 ],
 [
  ['Помогает ли компания после покупки?','Сервис 23 Projects помогает с заселением, повседневными вопросами, оплатой счетов и налогов. Состав услуг и стоимость обслуживания согласуются отдельно.'],
  ['Можно ли передать квартиру в управление?','Компания предлагает помощь со сдачей недвижимости в аренду. Условия управления, расходы и возможные ограничения необходимо согласовать до заключения договора.'],
  ['Как узнать расходы на содержание?','Запросите расчёт регулярных расходов для выбранной квартиры: обслуживание комплекса, коммунальные платежи и другие обязательные расходы.'],
  ['Есть ли поддержка на русском языке?','На сайте проекта заявлена русскоязычная поддержка при покупке и после неё. Контакты отдела продаж указаны ниже.']
 ]
];
const faqTabs=$$('[data-faq]');
function selectFaq(index){
 faqTabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});
 const list=$('#faq-list');list.setAttribute('aria-labelledby',`faq-tab-${index}`);list.replaceChildren();
 faqGroups[index].forEach(([question,answer],i)=>{
  const article=document.createElement('article');article.className='faq-item';
  const button=document.createElement('button');button.className='faq-question';button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls',`faq-answer-${index}-${i}`);button.id=`faq-question-${index}-${i}`;
  const label=document.createElement('span');label.textContent=question;
  const icon=document.createElement('span');icon.textContent='+';icon.setAttribute('aria-hidden','true');button.append(label,icon);
  const p=document.createElement('p');p.className='faq-answer';p.id=`faq-answer-${index}-${i}`;p.setAttribute('aria-labelledby',button.id);p.textContent=answer;p.hidden=true;
  button.addEventListener('click',()=>{const opening=p.hidden;$$('.faq-answer',list).forEach(el=>el.hidden=true);$$('.faq-question',list).forEach(el=>el.setAttribute('aria-expanded','false'));p.hidden=!opening;button.setAttribute('aria-expanded',String(opening));});
  article.append(button,p);list.append(article);
 });
}
faqTabs.forEach((tab,i)=>tab.addEventListener('click',()=>selectFaq(i)));
tabKeyboard(faqTabs,selectFaq);
selectPlan(0);selectFaq(0);

// Keep the navigation legible over every section and on restored scroll positions.
const siteHeader=$('#site-header');
function updateHeaderSurface(){siteHeader.classList.toggle('is-scrolled',window.scrollY>24);}
updateHeaderSurface();
window.addEventListener('scroll',updateHeaderSurface,{passive:true});
window.addEventListener('pageshow',updateHeaderSurface);
