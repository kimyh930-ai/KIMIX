const $=sel=>document.querySelector(sel), all=sel=>[...document.querySelectorAll(sel)];
// KIMIX 2027 · Localized UI. No external scripts, analytics or translation requests.
KIMIX_I18N.calendar="BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//KIMIX//Seoul 2027//EN\r\nCALSCALE:GREGORIAN\r\nBEGIN:VEVENT\r\nUID:kimix-20271009-coexmagok@kimix.invalid\r\nDTSTAMP:20261216T081500Z\r\nDTSTART;VALUE=DATE:20271009\r\nDTEND;VALUE=DATE:20271011\r\nSUMMARY:KIMIX 2027\r\nSTATUS:TENTATIVE\r\nLOCATION:COEX Magok\\, 143 Magokjungang-ro\\, Gangseo-gu\\, Seoul\\, Korea\r\nDESCRIPTION:KIMIX 2027. Dates are subject to change.\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n";
const languages=[
 ['ko','한국어','KR','Seoul'],['en','English','EN','Seoul'],
 ['zh-Hans','简体中文','简中','首尔'],['zh-Hant','繁體中文','繁中','首爾'],
 ['ja','日本語','JA','ソウル'],['vi','Tiếng Việt','VI','Seoul'],['th','ไทย','TH','โซล'],
 ['id','Bahasa Indonesia','ID','Seoul'],['hi','हिन्दी','HI','सियोल'],
 ['es','Español','ES','Seúl'],['pt','Português','PT','Seul'],
 ['fr','Français','FR','Séoul'],['de','Deutsch','DE','Seoul'],
 ['ru','Русский','RU','Сеул'],['ar','العربية','AR','سيول']
];
const regionCodes={'zh':'zh-Hans','zh-cn':'zh-Hans','zh-sg':'zh-Hans','zh-tw':'zh-Hant','zh-hk':'zh-Hant','zh-mo':'zh-Hant'};
function matchLang(tag){
 const name=String(tag||'').replace(/_/g,'-').toLowerCase();
 if(name.startsWith('zh-hant'))return 'zh-Hant';
 return (Object.hasOwn(regionCodes,name)&&regionCodes[name])||languages.find(([id])=>id.toLowerCase()===name)?.[0]||languages.find(([id])=>id===name.split('-')[0])?.[0]||(name.startsWith('zh-')?'zh-Hans':'');
}
const languagePref='KIMIX.language';
function initialLanguage(){
 const direct=matchLang(new URLSearchParams(location.search).get('lang'));
 if(direct)return direct;
 try{return matchLang(localStorage.getItem(languagePref))||'ko'}catch{return 'ko'}
}
let lang='ko',dictionary=null,en=false,day=0;
function buildLocale(code){
 if(code==='ko'||code==='en')return null;
 const a={...KIMIX_I18N.translations[code]};
 const city=languages.find(l=>l[0]===code)[3];
 const format=options=>new Intl.DateTimeFormat(code,{calendar:'gregory',timeZone:'Asia/Seoul',...options});
 const days=[9,10].map(n=>new Date(Date.UTC(2027,9,n,3)));
 const dayLabel=format({month:'short',day:'numeric',weekday:'short'});
 const range=format({year:'numeric',month:'short',day:'numeric'});
 a[2]=range.formatRange?range.formatRange(...days):'9–10.10.2027';
 if(code==='ja')a[2]='2027年10月9日・10日';
 if(code.startsWith('zh-'))a[2]='2027年10月9日至10日';
 a[3]=code==='ar'?'COEX Magok، '+city:code.startsWith('zh-')?city+' COEX Magok':'COEX Magok, '+city;a[5]='Lewest Hall · 4F';a[7]=a[41]+' · 1F';
 a[12]=dayLabel.format(days[0]);a[13]=dayLabel.format(days[1]);a[15]=a[95];a[19]=a[97];
 a[22]='143 Magokjungang-ro, Gangseo-gu, Seoul, Korea';
 a[25]='KIMIX 2027 · v2.1 · '+a[25];a[39]=a[2];
 const line=a[56],exit=a[58];
 a[56]=line.replace('{n}',9);a[61]=line.replace('{n}',5);
 for(const [key,n,m] of [[58,2,3],[60,6,6],[63,1,15]])a[key]=exit.replace('{n}',n).replace('{m}',m);
 a[57]='Magongnaru';a[59]='AREX';a[62]='Magok';
 a[67]='4F · Lewest Hall';a[71]='4F · '+a[40];a[74]='1F · '+a[41];
 a[81]=a[83]=a[86]=a[203]=a[107];a[84]=a[51];a[85]=a[181];a[87]=a[171]+' · '+a[172]+' · '+a[107];
 a[89]=a[2]+'<br>'+a[3]+'<br>'+a[88];a[113]='COEX Magok · '+a[71];
 a[127]=a[12]+' · '+a[64]+' · '+a[65];a[128]=a[13]+' · '+a[68]+' · '+a[142];
 a[130]=a[3]+' · '+a[71];a[137]=a[96];a[140]='Lewest Hall';a[145]=a[2]+' · '+a[72];
 a[146]=a[3]+' · '+a[74];a[153]=a[23];a[154]=a[92];a[157]=a[41]+' · '+a[179];
 a[160]='COEX Magok · '+a[74]+' · '+a[160];a[176]=a[18];a[177]=a[98];a[178]=a[78];
 a[180]=a[196];a[184]=a[69];a[186]='4F · '+a[4];a[187]='1F · '+a[6];a[195]=a[179];
 a[207]='['+a[202]+'] ';a[202]+=' · ';
 return a;
}
const t=(ko,eng)=>!en?ko:dictionary?(dictionary[KIMIX_I18N.index[eng]]??eng):eng;
function selectLanguage(code,remember=false){
 lang=matchLang(code)||'ko';en=lang!=='ko';dictionary=buildLocale(lang);
 const root=document.documentElement;
 root.lang=lang;root.dir=lang==='ar'?'rtl':'ltr';
 root.classList.toggle('translated',Boolean(dictionary));
 root.classList.toggle('wideText',!!dictionary&&!/^(zh|ja)/.test(lang));
 if(remember){
  try{if(self===top)localStorage.setItem(languagePref,lang)}catch{}
  try{
   const link=new URL(location.href);link.searchParams.set('lang',lang);
   history.replaceState(history.state,'',link.href);
  }catch{}
 }
}
function installLanguages(){
 $('#langs').innerHTML=languages.map(([id,label])=>'<button type="button" lang="'+id+'" data-lang="'+id+'" aria-pressed="false"><bdi>'+label+'</bdi>'+icon('check')+'</button>').join('');
 $('#langs').insertAdjacentHTML('beforeend','<div class="eventLanguages"><span></span><strong></strong></div>');
 $('#langs').setAttribute('role','group');
 document.addEventListener('focusin',e=>{if(!e.target.closest('.language'))language(false)});
 $('#langButton').addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){e.preventDefault();language(true);$('#langs .active').focus()}
 });
 $('#langs').addEventListener('keydown',e=>{
  const buttons=all('#langs button'),i=buttons.indexOf(e.target);
  const next={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:buttons.length-1};
  if(Object.hasOwn(next,e.key)){e.preventDefault();buttons[(next[e.key]+buttons.length)%buttons.length].focus()}
 });
}
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
// A name-based dictionary keeps the new labels independent of English edits.
let settings=window.KIMIX_CONTENT||KM.empty();
const custom=key=>KM.clean(settings.copy?.[lang]?.[key]);
const w=key=>KM_COPY[lang]?.[key]??KM_COPY.en[key];
const enabledBanners=()=>Array.isArray(settings.banners)?settings.banners.filter(item=>KM.visible(item)):[];
const entryOf=id=>settings.forms?.[id]||{};
const stateOf=id=>KM.phase(entryOf(id));
const labels={abstracts:'submit',registration:'register',booths:'apply',talks:'signup'};
const addressOf=id=>{
 const item=entryOf(id);
 return stateOf(id)==='open'&&((en&&KM.safeURL(item.urlEn))||KM.safeURL(item.url))||'';
};
function formatKST(value){
 if(!Number.isFinite(KM.stamp(value)))return '';
 const date=new Intl.DateTimeFormat(lang,{year:'numeric',month:'short',day:'numeric',calendar:'gregory',timeZone:'Asia/Seoul'}).format(KM.stamp(value));
 return '<bdi>'+date+' '+value.slice(-5)+' KST</bdi>';
}
function periodLine(id){
 const item=entryOf(id);
 if(item.mode!=='open'||!KM.safeURL(item.url)||!KM.period(item).good)return '';
 return [item.start&&w('from')+' '+formatKST(item.start),item.end&&w('until')+' '+formatKST(item.end)].filter(Boolean).join(' · ');
}
function noteFor(id){
 const phase=stateOf(id);
 if(phase==='closed')return w('closedInfo');
 if(phase==='open')return w('openInfo');
 if(periodLine(id))return periodLine(id);
 return ({
  registration:t('사전등록 일정과 참가비, 현장·온라인 참가 방법은 추후 안내 예정입니다.','Registration dates, fees and instructions for in-person and online participation will be announced later.'),
  abstracts:t('초록 모집 분야와 발표 형식, 작성 지침 및 제출 기한은 추후 안내 예정입니다.','Topics, presentation formats, author guidelines and deadlines will be announced later.'),
  booths:t('부스 규격과 참가비, 신청 기간은 추후 안내 예정입니다.','Booth dimensions, fees and application dates will be announced later.'),
  talks:w('talkInfo')
 })[id];
}
function appControl(id){
 const phase=stateOf(id),label=w(labels[id]),url=addressOf(id);
 const tag=url?'a':'button';
 const attrs=url?' href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(label+' · '+w('open')+' · '+w('external'))+'"':' type="button" aria-haspopup="dialog"';
 return '<'+tag+' class="applyBtn '+phase+'" data-apply="'+id+'"'+attrs+'>'+icon(({abstracts:'doc',registration:'badge',booths:'booth',talks:'talk'})[id])+'<span>'+label+'</span><small>'+w(phase)+'</small></'+tag+'>';
}
function appBox(id){
 const line=periodLine(id);
 return '<div class="takeAction">'+appControl(id)+(line?'<div class="dates">'+line+'</div>':'')+'</div>';
}
function appRow(id,...items){
 const current=stateOf(id);
 if(current==='ready')return upcoming(...items.slice(periodLine(id)?1:0));
 return [w('appGuide'),noteFor(id)];
}
function appDialog(id){
 const phase=stateOf(id);
 pop(w(labels[id]),'<div class="status">'+w(phase)+'</div><p>'+noteFor(id)+'</p>'+(phase==='open'?appControl(id):'<div class="actions">'+action('calendar','행사 일정 저장','Save event dates','line')+contact()+'</div>'));
}
function contact(){
 const email=KM.mail(settings.email);
 return email?'<a class="btn line" href="mailto:'+email+'">'+w('ask')+'</a>':'';
}
const visitHref=key=>key==='pro'?'professionals':'visit';
function guidance(full=true){
 return '<div class="audiences'+(full?'':' slim')+'">'+['public','pro'].map(type=>{
  const isPublic=type==='public',label=w(isPublic?'visitorLink':'proLink');
  return '<a class="path '+type+'" href="#'+visitHref(type)+'">'+icon(isPublic?'talk':'scope')+'<h3>'+w(type+'Zone')+'</h3>'+(full?'<p>'+(custom(type+'Brief')?esc(custom(type+'Brief')):w(type+'Brief'))+'</p>':'')+'<span>'+label+'</span></a>';
 }).join('')+'</div>';
}
function visitors(pro){
 const menu='<div class="visitorTabs">'+['public','pro'].map(key=>'<a '+((key==='pro')===pro?'aria-current="page" ':'')+'href="#'+visitHref(key)+'">'+w(key+'Visit')+'</a>').join('')+'</div>';
 const headline=pro?w('proZone'):(custom('invite')?esc(custom('invite')):w('invite'));
 const introText=pro?(custom('proBrief')?esc(custom('proBrief')):w('proBrief')):(custom('inviteBody')?esc(custom('inviteBody')):w('inviteBody'));
 return menu+'<h2>'+headline+'</h2><p class="lead">'+introText+'</p>'+
 (pro?more('<a class="btn primary" href="#exhibitors-pro">'+t('참가기업 찾기','Find exhibitors')+'</a>',btn('conference','학술 일정','Program','line')):appBox('talks'))+
 textRows([
  [t('관람 기간','Dates'),t('2027년 10월 9일(토) – 10일(일) · 2일간','October 9–10, 2027 · Two days')],
  [t('행사장','Venue'),t('서울 코엑스 마곡 1층 전시장','Exhibition Hall, 1F, COEX Magok, Seoul')],
  [w('audience'),pro?w('industry'):w('public')],
  [t('주요 프로그램','Highlights'),pro?t('의료기업 제품·기술 전시','Healthcare products and technology exhibits'):points(w('publicZone'),t('일반 관람객 대상 건강강좌','Health seminars for the public'))],
  ...(!pro?[ [w('talks'),periodLine('talks')&&stateOf('talks')==='ready'?w('ready'):noteFor('talks')] ]:[]),
  upcoming(t('일자별 관람 시간','Daily opening hours'),t('관람 등록 방법 및 입장료','Visitor registration and admission fees'))
 ])+more(...(pro?[]:[btn('exhibitors-public','참가기업 찾기','Find exhibitors')]),btn('floor','행사장 배치도','Floor plan','line'),btn('venue','오시는 길','Directions','line'),action('calendar','일정 저장','Save dates','line'));
}
let slide=0;
function drawNews(){
 const lane=$('#announcements'),items=enabledBanners();
 lane.hidden=!items.length;
 if(!items.length){lane.innerHTML='';return}
 slide=(slide+items.length)%items.length;
 const b=items[slide],url=KM.link(b.url),pic=KM.image(b.image);
 const text=key=>esc(en&&KM.clean(b[key+'En'])||KM.clean(b[key]));
 const attrs=url.startsWith('#')?'':' target="_blank" rel="noopener noreferrer"';
 const content=(pic?'<img src="'+pic+'" alt="'+text('alt')+'">':'')+
 '<div class="newsText"><small>'+w('notice')+'</small><strong>'+text('title')+'</strong>'+(text('body')?'<span>'+text('body')+'</span>':'')+'</div>';
 const ctrl=items.length<2?'':'<div class="newsNav"><button data-slide="-1" aria-label="'+w('newsPrev')+'">'+icon('prev')+'</button><bdi>'+(slide+1)+' / '+items.length+'</bdi><button data-slide="1" aria-label="'+w('newsNext')+'">'+icon('next')+'</button></div>';
 lane.innerHTML='<div class="wrap newsRow">'+(url?'<a href="'+esc(url)+'"'+attrs+'>'+content+'<span class="newsGo">'+w('details')+'</span></a>':'<div>'+content+'</div>')+ctrl+'</div>';
}
function renderNew(){
 all('[data-copy]').forEach(el=>el.textContent=custom(el.dataset.copy)||w(el.dataset.copy));
 $('#homePaths').innerHTML=guidance(false);
 $('#contact').innerHTML=contact();
 drawNews();
}
function attend(){
 const rows=[
 ['registration','mic',t('학술대회 등록','Conference registration'),w(stateOf('registration'))],
 ['abstracts','doc',t('초록 접수','Abstract submission'),w(stateOf('abstracts'))],
 ['visit','talk',w('publicVisit'),w('inside')],
 ['professionals','scope',w('proVisit'),w('industry')],
 ['booths','pavilion',t('전시 참가','Exhibit at KIMIX'),w(stateOf('booths'))]
 ];
 pop(t('참가 안내','Plan your visit'),'<div class="attend">'+rows.map(([r,ic,title,detail])=>'<a href="#'+r+'">'+icon(ic)+'<span>'+title+'<small>'+detail+'</small></span></a>').join('')+'</div>');
}
function faqStatus(id){
 return noteFor(id)+' <a class="qLink" href="#'+id+'">'+w(labels[id])+' · '+w(stateOf(id))+'</a>';
}
function refreshAtBoundary(){
 const now=Date.now(),times=[];
 for(const record of [...KM.forms.map(entryOf),...(Array.isArray(settings.banners)?settings.banners:[])]){
  if(!record)continue;
  const {a,b}=KM.period(record);
  for(const n of [a,b])if(Number.isFinite(n)&&n>now)times.push(n);
 }
 if(times.length) nextSchedule=setTimeout(syncTime,Math.min(2147483646,Math.min(...times)-now+100));
}
const snapshot=()=>JSON.stringify([KM.forms.map(stateOf), (Array.isArray(settings.banners)?settings.banners:[]).map(b=>KM.visible(b))]);
let lastSnapshot=snapshot();
function syncTime(){
 const sig=snapshot();
 if(lastSnapshot!==sig){
  const oldAuto=all('#faq details').map(d=>d.open);
  const focused=document.activeElement?.dataset?.apply;
  const last=dialog.open&&dialog.dataset.active;
  lastSnapshot=sig;render(lang);
  all('#faq details').forEach((d,i)=>d.open=oldAuto[i]);
  if(last==='attend')attend();else if(KM.forms.includes(last))appDialog(last);
  else if(focused)$('[data-apply="'+focused+'"]')?.focus({preventScroll:true});
 }
 clearTimeout(nextSchedule);
 refreshAtBoundary();
}
let nextSchedule;

