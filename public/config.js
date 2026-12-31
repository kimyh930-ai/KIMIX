const KM = (()=>{
 const forms=['abstracts','registration','booths','talks'];
 const routes=['home','about','program','guide','feature','venue','conference','sessions','abstracts','registration','expo','visit','professionals','exhibitors','exhibitors-public','exhibitors-pro','floor','booths'];
 const audiences=['public','pro','both'];
 const sectors=['diagnosis','digital','rehab','medicine','wellness','other'];
 const clean=v=>typeof v==='string'?v.trim():'';
 const safeURL=v=>{
  const s=clean(v);
  if(!/^https:\/\/[^/]/i.test(s)||/[\s<>"\\]/.test(s))return '';
  try {const u=new URL(s);return u.protocol==='https:'&&u.hostname&&!u.username&&!u.password?u.href:''}catch{return ''}
 };
 const link=v=>typeof v==='string'&&v.startsWith('#')&&routes.includes(v.slice(1))?v:safeURL(v);
 const image=v=>/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/]+=*$/i.test(clean(v))&&v.length<=1800000?v:'';
 const mail=v=>/^[\w.+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(clean(v))?clean(v):'';
 const stamp=s=>{
  if(typeof s!=='string'||!/^20\d\d-\d\d-\d\dT\d\d:\d\d$/.test(s))return NaN;
  const n=Date.parse(s+':00+09:00');
  return Number.isFinite(n)&&new Date(n+32400000).toISOString().slice(0,16)===s?n:NaN;
 };
 function period(rec){
  const a=rec.start?stamp(rec.start):-Infinity,b=rec.end?stamp(rec.end):Infinity;
  return {a,b,good:a<b};
 }
 function phase(r,now=Date.now()){
  if(!r)return 'ready';
  if(r.mode==='closed')return 'closed';
  const {a,b,good}=period(r);
  if(!good||r.mode!=='open'||!safeURL(r.url)||now<a)return 'ready';
  return now>=b?'closed':'open';
 }
 function visible(r,now=Date.now()){
  if(!r||r.active!==true||!clean(r.title))return false;
  const {a,b,good}=period(r);return good&&now>=a&&now<b;
 }
 const empty=()=>({schema:2,forms:Object.fromEntries(forms.map(k=>[k,{mode:'ready',url:'',urlEn:'',start:'',end:''}])),email:'',copy:{},banners:[],companies:[]});
 function entries(list){
  const ids=new Set();
  return (Array.isArray(list)?list:[]).filter(c=>{
   if(!c||c.active===false||!clean(c.id)||!clean(c.name)||ids.has(clean(c.id)))return false;
   ids.add(clean(c.id));return true;
  }).map(c=>({...c,id:clean(c.id),url:safeURL(c.url),category:sectors.includes(c.category)?c.category:'other',audience:audiences.includes(c.audience)?c.audience:''}));
 }
 return {forms,routes,audiences,sectors,clean,safeURL,link,image,mail,stamp,period,phase,visible,empty,entries};
})();
