const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sections={banners:'공지·배너',copy:'홈페이지 문구',forms:'접수 창구',companies:'참가기업',export:'게시 기록·백업'};
const sectors={diagnosis:'진단·영상',digital:'디지털 헬스',rehab:'재활·의료기기',medicine:'통합의약',wellness:'건강관리',other:'기타'};
const audience={'':'선택 전',public:'일반 관람객',pro:'국내외 전문가',both:'일반 관람객 및 전문가'};
const targets={home:'홈',about:'행사 소개',conference:'학술 일정',sessions:'세션·연사',abstracts:'초록 접수',registration:'학술대회 등록',expo:'산업박람회',visit:'일반 관람·건강강좌',professionals:'전문가 관람',exhibitors:'참가기업',floor:'배치도',booths:'부스 신청',program:'전체 일정',venue:'오시는 길'};
let doc=KM.empty(),page='banners',feedbackTime,unsaved=false,previous=null,meta={},previewDoc=null,editing='ko',demoSite=false,account='',busy=false;
function info(message,bad=false){
 const box=$('#feedback');box.textContent=message;box.className=bad?'error':'';
 clearTimeout(feedbackTime);feedbackTime=setTimeout(()=>box.textContent='',bad?8500:4200);
}
function update(){unsaved=true;$('#saveState').textContent='저장하지 않은 변경 사항'}
function persist(){update();stats()}
function backupPrevious(){previous=JSON.stringify(doc)}
function stats(){
 $('#nav').innerHTML=Object.entries(sections).map(([id,label])=>'<button data-view="'+id+'" class="'+(id===page?'active':'')+'" '+(id===page?'aria-current="page"':'')+'>'+label+(Array.isArray(doc[id])?'<small>'+doc[id].length+'</small>':id==='forms'?'<small>'+KM.forms.length+'</small>':'')+'</button>').join('');
}
const button=(act,title,idx='',cls='')=>'<button data-act="'+act+'" data-index="'+idx+'" class="'+cls+'">'+title+'</button>';
const field=(obj,path,k,label,kind='text',wide=false,placeholder='')=>{
 const prop=' data-field="'+path+'.'+k+'"',v=esc(obj[k]),ph=' placeholder="'+esc(placeholder)+'"';
 let input='<input type="'+kind+'"'+prop+ph+' value="'+v+'">';
 if(kind==='area')input='<textarea '+prop+ph+' rows="2">'+v+'</textarea>';
 if(typeof kind==='object')input='<select'+prop+'>'+Object.entries(kind).map(([code,name])=>'<option value="'+code+'"'+(obj[k]===code?' selected':'')+'>'+name+'</option>').join('')+'</select>';
 return '<label class="field '+(wide?'full':'')+'">'+label+input+'</label>';
};
const active=(v,k)=>'<label class="check"><input type="checkbox" data-field="'+k+'.active"'+(v.active?' checked':'')+'>게시 시 공개</label>';
function phaseTag(obj){
 const state=KM.phase(obj),waiting=state==='ready'&&obj.mode==='open'&&KM.period(obj).a>Date.now()&&KM.safeURL(obj.url);
 return '<span class="tag '+(state==='open'?'on':state==='closed'?'off':'')+'">'+(waiting?'시작 예약':state==='open'?'접수 중':state==='closed'?'마감':obj.mode==='open'?'설정 확인':'준비 중')+'</span>';
}
function formCard(k){
 const v=doc.forms[k],path='forms.'+k;
 return '<section class="block"><div class="row"><h2>'+labels[k]+'</h2><div id="state-'+k+'">'+phaseTag(v)+'</div></div><div class="grid">'+
 field(v,path,'mode','접수 상태',modes,true)+field(v,path,'url','기본 접수 주소','url',false,'https://')+
 field(v,path,'urlEn','외국어용 접수 주소 · 선택','url',false,'비워 두면 기본 주소 사용')+
 field(v,path,'start','시작 시각 · 선택','datetime-local')+field(v,path,'end','마감 시각 · 선택','datetime-local')+
 '</div><div class="tools spaced">'+button('checkForm','해당 화면 미리보기',k)+'</div></section>';
}
function tile(b){
 return (KM.image(b.image)?'<img src="'+b.image+'" alt="'+esc(b.alt)+'">':'')+'<div><em>공지사항</em><strong>'+esc(b.title||'배너 제목')+'</strong><p>'+esc(b.body)+'</p></div>';
}
function bannerTag(b){
 const {a,b:end,good}=KM.period(b);
 const state=!b.active?'비공개':!good?'기간 확인':!b.title.trim()?'제목 필요':a>Date.now()?'게시 예약':end<=Date.now()?'게시 종료':'게시 시 노출';
 return '<span class="tag '+(KM.visible(b)?'on':'')+'">'+state+'</span>';
}
function bannerCard(b,i){
 const path='banners.'+i;
 return '<section class="block" id="banner'+i+'"><div class="row"><h2>배너 '+(i+1)+'</h2><div class="tools"><div id="bannerTag'+i+'">'+bannerTag(b)+'</div>'+active(b,path)+'</div></div>'+
 '<div class="tile" id="tile'+i+'">'+tile(b)+'</div><div class="grid">'+field(b,path,'title','제목','text',false,'화면에 표시할 제목')+
 field(b,path,'titleEn','영문 제목 · 선택')+field(b,path,'body','내용 · 선택','area')+field(b,path,'bodyEn','영문 내용 · 선택','area')+
 '<label class="field full">링크 · 선택<input list="routes" data-field="'+path+'.url" placeholder="내부 메뉴 선택 또는 https://로 시작하는 주소" value="'+esc(b.url)+'"></label>'+
 field(b,path,'start','게시 시작 · 선택','datetime-local')+field(b,path,'end','게시 종료 · 선택','datetime-local')+
 '<label class="field full">배너 이미지 · 선택<input type="file" data-picture="'+i+'" accept="image/png,image/jpeg,image/webp"></label>'+
 (b.image?field(b,path,'alt','이미지 대체 텍스트')+field(b,path,'altEn','영문 대체 텍스트 · 선택'):'')+
 '</div><div class="row spaced"><div class="tools">'+(i?button('up','위로',i,'mini'):'')+(i<doc.banners.length-1?button('down','아래로',i,'mini'):'')+(b.image?button('removeImage','이미지 제거',i,'mini'):'')+'</div>'+button('delBanner','배너 삭제',i,'mini warn')+'</div></section>';
}
// UTF-8 CSV with quoted fields, embedded commas, doubled quotes and multi-line descriptions.
const columns={id:'기업ID',name:'기업명',nameEn:'영문 기업명',category:'분야',audience:'관람 대상',product:'주요 전시품목',productEn:'영문 전시품목',booth:'부스 번호',description:'기업 소개',descriptionEn:'영문 소개',url:'홈페이지',active:'공개 여부'};
function parseCSV(text){
 const rows=[];let row=[],field='',quoted=false,afterQuote=false;
 text=text.replace(/^\uFEFF/,'')+'\n';
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quoted){
   if(c==='"'){
    if(text[i+1]==='"'){field+='"';i++}
    else {quoted=false;afterQuote=true}
   }else field+=c;
  }else if(c===','||c==='\r'||c==='\n'){
   row.push(field.trim());field='';afterQuote=false;
   if(c!==','){
    if(row.some(Boolean))rows.push(row);
    row=[];
    if(c==='\r'&&text[i+1]==='\n')i++;
   }
  }else if(c==='"'&&!field&&!afterQuote)quoted=true;
  else if(afterQuote&&!/\s/.test(c))throw Error('CSV 따옴표 뒤에 구분 기호가 없습니다.');
  else field+=c;
 }
 if(quoted)throw Error('CSV에 닫히지 않은 따옴표가 있습니다.');
 return rows;
}
function loadCompanies(text,current){
 const [head,...rows]=parseCSV(text);
 if(!head||!rows.length||head.join(',')!==Object.values(columns).join(','))throw Error('CSV 양식의 첫 행을 그대로 유지하고 기업 정보를 한 행 이상 입력해 주세요.');
 const lookup=(map,val)=>Object.keys(map).find(k=>map[k]===val||k===val);
 const seen=new Set(),existing=new Map(current.map(c=>[c.id,c]));
 let updated=0;
 for(const [i,row] of rows.entries()){
  const line='CSV '+(i+2)+'행의 ';
  if(row.length!==head.length)throw Error(line+'열 개수를 확인하세요.');
  const x=Object.fromEntries(Object.keys(columns).map((k,i)=>[k,row[i]]));
  if(!/^[A-Za-z0-9._-]{1,70}$/.test(x.id)||seen.has(x.id))throw Error(line+'기업ID를 확인하세요. 서로 다른 영문·숫자 ID를 사용하세요.');
  if(!x.name||!x.product)throw Error(line+'기업명과 전시품목을 입력하세요.');
  x.category=lookup(sectors,x.category);
  x.audience=x.audience==='양쪽'?'both':lookup(audience,x.audience);
  if(!x.category||!x.audience)throw Error(line+'분야와 관람 대상을 확인하세요.');
  if(x.url&&!KM.safeURL(x.url))throw Error(line+'홈페이지는 https://로 시작해야 합니다.');
  if(!['공개','비공개',''].includes(x.active))throw Error(line+'공개 여부는 공개 또는 비공개로 입력하세요.');
  x.active=x.active==='공개';
  if(existing.has(x.id))updated++;
  existing.set(x.id,{...existing.get(x.id),...x});seen.add(x.id);
 }
 return {rows:[...existing.values()],updated,added:rows.length-updated};
}
const csvTools='<details class="block"><summary>참가기업 CSV 일괄 등록</summary><p>빈 양식을 내려받아 첫 행을 유지하고 엑셀에서 CSV UTF-8로 저장하세요. 같은 기업ID는 덮어쓰고, 다른 기업은 유지합니다. 공개 여부를 비우면 비공개로 등록됩니다.</p><p class="minor">필수 항목은 기업ID(예시 K001), 기업명, 분야, 관람 대상, 주요 전시품목입니다.</p><p class="minor">분야는 '+Object.values(sectors).join(' / ')+' 중 하나를 입력하세요.</p><p class="minor">관람 대상은 일반 관람객 / 국내외 전문가 / 양쪽 중 하나를 입력하세요. 공개 여부는 공개 / 비공개로 표시합니다.</p><div class="tools spaced"><button data-act="template">CSV 양식 받기</button><button data-act="csv" class="dark">기업 CSV 불러오기</button></div></details>';

