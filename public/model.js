const labels={abstracts:'초록 접수',registration:'학술대회 등록',booths:'부스 신청',talks:'건강강좌 신청'};
const modes={ready:'준비 중',open:'접수 개시 또는 예약',closed:'접수 마감'};
const copyKeys=["aboutTitle", "aboutBody", "inviteShort", "invite", "inviteBody", "publicBrief", "proBrief"], locales=["ko", "en", "zh-Hans", "zh-Hant", "ja", "vi", "th", "id", "hi", "es", "pt", "fr", "de", "ru", "ar"];
const records=(obj,keys)=>Object.fromEntries(keys.map(k=>[k,KM.clean(obj[k])]));
const bannerKeys=['title','titleEn','body','bodyEn','url','start','end','image','alt','altEn'];
const companyKeys=['id','name','nameEn','category','audience','booth','product','productEn','description','descriptionEn','url'];
function unpack(raw){
 if(!raw||raw.schema!==2||!Array.isArray(raw.banners)||!Array.isArray(raw.companies)||!raw.forms)throw Error('KIMIX v2 백업 또는 배포 폴더의 content.js 파일을 선택해 주세요.');
 const data=KM.empty();
 for(const lang of locales)if(raw.copy?.[lang])data.copy[lang]=records(raw.copy[lang],copyKeys);
 data.email=KM.clean(raw.email);
 for(const k of KM.forms){
  const v=raw.forms[k]||{};
  data.forms[k]={...records(v,['url','urlEn','start','end']),mode:KM.clean(v.mode)||'ready'};
  if(!Object.hasOwn(modes,data.forms[k].mode))throw Error('잘못된 접수 상태입니다.');
 }
 data.banners=raw.banners.map(v=>({...records(v,bannerKeys),active:v.active===true}));
 data.companies=raw.companies.map(v=>{
  const c={...records(v,companyKeys),active:v.active!==false};
  if(v.translations&&typeof v.translations==='object') c.translations=Object.fromEntries(Object.entries(v.translations).filter(([k,t])=>/^[a-z]{2}(-Han[st])?$/.test(k)&&t&&typeof t==='object').map(([k,t])=>[k,records(t,['name','product','description'])]));
  return c;
 });
 return data;
}
function publicData(raw){
 const data=unpack(raw);
 if(data.email&&!KM.mail(data.email))throw Error('접수 창구에서 문의 이메일을 확인해 주세요.');
 for(const k of KM.forms){
  const rec=data.forms[k];
  if(rec.mode!=='open'){data.forms[k]={mode:rec.mode};continue}
  if(!KM.safeURL(rec.url)||(rec.urlEn&&!KM.safeURL(rec.urlEn)))throw Error(labels[k]+'의 접수 주소를 https://로 입력하세요.');
  if(!KM.period(rec).good)throw Error(labels[k]+'의 마감 시각은 시작 시각보다 늦어야 합니다.');
 }
 data.banners=data.banners.filter((b,i)=>{
  if(!b.active)return false;
  const tag='배너 '+(i+1)+'번';
  if(!b.title)throw Error(tag+'의 제목을 입력하세요.');
  if(b.url&&!KM.link(b.url))throw Error(tag+'의 링크를 확인하세요. 내부 메뉴 또는 https:// 주소만 사용할 수 있습니다.');
  if(!KM.period(b).good)throw Error(tag+'의 종료 시각은 시작 시각보다 늦어야 합니다.');
  if(b.image&&(!KM.image(b.image)||!b.alt))throw Error(tag+'의 이미지와 대체 텍스트를 확인하세요.');
  return true;
 });
 const ids=new Set();
 data.companies=data.companies.filter((c,i)=>{
  if(!c.active)return false;
  if(!c.id||ids.has(c.id))throw Error('기업 식별자가 누락되었거나 중복됩니다. 기업 '+(i+1)+'번을 확인하세요.');
  ids.add(c.id);
  if(!c.name||!c.product||!KM.sectors.includes(c.category)||!KM.audiences.includes(c.audience))throw Error('기업 '+(i+1)+'번의 기업명, 전시품목, 분야, 관람 대상을 확인하세요.');
  if(c.url&&!KM.safeURL(c.url))throw Error(c.name+'의 홈페이지 주소를 확인하세요.');
  return true;
 });
 return data;
}
