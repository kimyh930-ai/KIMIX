import {KM,unpack,publicData} from './model.js';
const limit=2500000, encoder=new TextEncoder();
function reply(body,status=200,extra={}){
 return Response.json(body,{status,headers:{'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex',...extra}});
}
const fail=(message,status)=>reply({error:message},status);
const stale=()=>fail('다른 창에서 내용이 변경되었습니다. 현재 작업을 JSON으로 백업한 뒤 최신 초안을 불러오세요.',409);
const initial={rev:0,live:null,draft:null,previous:null,changes:[]};
function schedule(doc){
 const times=new Set();
 for(const r of [...doc.banners,...Object.values(doc.forms)])for(const k of ['start','end']){
  const n=KM.stamp(r[k]);if(Number.isFinite(n))times.add(n);
 }
 return Array.from(times).sort((a,b)=>a-b);
}
function hideUnreleased(raw,now){
 const out=publicData(raw);
 out.banners=out.banners.filter(b=>KM.visible(b,now));
 for(const k of KM.forms){
  const r=out.forms[k],mode=KM.phase(r,now);
  if(mode!=='open'){delete r.url;delete r.urlEn;r.mode=mode}
 }
 return out;
}
function metadata(h){
 const label=r=>r?{at:r.at,by:r.by,number:r.number}:null;
 return {rev:h.rev,draft:label(h.draft),live:label(h.live),previous:label(h.previous)};
}
async function handle(req,store,auth){
 const url=new URL(req.url),action=url.searchParams.get('action')||'public';
 const post=['login','logout','save','publish'].includes(action);
 if(!post&&!['public','version','state','previous','live'].includes(action))return fail('지원하지 않는 요청입니다.',404);
 if(req.method!==(post?'POST':'GET'))return fail('요청 방식을 확인하세요.',405);
 if(action==='public'||action==='version'){
  const head=(await store.head()).value||initial,now=Date.now();
  const rev=(head.live?.id||'0')+'.'+head.changes.filter(t=>t<=now).length;
  const next=head.changes.find(t=>t>now)||null;
  if(action==='version'||url.searchParams.get('since')===rev)return reply({rev,next});
  const doc=head.live?hideUnreleased(await store.doc(head.live.id),now):KM.empty();
  return reply({rev,next,doc});
 }
 if(req.headers.get('x-kimix-admin')!=='1')return fail('관리 화면에서 다시 시도하세요.',403);
 if(post&&(req.headers.get('origin')!==url.origin||req.headers.get('content-type')?.split(';')[0]!=='application/json'))return fail('관리 화면에서 다시 시도하세요.',403);
 async function body(max){
  if(Number(req.headers.get('content-length')||0)>max)return null;
  const s=await req.text();if(encoder.encode(s).length>max)return null;
  try{return JSON.parse(s)}catch{return null}
 }
 if(action==='login')return auth.login(req,await body(2048));
 if(action==='logout')return auth.logout(req);
 const user=await auth.user(req);
 if(!user)return fail('관리자 로그인이 필요합니다.',401);
 const prior=await store.head(),h=prior.value||initial;
 if(action==='state')return reply({user,preview:!!auth.preview,meta:metadata(h),doc:h.draft?await store.doc(h.draft.id):KM.empty()});
 if(action==='previous'||action==='live'){
  if(!h[action])return fail('해당 게시 기록이 없습니다.',404);
  return reply({rev:h.rev,doc:await store.doc(h[action].id)});
 }
 const input=await body(limit+4096);
 if(!input?.doc)return fail('데이터 형식이나 전체 용량을 확인하세요. 초안 한도는 2.5MB입니다.',413);
 if(input.rev!==h.rev)return stale();
 let doc,live;
 try{
  doc=unpack(input.doc);
  if(doc.banners.length>100||doc.companies.length>2000)return fail('배너 100개, 기업 2,000개까지 저장할 수 있습니다.',422);
  if(encoder.encode(JSON.stringify(doc)).length>limit)return fail('초안이 2.5MB를 초과합니다. 배너 이미지 크기나 수를 줄이세요.',413);
  if(action==='publish')live=publicData(doc);
 }catch(e){return fail(e instanceof TypeError?'입력 내용을 확인하세요.':String(e.message).slice(0,180),422)}
 const draft={id:crypto.randomUUID(),at:new Date().toISOString(),by:user,number:h.rev+1};
 const after={...h,rev:h.rev+1,draft};
 if(live)Object.assign(after,{previous:h.live,live:draft,changes:schedule(live)});
 const used=new Set([after.live?.id,after.previous?.id,draft.id]);
 const retired=[h.draft,h.previous].filter(x=>x&&!used.has(x.id)).map(x=>x.id);
 if(!await store.cas(prior,after,doc,retired))return stale();
 return reply({meta:metadata(after)});
}
async function cms(request,store,auth){
 try{return await handle(request,store,auth)}
 catch(e){return fail(e?.code==='SETUP'?'운영 설정이 필요합니다. 저장소와 관리자 계정 설정을 확인하세요.':'서버 연결을 확인한 뒤 다시 시도하세요. 저장 여부는 최신 초안에서 확인해 주세요.',503)}
}
export {cms,reply,fail};