function companyCard(c,i,open){
 const path='companies.'+i;
 return '<details class="block" id="co'+i+'" '+(open?'open':'')+'><summary><b id="name'+i+'">'+esc(c.name||'새 참가기업')+'</b><span id="label'+i+'">'+companySummary(c)+'</span></summary><div class="grid">'+active(c,path)+
 '<div></div>'+field(c,path,'name','기업명')+field(c,path,'nameEn','영문 기업명 · 선택')+
 field(c,path,'audience','관람 대상',audience)+field(c,path,'category','분야',sectors)+
 field(c,path,'product','주요 전시품목')+field(c,path,'productEn','영문 전시품목 · 선택')+
 field(c,path,'description','기업·전시 소개 · 선택','area')+field(c,path,'descriptionEn','영문 소개 · 선택','area')+
 field(c,path,'booth','부스 번호 · 선택')+field(c,path,'url','기업 홈페이지 · 선택','url',false,'https://')+
 '</div><div class="row spaced"><p class="minor">식별자 '+esc(c.id)+'</p>'+button('delCompany','기업 삭제',i,'mini warn')+'</div></details>';
}
function companySummary(c){return esc([c.active?'공개':'비공개',audience[c.audience],c.booth].filter(Boolean).join(' · '))}
const languages={ko:'한국어',en:'English','zh-Hans':'简体中文','zh-Hant':'繁體中文',ja:'日本語',vi:'Tiếng Việt',th:'ไทย',id:'Bahasa Indonesia',hi:'हिन्दी',es:'Español',pt:'Português',fr:'Français',de:'Deutsch',ru:'Русский',ar:'العربية'};
function copyPanel(){
 const c=doc.copy[editing]??={};
 const names={aboutTitle:'행사 소개 제목',aboutBody:'행사 소개 본문',inviteShort:'첫 화면의 건강강좌 바로가기',invite:'허준축제 초대 제목',inviteBody:'허준축제 초대 본문',publicBrief:'일반 관람객 안내',proBrief:'국내외 전문가 안내'};
 const row=k=>{
  const base=aboutDefault[editing]?.[k]||KM_COPY[editing]?.[k]||'';
  return field({[k]:c[k]||base},'copy.'+editing,k,names[k],['inviteShort','invite'].includes(k)?'text':'area',true,base||'비워 두면 기존 번역을 표시합니다.');
 };
 return '<p>언어별로 소개와 관람 안내를 수정합니다. 비운 항목은 기존 문구로 돌아갑니다.</p><label class="locale">수정할 언어<select id="locale">'+Object.entries(languages).map(([k,n])=>'<option value="'+k+'"'+(k===editing?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
 '<section class="block"><h2>행사 소개</h2><div class="grid">'+copyKeys.slice(0,2).map(row).join('')+'</div></section><section class="block"><h2>허준축제와 1층 전시장</h2><div class="grid">'+copyKeys.slice(2).map(row).join('')+'</div><div class="tools spaced">'+button('checkForm','일반 관람 미리보기','visit')+button('checkForm','전문가 관람 미리보기','professionals')+'</div></section>';
}
function stampLabel(v){
 return v?'#'+v.number+' · '+new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'medium',timeStyle:'short'}).format(new Date(v.at))+' · '+v.by:'기록 없음';
}
function exportSection(){
 return '<p>게시 내역을 불러와 검토할 수 있습니다. 다시 게시하기 전까지 홈페이지는 그대로 유지됩니다.</p>'+
 '<section class="block"><h2>서버에 저장한 버전</h2><p class="history">최근 저장　'+esc(stampLabel(meta.draft))+'<br>현재 게시　'+esc(stampLabel(meta.live))+'<br>직전 게시　'+esc(stampLabel(meta.previous))+'</p><div class="tools spaced">'+button('reload','최신 초안 불러오기')+(meta.live?button('live','현재 게시본 불러오기'):'')+(meta.previous?button('previous','직전 게시본 불러오기'):'')+'</div></section>'+
 '<section class="block"><h2>백업과 복원</h2><p>비공개 항목도 포함됩니다. 운영진만 보관하세요. v2.0 편집기에서 저장한 JSON과 기존 배포본의 content.js도 불러올 수 있습니다.</p><div class="tools spaced">'+button('backup','JSON 백업','','dark')+button('import','백업 불러오기')+(previous?button('restore','직전 편집 복원'):'')+'</div></section>'+
 '<p class="help">초안 전체 한도는 2.5MB입니다. 이미지는 업로드할 때 자동으로 줄입니다. 신청서와 결제는 연결한 외부 접수 사이트에서 처리합니다.</p>';
}
function preview(route){
 previewDoc=publicData(doc);
 const lang=page==='copy'?editing:'ko';
 $('#preview iframe').src='/?preview=1&lang='+lang+'#'+(route==='talks'?'visit':route||'home');
 $('#preview').showModal();
}
window.addEventListener('message',ev=>{
 const dest=$('#preview iframe').contentWindow;
 if(!previewDoc||ev.source!==dest||ev.origin!==location.origin||ev.data?.type!=='kimix:ready')return;
 dest.postMessage({type:'kimix:preview',doc:previewDoc},location.origin);
});
function render(open=-1){
 stats();
 let h='<h1>'+sections[page]+'</h1>';
 if(page==='forms')h+='<p>준비 중에는 안내 창이 열립니다. 접수 개시를 선택하고 주소를 넣으면 외부 접수 페이지로 연결됩니다.</p><div class="help">시작과 마감은 한국 시간입니다. 시각을 비우면 게시 즉시 시작하거나 수동으로 마감할 수 있습니다. 외부 접수 시스템에도 같은 기간을 설정하세요.</div>'+KM.forms.map(formCard).join('')+'<section class="block"><h2>문의처</h2><div class="grid">'+field(doc,'root','email','공개용 사무국 이메일 · 선택','email',true,'입력하면 홈페이지 하단에 문의 버튼 표시')+'</div></section>';
 if(page==='banners'){
  const add=button('example','허준축제 예시 넣기')+button('addBanner','배너 추가','','main');
  h+='<p>홈 상단에 노출되는 공지를 관리합니다. 노출할 배너가 여러 개면 방문자가 순서대로 넘겨볼 수 있습니다.</p><div class="help">게시 시각은 한국 시간(KST)이며 비어 있는 기간에는 제한이 없습니다. 영문을 입력하면 한국어 외의 화면에서 사용합니다. 이미지는 JPG, PNG, WebP를 지원합니다.</div><datalist id="routes">'+Object.entries(targets).map(([id,n])=>'<option value="#'+id+'">'+n+'</option>').join('')+'</datalist>';
  h+=doc.banners.length?'<div class="tools sectionTools">'+add+'</div>'+doc.banners.map(bannerCard).join(''):'<section class="empty"><img src="/mark.svg" alt=""><h2>첫 배너를 추가해 보세요</h2><p>게시할 공지가 없으면 배너 영역은 자동으로 숨겨집니다.</p><div class="tools">'+add+'</div></section>';
 }
 if(page==='companies')h+='<p>일반 관람객과 국내외 전문가 중 어떤 분께 소개할 전시인지 선택하세요. 두 대상 모두 선택할 수 있습니다.</p><div class="tools sectionTools">'+button('addCompany','기업 추가','','main')+button('checkForm','목록 미리보기','exhibitors')+'</div><p class="minor">공개할 수 있는 기업명과 전시 정보만 입력하세요. 부스 번호를 비우면 추후 안내로 표시됩니다.</p>'+csvTools+(doc.companies.length?doc.companies.map((v,i)=>companyCard(v,i,i===open)).join(''):'<div class="empty"><h2>등록된 기업이 없습니다</h2><p>공개할 기업을 등록하면 검색과 관심 기업 기능이 활성화됩니다.</p></div>');
 if(page==='copy')h+=copyPanel();
 if(page==='export')h+=exportSection();
 $('#panel').innerHTML=h;
}
function download(blob,filename){
 const a=document.createElement('a'),url=URL.createObjectURL(blob);
 a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),45000);
}
function revert(label){
 if(!confirm(label+' 현재 내용은 직전 변경으로 보관됩니다.'))return false;
 backupPrevious();return true;
}
const newBanner=()=>({...Object.fromEntries(bannerKeys.map(k=>[k,''])),active:true});
const newCompany=()=>({...Object.fromEntries(companyKeys.map(k=>[k,''])),id:'kimix-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),category:'diagnosis',active:true});
function focusItem(id){const el=$('#'+id);el?.scrollIntoView({block:'center'});el?.querySelector('input[type=text]')?.focus({preventScroll:true})}
document.addEventListener('input',event=>{
 const el=event.target;if(!el.dataset.field)return;
 const [type,index,field]=el.dataset.field.split('.');
 const obj=type==='root'?doc:doc[type][index];
 obj[field||index]=el.type==='checkbox'?el.checked:el.value;
 if(type==='forms')$('#state-'+index).innerHTML=phaseTag(obj);
 if(type==='banners'){
  $('#tile'+index).innerHTML=tile(obj);
  $('#bannerTag'+index).innerHTML=bannerTag(obj);
 }
 if(type==='companies'){
  $('#name'+index).textContent=obj.name||'새 참가기업';
  $('#label'+index).textContent=companySummary(obj);
 }
 update();
});
document.addEventListener('change',async event=>{
 const el=event.target;
 if(el.id==='locale'){editing=el.value;render();return}
 if(!el.files?.[0])return;
 const f=el.files[0];el.value='';
 try{
  if(el.id==='csv'){
   if(f.size>5000000)throw Error('5MB 이하의 UTF-8 CSV를 선택하세요.');
   const imported=loadCompanies(await f.text(),doc.companies);
   if(!revert('신규 '+imported.added+'개 기업을 추가하고 기존 '+imported.updated+'개 기업을 수정할까요?'))return;
   doc.companies=imported.rows;persist();render();info('참가기업 명단을 반영했습니다. 공개 여부를 확인하세요.');return;
  }
  if(el.id==='import'){
   if(f.size>30000000)throw Error('백업 파일은 30MB 이내로 선택하세요.');
   const raw=(await f.text()).trim().replace(/^window\.KIMIX_CONTENT\s*=\s*/,'').replace(/;$/,'');
   const loaded=unpack(JSON.parse(raw));
   if(!revert('선택한 파일로 편집 내용을 교체할까요?'))return;
   doc=loaded;persist();render();info('설정을 불러왔습니다.');return;
  }
  if(!el.hasAttribute('data-picture'))return;
  const i=Number(el.dataset.picture),target=doc.banners[i];
  if(f.size>15000000||!['image/jpeg','image/webp','image/png'].includes(f.type))throw Error('15MB 이하 JPG, PNG, WebP 이미지를 선택해 주세요.');
  const pic=await createImageBitmap(f);
  let scale=Math.min(1,1800/Math.max(pic.width,pic.height)),out='';
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  for(let j=0;j<5;j++){
   canvas.width=Math.max(1,Math.round(pic.width*scale));canvas.height=Math.max(1,Math.round(pic.height*scale));
   ctx.drawImage(pic,0,0,canvas.width,canvas.height);
   out=canvas.toDataURL('image/webp',.89);
   if(KM.image(out)&&out.length<450000)break;
   scale*=.76;
  }
  pic.close();if(!KM.image(out))throw Error('더 작은 이미지를 사용해 주세요.');
  if(doc.banners[i]!==target)throw Error('배너 순서가 바뀌었습니다. 다시 선택해 주세요.');
  target.image=out;persist();render();$('#banner'+i+' [data-field$=".alt"]').focus();info('이미지에 담긴 내용을 대체 텍스트로 적어 주세요.');
 }catch(error){info(error instanceof SyntaxError?'설정 파일 형식이 맞지 않습니다.':error.message,true)}
});
document.addEventListener('click',ev=>{
 const target=ev.target.closest('button');if(!target)return;
 if(target.dataset.view){page=target.dataset.view;render();window.scrollTo(0,0);return}
 const act=target.dataset.act,index=target.dataset.index,i=Number(index);
 try{
  if(['publish','save','logout','live','previous','reload'].includes(act)){perform(act);return}
  if(act==='preview'||act==='checkForm'){preview(index||(page==='companies'?'exhibitors':page==='copy'?'about':page==='forms'?'registration':'home'));return}
  if(act==='close'){$('#preview').close();return}
  if(act==='mobile'||act==='wide'){
   $('#preview iframe').style.maxWidth=act==='mobile'?'390px':'100%';
   for(const b of document.querySelectorAll('#preview button'))b.classList.toggle('activeSize',b===target);
   return;
  }
  if(act==='backup'){download(new Blob([JSON.stringify(doc,null,2)],{type:'application/json'}),'KIMIX_2027_v2.1_'+new Date().toISOString().slice(0,19).replace(/:/g,'-')+'.json');return}
  if(act==='template'){download(new Blob(['\uFEFF'+Object.values(columns).join(',')+'\r\n'],{type:'text/csv;charset=utf-8'}),'KIMIX_2027_Exhibitors.csv');return}
  if(act==='csv'){$('#csv').click();return}
  if(act==='import'){$('#import').click();return}
  if(act==='restore'&&previous){
   const before=unpack(JSON.parse(previous));if(!revert('직전 삭제 또는 불러오기 전으로 돌아갈까요?'))return;
   doc=before;persist();render();return;
  }
  if(act==='addCompany'){
   doc.companies.unshift(newCompany());persist();render(0);focusItem('co0');return;
  }
  if(act==='addBanner'||act==='example'){
   const b=newBanner();
   if(act==='example')Object.assign(b,{title:'허준축제를 찾은 여러분을 초대합니다',body:'코엑스 마곡 1층에서 시민 건강강좌와 통합의학 전시를 만나보세요.',titleEn:'Join us at KIMIX during the Heo Jun Festival',bodyEn:'Explore public health talks and integrative medicine exhibits on the first floor of COEX Magok.',url:'#visit'});
   doc.banners.push(b);persist();render();focusItem('banner'+(doc.banners.length-1));return;
  }
  if(act==='delCompany'||act==='delBanner'){
   if(!revert('이 항목을 삭제할까요?'))return;
   doc[act==='delCompany'?'companies':'banners'].splice(i,1);persist();render();return;
  }
  if(act==='removeImage'){backupPrevious();Object.assign(doc.banners[i],{image:'',alt:'',altEn:''});persist();render();focusItem('banner'+i);return}
  if(act==='up'||act==='down'){
   const j=i+(act==='up'?-1:1);if(!doc.banners[j])return;
   [doc.banners[i],doc.banners[j]]=[doc.banners[j],doc.banners[i]];
   persist();render();focusItem('banner'+j);
  }
 }catch(e){info(e.message,true)}
});
$('#preview').addEventListener('close',()=>{$('#preview iframe').src='about:blank';previewDoc=null});
window.addEventListener('beforeunload',e=>{if(unsaved){e.preventDefault();e.returnValue=''}});
function promptLogin(message='',bad=false){
 $('#gate').hidden=false;$('#workspace').hidden=true;$('#fields').hidden=false;
 $('#notice').textContent=message||'승인된 운영진 계정으로 로그인하세요.';
 $('#notice').className=bad?'error':'';
 $('#password').value='';$('#username').focus();
}
async function request(action,body){
 const init={cache:'no-store',credentials:'same-origin',headers:{'X-Kimix-Admin':'1'},signal:AbortSignal.timeout(20000)};
 if(body){init.method='POST';init.headers['Content-Type']='application/json';init.body=JSON.stringify(body)}
 let result,r;
 try{r=await fetch('/api/cms?action='+action,init);result=await r.json()}
 catch{throw Error('관리 서버에 연결할 수 없습니다. 새로고침 전에 작업을 백업해 주세요.')}
 if(!r.ok){
  if(r.status===409)$('#conflict').hidden=false;
  if(r.status===401&&action!=='login')promptLogin('로그인이 만료되었습니다. 다시 로그인하면 편집을 이어갈 수 있습니다.');
  throw Object.assign(Error(result.error||'저장하지 못했습니다.'),{status:r.status});
 }
 return result;
}
function showStatus(){
 const live=meta.live;
 $('#last').textContent=live?'최근 게시 '+stampLabel(live):'첫 게시 전입니다.';
 $('#saveState').textContent=unsaved?'저장하지 않은 변경 사항':meta.draft?(meta.draft.number===live?.number?'게시 완료':'서버에 초안 저장됨'):'새 초안';
}
async function start(force=false){
 const data=await request('state');
 if(!unsaved||force||data.user!==account){
  doc=unpack(data.doc);meta=data.meta;unsaved=false;previous=null;$('#conflict').hidden=true;
 }else if(data.meta.rev!==meta.rev)$('#conflict').hidden=false;
 account=data.user;demoSite=data.preview;
 $('#workspace').toggleAttribute('data-demo',demoSite);
 $('#identity').textContent=demoSite?'비공개 테스트 · kimix.kr과 별도로 저장됩니다.':account+' 님 · 한국 시간 기준';
 $('#gate').hidden=true;$('#workspace').hidden=false;
 showStatus();render();
}
function lock(on){busy=on;$('#workspace').inert=on;$('#fields').disabled=on}
async function perform(act){
 if(busy)return;
 lock(true);
 try{
  if(act==='logout'){
   if(unsaved&&!confirm('저장하지 않은 변경 사항을 버리고 로그아웃할까요?'))return;
   if(!demoSite)await request('logout',{});
   unsaved=false;previous=null;doc=KM.empty();$('#panel').replaceChildren();$('#workspace').hidden=true;
   if(demoSite){window.top.location.href='/signout-with-chatgpt?return_to=/';return}
   location.replace('/admin');return;
  }
  if(act==='reload'){
   if(unsaved&&!confirm('저장하지 않은 내용을 버리고 서버에서 다시 불러올까요?'))return;
   await start(true);info('최신 초안을 불러왔습니다.');return;
  }
  if(act==='previous'||act==='live'){
   const data=await request(act);
   if(data.rev!==meta.rev){$('#conflict').hidden=false;return}
   if(!revert('선택한 게시본을 편집 화면으로 불러올까요? 홈페이지는 그대로 유지됩니다.'))return;
   doc=unpack(data.doc);persist();render();info('편집 내용만 바뀌었습니다. 미리보기 후 게시하세요.');return;
  }
  const live=act==='publish';
  if(live){
   publicData(doc);
   if(!confirm((demoSite?'비공개 테스트 홈페이지':'현재 홈페이지')+'에 모든 메뉴의 변경 사항을 게시할까요?'))return;
  }
  if(new Blob([JSON.stringify(unpack(doc))]).size>2500000)throw Error('초안 전체 용량이 2.5MB를 넘었습니다. 배너 이미지 크기나 수를 줄여 주세요.');
  const res=await request(act,{rev:meta.rev,doc});
  meta=res.meta;unsaved=false;showStatus();
  if(page==='export'||page==='copy')render();
  if(live){
   try{const bc=new BroadcastChannel('kimix-2027-cms');bc.postMessage('published');bc.close()}catch{}
   info(demoSite?'테스트 홈페이지에 게시했습니다.':'홈페이지에 게시했습니다.');
  }else info('서버에 초안을 저장했습니다. 홈페이지는 그대로 유지됩니다.');
 }catch(e){if(e.status!==401)info(e.message,true)}
 finally{lock(false)}
}
$('#login').addEventListener('submit',async ev=>{
 ev.preventDefault();if(busy)return;
 const id=$('#username').value,password=$('#password').value;
 lock(true);$('#notice').textContent='로그인 중입니다.';
 try{await request('login',{id,password});$('#password').value='';await start()}
 catch(e){promptLogin(e.message,true)}
 finally{lock(false)}
});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
start().catch(e=>promptLogin(e.status===401?'':e.message,e.status!==401));