const menuItems=[
 ['#about','행사 소개','About'],['#conference','국제학술대회','Conference'],['#expo','산업박람회','Expo'],['#exhibitors','참가기업','Exhibitors'],['#program','전체 일정','Schedule'],['#venue','오시는 길','Venue']
];
const shortcuts=[
 ['#program','전체 일정','Schedule','plan'],['#visit','건강강좌','Health talks','talk'],['#abstracts','초록 접수','Abstracts','doc'],['#registration','학술 등록','Registration','badge'],['#exhibitors','참가기업','Exhibitors','list'],['#booths','부스 신청','Exhibit','booth']
];
function link([target,ko,eg,symbol]){
 if(symbol==='talk')return '<a href="#visit">'+icon('talk')+'<span><strong>'+w('talks')+'</strong><small lang="en">Health talks</small></span></a>';
 const label=symbol?icon(symbol)+'<span><strong>'+t(ko,eg)+'</strong><small lang="en">'+eg+'</small></span>':t(ko,eg);
 return target.startsWith('#')?'<a href="'+target+'">'+label+'</a>':'<button data-modal="'+target+'">'+label+'</button>';
}
const bilingual=all('[data-en]').map(el=>[el,el.innerHTML]);
const kickers=all('[data-ref]').map(el=>[el,el.textContent]);
function render(code,remember=false){
 selectLanguage(code,remember);
 renderNew();
 kickers.forEach(([el,original])=>el.textContent=dictionary?dictionary[el.dataset.ref]:original);
  document.title='KIMIX 2027 | '+t('한국 국제통합의학 학술대회 및 박람회','Korea International Integrative Medicine Conference & Industry eXposition');
 bilingual.forEach(([el,ko])=>el.innerHTML=t(ko,el.dataset.en));
 for(const [name,tag] of [['aboutTitle','h2'],['aboutBody','p']])if(custom(name))$('#about '+tag).textContent=custom(name);
 $('#langs .eventLanguages span').textContent=t('공식 언어','Official languages');
 $('#langs .eventLanguages strong').textContent=t('한국어 · 영어','Korean and English');
 $('#langButton span').textContent=languages.find(l=>l[0]===lang)[2];
 $('#langs').setAttribute('aria-label',t('언어 선택','Choose language'));
 $('#langButton').setAttribute('aria-label',t('언어 선택','Choose language'));
 $('#menuButton').setAttribute('aria-label',t('메뉴','Menu'));
 $('#turn').setAttribute('aria-label',t('태극 돌리기','Spin the Taegeuk'));
 $('#close').setAttribute('aria-label',t('닫기','Close'));
 all('[data-lang]').forEach(el=>{
  const selected=el.dataset.lang===lang;el.classList.toggle('active',selected);el.setAttribute('aria-pressed',selected);
 });
 $('#menu').innerHTML=menuItems.map(link).join('');
 $('#shortcuts').innerHTML=shortcuts.map(link).join('');
 const facts=[
 [t('기간','Dates'),t('2027년 10월 9일(토) – 10일(일)','October 9–10, 2027')],
 [t('장소','Venue'),t('서울 코엑스 마곡','COEX Magok, Seoul')+'<div class="venueFloors"><span><b>4F</b>'+t('르웨스트홀·회의실','Lewest Hall & meeting rooms')+'</span><span><b>1F</b>'+t('전시장','Exhibition Hall')+'</span></div>'],
 [t('참가 규모','Attendance'),t('국내외 참가자 약 5,000명 예상','Around 5,000 participants expected')],
 [t('운영 방식','Format'),t('현장 개최 및 온라인 생중계 예정','In person with live streaming planned')],
 [t('공식 언어','Official languages'),t('한국어 · 영어','Korean and English')]
 ];
 $('#facts').innerHTML=facts.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('');
 const faq=[
 [t('참가등록은 언제 시작하나요?','When does registration open?'),faqStatus('registration')],
 [t('초록은 어떻게 제출하나요?','How do I submit an abstract?'),faqStatus('abstracts')],
 [t('일반 관람객도 박람회에 갈 수 있나요?','Is the exhibition open to the public?'),w('publicFAQ')+' <a class="qLink" href="#visit">'+w('visitorLink')+'</a>'],
 [t('해외에서도 세션을 볼 수 있나요?','Can I attend from overseas?'),t('학술대회 온라인 생중계를 준비하고 있습니다. 중계 세션과 언어, 접속 방법은 추후 안내 예정입니다.','Live streaming is planned. Sessions, languages and access details will follow.')]
 ];
 $('#faq').innerHTML=faq.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('');
 const stations=[
 ['#926c1d',t('9호선','Line 9'),t('마곡나루역','Magongnaru'),t('2번 출구 · 도보 3분','Exit 2 · 3 min walk')],
 ['#146eb4',t('공항철도','AREX'),t('마곡나루역','Magongnaru'),t('6번 출구 · 도보 6분','Exit 6 · 6 min walk')],
 ['#8450b9',t('5호선','Line 5'),t('마곡역','Magok'),t('1번 출구 · 도보 15분','Exit 1 · 15 min walk')]
 ];
 $('#transit').className='station';
 $('#transit').innerHTML=stations.map(([c,l,s,d])=>'<div><b style="--route:'+c+'">'+l+'</b><strong>'+s+'</strong><span>'+d+'</span></div>').join('');
 $('#directions').href='https://coexmagok.co.kr/'+(en?'en/':'')+'guide/directions/';
 setDay(day);
 drawChannel();
}
function setDay(n){
 day=n;
 all('[data-day]').forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.day===day));
 const schedule=[
 [t('오후','Afternoon'),t('개막식 및 메인 세션','Opening ceremony and main session'),t('국내외 통합의학 전문가의 연구 발표 및 임상 경험 공유','Integrative medicine research and clinical perspectives'),t('4F 르웨스트홀','4F Lewest Hall')],
 [t('종일','Full day'),t('국제학술대회','International conference'),t('통합의학 연구 및 임상 사례 발표 · 기관·학회 주관 세션','Integrative medicine research and case presentations · Institute and society sessions'),t('4F 르웨스트홀·회의실','4F Lewest Hall & meeting rooms')],
 [t('양일','Both days'),t('통합의(약)학 산업박람회','Integrative Medicine Industry Exhibition'),w('expoLine'),t('1F 전시장','1F Exhibition Hall')]
 ];
 $('#times').innerHTML=[schedule[n],schedule[2]].map(([time,title,detail,place])=>'<div class="session"><b>'+time+'</b><div><h3>'+title+'</h3><p>'+detail+'</p></div><span>'+place+'</span></div>').join('');
}
all('[data-day]').forEach(btn=>btn.onclick=()=>setDay(+btn.dataset.day));
function language(open){$('#langs').hidden=!open;$('#langButton').setAttribute('aria-expanded',open)}
function mobile(open){$('#menu').classList.toggle('open',open);$('#menuButton').setAttribute('aria-expanded',open);$('#menuButton use').setAttribute('href',open?'#xicon':'#burger')}
$('#langButton').onclick=()=>language($('#langs').hidden);
$('#menuButton').onclick=()=>{
 const open=!$('#menu').classList.contains('open');mobile(open);
 if(open)$('#menu a')?.focus();
};
document.addEventListener('focusin',e=>{if(!e.target.closest('#menu,#menuButton')&&$('#menu').classList.contains('open'))mobile(false)});
$('#menu').addEventListener('keydown',e=>{
 if(!$('#menu').classList.contains('open')||!matchMedia('(max-width:970px)').matches)return;
 if(e.key==='Tab'&&((e.shiftKey&&e.target===$('#menu a'))||(!e.shiftKey&&e.target===$('#menu a:last-child')))){
  e.preventDefault();mobile(false);$('#menuButton').focus()
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(!$('#langs').hidden)$('#langButton').focus();if($('#menu').classList.contains('open'))$('#menuButton').focus();language(false);mobile(false)}
});
document.addEventListener('click',e=>{
 const lang=e.target.closest('[data-lang]');
 if(lang){render(lang.dataset.lang,true);$('#langButton').focus({preventScroll:true})}
 if(!e.target.closest('.language')||lang)language(false);
 if(!e.target.closest('#menuButton'))mobile(false);
 const trigger=e.target.closest('[data-modal]');
 if(trigger)show(trigger.dataset.modal);
});
const dialog=$('dialog');
$('#close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
const calName='KIMIX 2027',where='COEX Magok, 143 Magokjungang-ro, Gangseo-gu, Seoul, Korea';
function show(name){
 dialog.dataset.active=name;
 if(name==='attend'){attend();return}
 if(name!=='calendar')return;
 $('#modalTitle').textContent=t('캘린더에 추가','Add to calendar');
 const url='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(calName)+'&dates=20271009/20271011&location='+encodeURIComponent(where)+'&details='+encodeURIComponent(t('행사 일정은 변경될 수 있습니다.','Dates are subject to change.'));
 $('#modalBody').innerHTML='<p>'+t('2027년 10월 9일(토) – 10일(일)<br>서울 코엑스 마곡 · 이틀간 종일 일정<br>행사 일정은 변경될 수 있습니다.','October 9–10, 2027 · Two all-day dates<br>COEX Magok, Seoul<br>Dates are subject to change.')+'</p><a class="btn primary" target="_blank" rel="noopener" href="'+url+'">'+t('Google 캘린더 열기','Open Google Calendar')+'</a><a class="btn line" href="KIMIX-2027.ics" download>'+t('일정 파일 다운로드 (.ics)','Download calendar file (.ics)')+'</a>';
 if(lang!=='en'){
  const lines=KIMIX_I18N.calendar.split('\r\n').map(v=>v.startsWith('DESCRIPTION:')?'DESCRIPTION:KIMIX 2027. '+(dictionary?dictionary[88]:'행사 일정은 변경될 수 있습니다.').replaceAll(',','\\,').replaceAll(';','\\;'):v);
  const fold=line=>{let size=0,out='';for(const ch of line){const len=new TextEncoder().encode(ch).length;if(size+len>75){out+='\r\n ';size=1}out+=ch;size+=len}return out};
  $('#modalBody a[download]').href='data:text/calendar;charset=utf-8,'+encodeURIComponent(lines.map(fold).join('\r\n'));
 }
 if(!dialog.open)dialog.showModal();else $('#close').focus();
}
let copyTimer;
$('#copy').onclick=async()=>{
 const address=$('#venue p').textContent;
 try{await navigator.clipboard.writeText(address);$('#copy').textContent=t('복사 완료','Copied');clearTimeout(copyTimer);copyTimer=setTimeout(()=>$('#copy').textContent=t('주소 복사','Copy address'),1800)}
 catch{const sel=getSelection();sel.removeAllRanges();sel.selectAllChildren($('#venue p'));$('#copy').textContent=t('주소 선택됨','Address selected')}
};
$('.explogo').innerHTML=Array.from({length:70},(_,i)=>'<span style="--i:'+i+'"></span>').join('');

// The tilted ellipse and two light points rotate independently of the glass surface.
const art=$('.art'),orb=$('.art img'),ring=$('.orbit'),[red,blue]=[...ring.querySelectorAll('circle')].reverse();
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let angle=0,target=0,pointer=null,startX=0,anchor=0,moved=0,skew=0,lean=0,frame=0,last=0;
function paint(now){
 const dt=Math.min(50,now-last||16);last=now;
 const smoothing=reduced.matches?1:1-Math.exp(-dt/(pointer===null?185:55));
 angle+=(target-angle)*smoothing;lean+=(skew-lean)*smoothing;
 const a=angle*Math.PI/180;
 orb.style.transform='perspective(1150px) rotateY('+lean+'deg) rotate('+angle+'deg)';
 ring.style.transform='rotate('+(Math.sin(a)*17+lean*.85)+'deg)';
 for(const [dot,offset] of [[red,-.544],[blue,2.548]]){
  const theta=a+offset;
  dot.setAttribute('cx',300+350*Math.cos(theta));dot.setAttribute('cy',300+141*Math.sin(theta));
  dot.setAttribute('r',6+Math.sin(theta)*1.7);
 }
 if(Math.abs(angle-target)>.005||Math.abs(skew-lean)>.005)frame=requestAnimationFrame(paint);else frame=0;
}
function wake(){if(!frame)frame=requestAnimationFrame(paint)}
function spin(){target=reduced.matches?target+180:Math.round(target/360)*360+360;wake()}
$('#turn').onclick=spin;
art.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 art.setPointerCapture(e.pointerId);pointer=e.pointerId;startX=e.clientX;anchor=angle;moved=0;
});
art.addEventListener('pointermove',e=>{
 if(e.pointerId===pointer){
  moved=e.clientX-startX;target=anchor+moved*360/art.offsetWidth;
 }else if(e.pointerType==='mouse'&&!reduced.matches){skew=(e.clientX-art.getBoundingClientRect().left-art.offsetWidth/2)*16/art.offsetWidth}
 wake();
});
art.addEventListener('pointerleave',()=>{skew=0;wake()});
function release(e){
 if(e.pointerId!==pointer)return;
 pointer=null;skew=0;
 if(Math.abs(moved)<6&&e.type==='pointerup')spin();
 else{target=Math.round((target+Math.sign(moved)*50)/360)*360;wake()}
}
art.addEventListener('pointerup',release);
art.addEventListener('pointercancel',release);

// Section addresses are shareable and also work when opened as a local HTML file.
const routes={
 conference:['학술 일정','Program'],sessions:['세션·연사','Sessions'],abstracts:['초록 접수','Abstracts'],registration:['학술대회 등록','Registration'],
 expo:['전시 개요','Overview'],visit:['관람 안내','Visit'],exhibitors:['참가기업','Exhibitors'],floor:['배치도','Floor plan'],booths:['부스 신청','Exhibit']
};
const tracks=[['conference','sessions','abstracts','registration'],['expo','visit','exhibitors','floor','booths']];
const categories={
 diagnosis:['진단·영상','Diagnostics'],digital:['디지털 헬스','Digital health'],rehab:['재활·의료기기','Rehabilitation'],medicine:['통합의약','Integrative medicine'],wellness:['건강관리','Wellness']
};
let official=KM.entries([...(Array.isArray(settings.companies)?settings.companies:[]),...(Array.isArray(window.KIMIX_EXHIBITORS)?window.KIMIX_EXHIBITORS:[])]);
const samples=[];
let demo=false,audience='',query='',filter='',onlySaved=false, confDay=-1;
const rawRoute=()=>location.hash.slice(1);
const routeType=r=>r==='exhibitors-pro'?'pro':r==='exhibitors-public'?'public':'';
const getRoute=()=>rawRoute()==='professionals'?'visit':routeType(rawRoute())?'exhibitors':rawRoute();
const audienceLabel=rec=>KM.audiences.includes(rec.audience)?w(rec.audience):'';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(ref,k,e,cl='primary')=>'<a class="btn '+cl+'" href="#'+ref+'">'+t(k,e)+'</a>';
const action=(ref,k,e,cl='primary')=>'<button class="btn '+cl+'" data-modal="'+ref+'">'+t(k,e)+'</button>';
const venueLink=(conference)=>'<a href="https://coexmagok.co.kr/'+(conference?'meeting-room':'exhibition-hall')+'/facilities-information/" target="_blank" rel="noopener" class="btn line">'+(conference?t('4층 시설 안내','4F facilities (Korean)'):t('1층 전시장 도면','1F hall plan (Korean)'))+'</a>';
const more=(...actions)=>'<div class="actions">'+actions.join('')+'</div>';
const intro=(k,e,lead='')=>'<h2>'+t(k,e)+'</h2>'+(lead?'<p class="lead">'+lead+'</p>':'');
const textRows=(rows)=>'<dl class="infoRows">'+rows.map(([key,val])=>'<div><dt>'+key+'</dt><dd>'+val+'</dd></div>').join('')+'</dl>';
function pop(title,body){
 $('#modalTitle').textContent=title;
 $('#modalBody').innerHTML=body;
 if(!dialog.open)dialog.showModal();
 $('#close').focus();
}
// Short entries are paired with their labels. Use lists for independent items.
const points=(...entries)=>'<ul class="points">'+entries.map(item=>'<li>'+item+'</li>').join('')+'</ul>';
const upcoming=(...items)=>[t('추후 안내 예정','To be announced'),points(...items)];
const countLabel=n=>{
 const number='<strong class="sessionCount">'+n+'</strong>';
 return dictionary?dictionary[211].replace('{n}',number):number+t('개 예정',n===1?' planned session':' planned sessions');
};
function confPage(id){
 if(id==='sessions')return intro('세션과 연사','Sessions and speakers',t('국내외 의료인과 연구자가 통합의학 연구 결과와 임상 경험을 나눕니다.','Clinicians and researchers share their findings and clinical experience in integrative medicine.'))+
 textRows([
 [t('메인 세션','Plenary session'),countLabel(1)],
 [t('기관 주관 세션','Institute sessions'),countLabel(3)],
 [t('학회 주관 세션','Society sessions'),countLabel(6)],
 [t('발표 장소','Venue'),t('코엑스 마곡 4층 르웨스트홀·회의실','Lewest Hall and meeting rooms, 4F, COEX Magok')],
 upcoming(t('발표 주제 및 초청 연사','Presentation topics and invited speakers'),t('세션별 시간 및 장소','Session times and room assignments'))
 ])+more(btn('conference','학술 일정','Program'),venueLink(true));
 if(id==='abstracts')return intro('초록 접수','Abstract submission',t('초록 제출을 준비하실 때 아래 항목을 참고해 주세요.','Use the following checklist to prepare your abstract.'))+appBox('abstracts')+
 textRows([
 [t('제목','Title'),t('연구 주제를 간결하게 담은 제목','A concise title describing the study')],
 [t('저자 정보','Author details'),points(t('저자별 성명 및 소속','Name and affiliation of each author'),t('교신저자 연락처','Corresponding author’s contact details'))],
 [t('연구 요약','Study summary'),t('연구 목적 · 방법 · 결과 · 결론','Objectives · Methods · Results · Conclusions')],
 appRow('abstracts',t('접수 기간 및 제출 방법','Submission dates and instructions'),t('모집 분야 및 발표 형식','Topics and presentation formats'),t('초록 양식, 작성 언어 및 분량','Template, language and word limit'))
 ])+more(btn('sessions','세션 구성','Sessions'),action('calendar','행사 일정 저장','Save event dates','line'));
 if(id==='registration')return intro('학술대회 등록','Conference registration')+appBox('registration')+
 textRows([
 [t('개최 일정','Schedule'),points(t('10월 9일(토) 오후 · 개막식 및 메인 세션','Sat, Oct 9, afternoon · Opening ceremony and main session'),t('10월 10일(일) 종일 · 통합의학 학술 세션','Sun, Oct 10, full day · Integrative medicine sessions'))],
 [t('현장 참가','In person'),t('서울 코엑스 마곡 4층 르웨스트홀·회의실','Lewest Hall and meeting rooms, 4F, COEX Magok, Seoul')],
 [t('온라인 참가','Online'),t('학술 세션 생중계 예정','Live streaming planned for conference sessions')],
 [t('공식 언어','Official languages'),t('한국어 · 영어','Korean and English')],
 appRow('registration',t('사전등록 기간 및 참가 유형별 참가비','Registration dates and fees by participant type'),t('현장 참가 방법, 생중계 세션·언어 및 접속 방법','On-site attendance, streamed sessions, languages and online access'))
 ])+more(action('calendar','행사 일정 저장','Save event dates'),btn('visit','박람회 관람 안내','Visit the expo','line'));
 return '<div class="row heading">'+intro('학술 일정','Conference program')+'<div class="tabs">'+[t('전체','All'),t('10. 9 (토)','Sat, Oct 9'),t('10. 10 (일)','Sun, Oct 10')].map((v,i)=>'<button data-cday="'+(i-1)+'" aria-pressed="'+(confDay===i-1)+'">'+v+'</button>').join('')+'</div></div><div id="confTimes" aria-live="polite">'+confTimes()+'</div><p class="note">'+t('세부 시간과 연사는 확정 후 안내합니다.','Session times and speakers will be announced once confirmed.')+'</p>'+more(btn('sessions','세션 구성','Explore sessions'),action('calendar','캘린더에 추가','Add to calendar','line'));
}
function confTimes(){
 const info=[
 ['10.09',t('토요일 오후','Sat afternoon'),t('개막식 및 메인 세션','Opening ceremony and main session'),t('국내외 의료인·연구자의 통합의학 연구 발표 및 임상 경험 공유','Research and clinical perspectives from clinicians and researchers worldwide'),t('르웨스트홀','Lewest Hall')],
 ['10.10',t('일요일 종일','Sun, full day'),t('통합의학 학술 세션','Integrative medicine sessions'),t('기관·학회 주관 세션 및 분야별 임상 사례 발표','Institute and society sessions with clinical case presentations'),t('르웨스트홀·회의실','Lewest Hall & meeting rooms')]
 ];
 return info.filter((a,i)=>confDay===-1||confDay===i).map(([date,period,title,desc,place])=>'<div class="session"><b><strong>'+date+'</strong>'+period+'</b><div><h3>'+title+'</h3><p>'+desc+'</p></div><span>4F · '+place+'</span></div>').join('');
}
function expoPage(id){
 if(id==='exhibitors')return directoryPage();
 if(id==='visit')return visitors(rawRoute()==='professionals');
 if(id==='floor')return intro('행사장 배치도','Venue and floor plan',w('floorNote'))+
 '<div class="levels"><a href="#conference"><strong>4F</strong><b>'+t('국제학술대회','Conference')+'</b><span>'+t('르웨스트홀 · 회의실','Lewest Hall & meeting rooms')+'</span></a><a href="#expo"><strong>1F</strong><b>'+t('산업박람회','Industry Expo')+'</b><span>'+w('publicZone')+' · '+w('proZone')+'</span></a></div>'+
 more(venueLink(false),venueLink(true),btn('venue','오시는 길','Directions'));
 if(id==='booths')return intro('전시 참가 및 부스 신청','Exhibit at KIMIX',t('통합의학 분야의 제품과 기술을 선보일 의료기업을 위한 안내입니다.','Information for healthcare companies exhibiting products and technologies for integrative medicine.'))+appBox('booths')+
 textRows([
 [t('전시 기간','Dates'),t('2027년 10월 9일(토) – 10일(일) · 2일간','October 9–10, 2027 · Two days')],
 [t('장소 및 규모','Venue and scale'),t('코엑스 마곡 1층 전시장 · 약 300개 부스 예정','Exhibition Hall, 1F, COEX Magok · Around 300 booths planned')],
 [t('부스 유형 예시','Example booth types'),'<dl class="boothTypes"><div><dt>'+t('독립부스','Space only')+'</dt><dd>'+t('전시 공간 제공 · 참가기업 직접 설계','Floor space provided · Exhibitor designs the booth')+'</dd></div><div><dt>'+t('조립부스','Shell scheme')+'</dt><dd>'+t('전시 공간 및 기본 구조물 제공','Floor space and basic booth structure provided')+'</dd></div></dl>'],
 [t('신청 전 준비 항목','Before applying'),points(t('기업 소개','Company profile'),w('expected')+' ('+w('public')+' / '+w('pro')+' / '+w('both')+')',t('주요 전시품목','Products to exhibit'),t('희망 부스 수','Preferred number of booths'))],
 appRow('booths',t('신청 기간 및 방법','Application dates and instructions'),t('신청 가능한 부스 유형, 규격 및 제공 품목','Available booth types, dimensions and inclusions'),t('부스별 참가비 및 부대시설 비용','Booth and utility fees'),t('조기 신청·단체 할인 적용 여부','Availability of early and group discounts'),t('바이어와 참가기업 간 1:1 상담회 개최 여부 및 신청 일정','Availability and registration dates for one-to-one buyer meetings'))
 ])+more(btn('floor','전시장 안내','Venue guide'),btn('exhibitors','참가기업 목록','Exhibitors','line'));
 return intro('통합의(약)학 산업박람회','Integrative Medicine Industry Exhibition',w('two')+' '+w('overview'))+
 '<h3 class="splitTitle">'+w('choose')+'</h3>'+guidance()+
 '<div class="expoLinks">'+[['visit','badge','관람객 안내','Visitor guide','입장 방법과 건강강좌','Admission and public talks'],['exhibitors','list','참가기업 찾기','Find exhibitors','기업명, 품목, 부스번호 검색','Companies, products and booths'],['booths','booth','기업 참가 안내','Exhibitor guide','부스 유형과 신청 준비','Booth options and applications']].map(([r,s,k,e,d,f])=>'<a href="#'+r+'">'+icon(s)+'<h3>'+t(k,e)+'</h3><p>'+t(d,f)+'</p></a>').join('')+'</div>'+
 '<h3 class="fieldTitle">'+t('전시 예정 분야','Expected exhibit categories')+'</h3><ul class="fieldList">'+Object.values(categories).map(pair=>'<li>'+t(...pair)+'</li>').join('')+'</ul>';
}
function drawChannel(){
 const id=getRoute(),expo=tracks[1].includes(id),inside=expo||tracks[0].includes(id);
 $('#home').hidden=inside;
 const root=$('#channel');
 root.hidden=!inside;
 all('#menu a').forEach(a=>{a.removeAttribute('aria-current');if(a.hash==='#'+(inside&&id!=='exhibitors'?(expo?'expo':'conference'):id))a.setAttribute('aria-current','page')});
 if(!inside){root.innerHTML='';document.title='KIMIX 2027 | '+t('한국 국제통합의학 학술대회 및 박람회','Korea International Integrative Medicine Conference & Industry eXposition');return}
 const name=expo?t('산업박람회','Industry Expo'):t('국제학술대회','International Conference');
 const where=expo?t('1F 전시장','1F Exhibition Hall'):t('4F 르웨스트홀 · 회의실','4F Lewest Hall & meeting rooms');
 document.title=(id==='visit'?w(rawRoute()==='professionals'?'proVisit':'publicVisit'):t(...routes[id]))+' | '+name+' | KIMIX 2027';
 const banner='<div class="mast"><div class="wrap"><a class="backHome" href="#home">KIMIX 2027</a><h1 tabindex="-1">'+name+'</h1><div class="meta"><span>'+icon('cal')+t('2027. 10. 9 – 10','Oct 9–10, 2027')+'</span><span>'+icon('pin')+where+'</span></div><div class="weave" aria-hidden="true">'+Array.from({length:56},(_,i)=>'<i style="--n:'+i+'"></i>').join('')+'</div></div></div>';
 const tabs='<div class="channelTabs"><div class="wrap">'+tracks[+expo].map(tab=>'<a href="#'+tab+'"'+(id===tab?' aria-current="page"':'')+'>'+t(...routes[tab])+'</a>').join('')+'</div></div>';
 root.className=expo?'expo':'conf';
 root.innerHTML=banner+tabs+'<section class="wrap section subbody">'+(expo?expoPage(id):confPage(id))+'</section><div class="cross"><div class="wrap"><a href="#home">'+t('KIMIX 홈','KIMIX home')+'</a><a class="other" href="#'+(expo?'conference':'expo')+'">'+icon(expo?'mic':'pavilion')+(expo?t('4F 국제학술대회','4F Conference'):t('1F 산업박람회','1F Industry Expo'))+'</a></div></div>';
 if(id==='exhibitors')setupDirectory();
}
const records=()=>demo?samples:official;
const favKey=()=> 'kimix.2027.'+(demo?'example':'exhibitor')+'.bookmarks';
function loadMarks(key){try{return new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{return new Set()}}
const marks=new Map();
function saved(){const k=favKey();if(!marks.has(k))marks.set(k,loadMarks(k));return marks.get(k)}
const categoryLabel=x=>categories[x]?t(...categories[x]):t('기타','Other');
function localField(rec,key){
 const i=demo?samples.indexOf(rec):-1;
 if(i>=0&&dictionary&&key!=='name')return dictionary[(key==='product'?212:218)+i];
 return rec.translations?.[lang]?.[key]||(en?rec[key+'En']:rec[key])||rec[key]||rec[key+'En']||'';
}
const field=(rec,key)=>esc(localField(rec,key));
const matchText=v=>String(v).normalize('NFKC').toLowerCase().replace(/[\s\-–·.,_]/g,'');
function updateAudienceURL(){
 const hash='#exhibitors'+(audience?'-'+audience:'');
 if(location.hash!==hash){try{history.replaceState(history.state,'',hash)}catch{}}
}
function directoryPage(){
 const displayExamples=samples.length&&!official.length;
 const hero=intro('참가기업 목록','Exhibitor directory');
 if(!records().length)return hero+
 '<div class="empty"><h3>'+t('참가기업 명단은 추후 안내 예정입니다.','The exhibitor list will be announced later.')+'</h3><p>'+t('명단 공개 후 기업명, 전시품목, 부스번호로 검색하고 관심 기업을 저장할 수 있습니다.','Once the list is announced, search by name, product or booth number and save exhibitors for your visit.')+'</p>'+
 more('<a class="btn primary" href="#'+visitHref(audience)+'">'+w(audience==='pro'?'proLink':'visitorLink')+'</a>',btn('booths','전시 참가 안내','Exhibitor guide','line'),btn('floor','전시장 안내','Venue guide','line'))+'</div>'+
 (displayExamples?'<div class="demoNote"><span>'+t('미리보기 전용 · 가상 기업 6곳으로 검색 기능을 확인해 보세요.','Preview only · Explore the search with six fictitious companies.')+'</span><button id="demo">'+t('예시 목록 보기','View sample list')+'</button></div>':'');
 const warning=demo?'<div class="demoNote"><span>'+t('가상 기업과 부스번호로 만든 예시입니다. 실제 참가기업 명단은 추후 안내 예정입니다.','Sample companies and booths only. The actual exhibitor list will follow.')+'</span><button id="demo">'+t('예시 닫기','Close sample')+'</button></div>':'';
 const segment='<div class="segments chips" role="group" aria-label="'+w('audience')+'"><b>'+w('audience')+'</b>'+['','public','pro'].map(key=>'<button data-audience="'+key+'" aria-pressed="'+(audience===key)+'">'+(key?w(key):t('전체','All'))+'</button>').join('')+'</div>';
 return hero+warning+segment+'<div class="finder"><label>'+icon('search')+'<input id="query" type="search" autocomplete="off" aria-label="'+t('참가기업 검색','Search directory')+'" placeholder="'+t('기업명, 전시품목, 부스번호 검색','Company, product or booth number')+'" value="'+esc(query)+'"></label><button id="onlySaved" aria-pressed="'+onlySaved+'">'+icon('save')+t('관심 기업','Saved')+' <span></span></button></div><div class="chips">'+['',...new Set(records().map(r=>r.category))].map(key=>'<button aria-pressed="'+(filter===key)+'" data-filter="'+esc(key)+'">'+(key?categoryLabel(key):t('전체','All'))+'</button>').join('')+'</div><div class="resultsTop"><strong id="count" aria-live="polite"></strong><button data-reset>'+t('검색 초기화','Reset search')+'</button></div><div id="results"></div><p class="note">'+t('관심 기업은 현재 브라우저에만 저장됩니다.','Bookmarks are saved only in this browser.')+'</p>';
}
function setupDirectory(){
 if($('#demo'))$('#demo').onclick=()=>{demo=!demo;filter=query='';onlySaved=false;drawChannel();const el=$('#query')||$('#demo');if(el)el.focus({preventScroll:true})};
 if(!$('#query'))return;
 all('[data-audience]').forEach(b=>b.onclick=()=>{audience=b.dataset.audience;updateAudienceURL();drawResults()});
 $('#query').oninput=e=>{query=e.target.value;drawResults()};
 $('#onlySaved').onclick=()=>{onlySaved=!onlySaved;drawResults()};
 all('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;drawResults()});
 drawResults();
}
function saveBtn(i,full=false){
 const rec=records()[i],on=saved().has(rec.id);
 const label=on?t('관심 기업 해제','Remove bookmark'):t('관심 기업 저장','Save exhibitor');
 return '<button class="'+(full?'btn primary':'bookmark')+'" data-save="'+i+'" aria-pressed="'+on+'" aria-label="'+field(rec,'name')+' '+label+'">'+icon('save')+(full?label:'')+'</button>';
}
function drawResults(){
 const q=matchText(query);
 const list=records().map((rec,i)=>[rec,i]).filter(([rec])=>(!audience||rec.audience==='both'||rec.audience===audience)&&(!filter||rec.category===filter)&&(!onlySaved||saved().has(rec.id))&&
 [rec.name,rec.nameEn,rec.product,rec.productEn,rec.booth,localField(rec,'name'),localField(rec,'product'),categoryLabel(rec.category),...(categories[rec.category]||[])].some(v=>v&&matchText(v).includes(q)));
 all('[data-audience]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.audience===audience));
 $('#onlySaved span').textContent=records().filter(rec=>saved().has(rec.id)).length;
 $('#onlySaved').setAttribute('aria-pressed',onlySaved);
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===filter));
 $('#count').textContent=(demo?t('예시 ','Sample · '):'')+(dictionary?dictionary[29]+' · '+list.length:t('총 '+list.length+'개 기업',list.length+' exhibitor'+(list.length===1?'':'s')));
 $('#results').innerHTML=list.map(([rec,i])=>'<div class="result"><button data-card="'+i+'"><span class="booth">'+esc(rec.booth||t('추후 안내','TBA'))+'</span><strong>'+field(rec,'name')+'</strong><span class="product">'+field(rec,'product')+'</span><span class="cat">'+categoryLabel(rec.category)+(audienceLabel(rec)?'<small>'+audienceLabel(rec)+'</small>':'')+'</span></button>'+saveBtn(i)+'</div>').join('')||'<div class="empty"><h3>'+t('조건에 맞는 기업이 없습니다.','No matching exhibitors.')+'</h3><button class="btn line" data-reset>'+t('전체 목록 보기','Show all exhibitors')+'</button></div>';
}
function companyInfo(i){
 const rec=records()[i];
 const site=typeof rec.url==='string'&&/^https:\/\/[^\s/]+/i.test(rec.url)?'<a class="btn line" rel="noopener noreferrer" target="_blank" href="'+esc(rec.url)+'">'+t('기업 홈페이지','Company website')+'</a>':'';
 pop((demo?t('[예시] ','[Sample] '):'')+localField(rec,'name'),'<p>'+field(rec,'description')+'</p>'+textRows([[t('부스','Booth'),'1F · '+esc(rec.booth||t('추후 안내','TBA'))],[t('분야','Category'),categoryLabel(rec.category)],...(audienceLabel(rec)?[[w('audience'),audienceLabel(rec)]]:[]),[t('전시품목','Product'),field(rec,'product')]])+saveBtn(i,true)+site);
}
function go(){
 if(getRoute()==='exhibitors'){
  audience=routeType(rawRoute());
  if(audience){filter=query='';onlySaved=false}
 }
 if(dialog.open)dialog.close();
 drawChannel();
 const dest=getRoute()||'home',home=$('#home');
 if(home.hidden||!['about','program','feature','venue','guide'].includes(dest)){
  window.scrollTo({top:0,behavior:'instant'});
  if(home.hidden)$('#channel h1').focus({preventScroll:true});
 }else document.getElementById(dest).scrollIntoView({behavior:'instant'});
}
window.addEventListener('hashchange',go);
$('#top').onclick=()=>window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});
document.addEventListener('click',e=>{
 const el=e.target.closest('a,button');
 if(!el)return;
 if(el.hash==='#main'){e.preventDefault();$('main').focus();window.scrollTo({top:0,behavior:'instant'});return}
 if(el.matches('a[href^="#"]')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
  if(dialog.open)dialog.close();
  if(el.hash===location.hash){e.preventDefault();go()}
 }
 if(el.hasAttribute('data-slide')){
  slide+=Number(el.dataset.slide);drawNews();$('[data-slide="'+el.dataset.slide+'"]')?.focus({preventScroll:true});
 }
 if(el.hasAttribute('data-apply')){
  const key=el.dataset.apply;
  if(!addressOf(key)||el.getAttribute('href')!==addressOf(key)){
   e.preventDefault();dialog.dataset.active=key;appDialog(key);
  }
 }
 if(el.hasAttribute('data-cday')){
  confDay=Number(el.dataset.cday);
  all('[data-cday]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.cday===confDay));
  $('#confTimes').innerHTML=confTimes();
 }
 if(el.hasAttribute('data-reset')){
  filter=query=audience='';onlySaved=false;updateAudienceURL();$('#query').value='';drawResults();$('#query').focus()
 }
 if(el.hasAttribute('data-card'))companyInfo(+el.dataset.card);
 if(el.hasAttribute('data-save')){
  const i=+el.dataset.save,id=records()[i].id,set=saved();
  if(set.has(id))set.delete(id);else set.add(id);
  try{localStorage.setItem(favKey(),JSON.stringify([...set]))}catch{}
  drawResults();
  if(dialog.open){el.outerHTML=saveBtn(i,true);$('#modalBody [data-save]').focus({preventScroll:true})}
  else ($('[data-save="'+i+'"]')||$('#onlySaved')).focus({preventScroll:true});
 }
});
dialog.addEventListener('close',()=>{dialog.dataset.active=''});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncTime()});
window.addEventListener('pageshow',syncTime);
installLanguages();
refreshAtBoundary();
render(initialLanguage());
if(location.hash)go();

// Only the editor window sends preview data. Published content always comes from the server.
const previewMode=self!==top&&new URLSearchParams(location.search).has('preview');
let revision='',pulling=false,pending=false,wakeTimer,liveChannel;
function applySettings(data){
 const field=document.activeElement?.id;
 const openFAQ=all('#faq details').map(d=>d.open);
 const mode=dialog.open&&dialog.dataset.active;
 settings=data;official=KM.entries(data.companies);
 slide=0;lastSnapshot=snapshot();render(lang);
 clearTimeout(nextSchedule);refreshAtBoundary();
 all('#faq details').forEach((el,i)=>el.open=!!openFAQ[i]);
 if(mode==='attend')attend();
 else if(KM.forms.includes(mode))appDialog(mode);
 else if(dialog.open&&$('#modalBody [data-save]'))dialog.close();
 if(field==='query')$('#query')?.focus({preventScroll:true});
}
async function pull(){
 if(previewMode||document.hidden)return;
 if(pulling){pending=true;return}
 pulling=true;clearTimeout(wakeTimer);
 let delay=30000;
 try{
  const res=await fetch('/api/cms?action=public&since='+encodeURIComponent(revision),{cache:'no-store',signal:AbortSignal.timeout(12000)});
  if(!res.ok)throw Error('unavailable');
  const r=await res.json();
  if(r.doc){applySettings(r.doc);revision=r.rev}
  if(r.next)delay=Math.max(1200,Math.min(delay,r.next-Date.now()+200));
 }catch{
  // Static program and directions stay accessible when the store is temporarily unavailable.
  delay=15000;
 }finally{
  pulling=false;wakeTimer=setTimeout(pull,pending?1:delay);pending=false;
 }
}
if(previewMode){
 window.addEventListener('message',ev=>{
  if(ev.origin!==location.origin||ev.source!==parent||ev.data?.type!=='kimix:preview')return;
  applySettings(ev.data.doc);
  if(location.hash)go();
 });
 parent.postMessage({type:'kimix:ready'},location.origin);
}else{
 try{liveChannel=new BroadcastChannel('kimix-2027-cms');liveChannel.onmessage=pull}catch{}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)pull()});
 window.addEventListener('pageshow',e=>{if(e.persisted)pull()});
 window.addEventListener('online',pull);
 pull();
}
