import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,pbkdf2Sync} from 'node:crypto';
import {storage} from '../lib/redis.js';
import {accounts} from '../lib/auth.js';
import {cms} from '../lib/cms.js';
import {KM} from '../lib/model.js';
import handler from '../api/cms.js';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const base='https://unit.example.org',random=()=>randomBytes(22).toString('hex');
const pw=random(),salt=randomBytes(16),profile=salt.toString('hex')+'.'+pbkdf2Sync(pw,salt,600000,32,'sha256').toString('hex');
function fixture(){
 const values=new Map();
 const env={KIMIX_ADMIN_ACCOUNTS:JSON.stringify({tester:profile})};
 // Deterministic test double for the Redis REST operations, without real credentials.
 function emulate(op,...args){
  const [key,v]=args;
  if(op==='GET')return values.get(key)??null;
  if(op==='SET'){values.set(key,v);return 'OK'}
  if(op==='DEL')return values.delete(key)?1:0;
  if(op==='EVAL'&&v===1){const k=args[2],n=(values.get(k)||0)+1;values.set(k,n);return n}
  if(op==='EVAL'){
   const [h,d]=args.slice(2,2+v),[was,payload,next]=args.slice(2+v);
   if((values.get(h)||'')!==was)return 0;
   values.set(d,payload);values.set(h,next);return 1;
  }
  throw Error('Unknown command');
 }
 const store=storage(env,emulate),auth=accounts(env,store);
 let cookie='';
 async function call(action,body,headers={},expected=200){
  const req=new Request(base+'/api/cms?action='+action,{method:body?'POST':'GET',headers:{'x-kimix-admin':'1',origin:base,'content-type':'application/json',cookie,...headers},body:body&&JSON.stringify(body)});
  const res=await cms(req,store,auth),obj=await res.json();
  assert.equal(res.status,expected,action+' '+(obj.error||''));assert.match(res.headers.get('Cache-Control'),/no-store/);
  if(action==='login'&&res.ok){
   const h=res.headers.get('Set-Cookie');assert.match(h,/HttpOnly/);assert.match(h,/Secure/);assert.match(h,/SameSite=Strict/);
   cookie=h.split(';')[0];
  }
  return obj;
 }
 return {call,env,login:()=>call('login',{id:'tester',password:pw}),values};
}
test('login, session, untrusted origin, logout and old cookie',async()=>{
 const {call,login}=fixture();
 await call('state',null,{},401);
 await call('save',{rev:0,doc:KM.empty()},{},401);
 await call('login',{id:'tester',password:random()},{},401);
 await login();
 assert.equal((await call('state')).user,'tester');
 await call('publish',{rev:0,doc:KM.empty()},{origin:'https://other.test'},403);
 await call('state',null,{'x-kimix-admin':''},403);
 await call('logout',{});
 await call('state',null,{},401);
});
test('password rotation ends existing sessions, missing config fails closed',async()=>{
 const {call,login,env}=fixture();await login();
 env.KIMIX_ADMIN_ACCOUNTS=JSON.stringify({tester:'0'.repeat(32)+'.'+'1'.repeat(64)});
 await call('state',null,{},401);
 env.KIMIX_ADMIN_ACCOUNTS='';await call('state',null,{},503);
});
test('excessive login attempts are stopped',async()=>{
 const {call,values}=fixture();await call('login',{}, {},401);
 values.set([...values.keys()].find(k=>k.includes(':login:ip:')),15);
 await call('login',{}, {},429);
});
test('draft, filtering, publication, polling, version conflict, restoring previous',async()=>{
 const {call,login}=fixture();await login();
 const doc=KM.empty();
 doc.copy.th={invite:'ทดสอบ'};
 doc.banners=[{active:true,title:'건강강좌',url:'#visit'},{active:false,title:'PRIVATE'},{active:true,title:'PRIVATE-2',start:'2098-12-01T00:00'}];
 doc.companies=[{id:'id',name:'기업',category:'diagnosis',audience:'both',product:'의료기기',active:true},{id:'other',name:'PRIVATE',active:false}];
 doc.forms.abstracts={mode:'open',url:'https://form.example.org/PRIVATE',start:'2098-12-01T00:00'};
 doc.forms.registration={mode:'open',url:'https://form.example.org/register'};
 doc.forms.booths={mode:'closed',url:'https://form.example.org/PRIVATE'};
 doc.forms.talks={mode:'open',end:'2020-01-01T00:00',url:'https://form.example.org/PRIVATE'};
 await call('save',{rev:0,doc});assert.equal((await call('public')).doc.banners.length,0);
 assert.equal((await call('state')).doc.banners.length,3);
 await call('publish',{rev:1,doc});
 const a=await call('public',null,{cookie:''});
 assert.equal(a.doc.copy.th.invite,doc.copy.th.invite);
 assert.doesNotMatch(JSON.stringify(a),/PRIVATE|tester/);
 assert.equal(a.doc.banners.length,1);assert.equal(a.doc.companies.length,1);
 assert.equal(a.doc.forms.registration.url,doc.forms.registration.url);
 assert.equal(a.doc.forms.abstracts.mode,'ready');assert.equal(a.doc.forms.talks.mode,'closed');
 assert.equal((await call('public&since='+a.rev)).doc,undefined);
 assert.equal(a.next,Date.parse('2098-12-01T00:00+09:00'));
 doc.banners[0].title='수정';
 await call('save',{rev:1,doc},{},409);
 await call('publish',{rev:2,doc});assert.equal((await call('public')).doc.banners[0].title,'수정');
 const before=await call('previous');assert.equal(before.doc.banners[0].title,'건강강좌');
 await call('publish',{rev:before.rev,doc:before.doc});assert.equal((await call('public')).doc.banners[0].title,'건강강좌');
});
test('concurrent updates have one winner',async()=>{
 const {call,login}=fixture();await login();
 const update={rev:0,doc:KM.empty()};
 await Promise.all([call('publish',update),call('save',update,{},409)]);
 assert.equal((await call('state')).meta.rev,1);
});
test('draft can be incomplete but unsafe links, missing accessibility text and invalid windows cannot be published',async()=>{
 const {call,login}=fixture();await login();
 const doc=KM.empty();
 doc.banners=[{active:true,title:'제목',url:'http://invalid.example.org'}];
 await call('save',{rev:0,doc});
 const denied=()=>call('publish',{rev:1,doc},{},422);
 await denied();
 doc.banners[0].url='#visit';doc.banners[0].image='data:image/webp;base64,AAAA';await denied();
 doc.banners=[];doc.forms.talks={mode:'open',url:'https://form.example.org/',start:'2027-10-10T10:00',end:'2027-10-09T10:00'};await denied();
 doc.forms.talks={mode:'open',url:'https://guest@example.org/'};await denied();
 doc.banners=[{title:'X'.repeat(2505000)}];await call('save',{rev:1,doc},{},413);
 assert.equal((await call('public')).doc.banners.length,0);
});
test('browser model and server data are compatible with v2.0; 15 languages supported',()=>{
 const load=file=>readFileSync(new URL('../public/'+file,import.meta.url),'utf8');
 const ctx=vm.createContext({window:{},URL,console});
 const src=['config.js','model.js','defaults.js','messages.js','content.js'].map(load).join('\n');
 const js=src+'\nJSON.stringify([publicData(window.KIMIX_CONTENT), locales.length,locales.every(id=>aboutDefault[id].aboutTitle&&KM_COPY[id].invite)])';
 const [data,n,complete]=JSON.parse(vm.runInContext(js,ctx));
 assert.equal(data.banners.length,0);assert.equal(n,15);assert.equal(complete,true);
 assert.equal(typeof handler.fetch,'function');
});
test('redis connector uses JSON REST commands, with a distinct preview namespace',async()=>{
 const prior=globalThis.fetch;const sent=[];
 try {
  globalThis.fetch=async (url,init)=>{sent.push(JSON.parse(init.body));assert.equal(init.headers.Authorization,'Bearer local-only');return Response.json({result:null})};
  const env={KV_REST_API_URL:'https://example.org',KV_REST_API_TOKEN:'local-only'};
  await storage(env).head();await storage({...env,VERCEL_ENV:'preview'}).head();
  assert.notEqual(sent[0][1],sent[1][1]);assert.equal(sent[0][0],'GET');
 }finally{globalThis.fetch=prior}
});
test('offline setup creates credentials compatible with server login and never sends passwords',async()=>{
 const html=readFileSync(new URL('../tools/KIMIX_2027_v2.1_Setup.html',import.meta.url),'utf8');
 assert.ok(html.includes("connect-src 'none'"));
 const js=html.split('<script>')[1].split('</script>')[0];
 const fields={},element=id=>fields[id]??={value:'',append(){},replaceChildren(){},reset(){},focus(){}};
 vm.runInNewContext(js,{crypto,TextEncoder,document:{getElementById:element,createElement:()=>({})}});
 const p=random();
 element('user').value='event_staff';element('password').value=element('again').value=p;
 await fields.form.onsubmit({preventDefault(){}});
 const {call,env}=fixture();env.KIMIX_ADMIN_ACCOUNTS=fields.settings.value;
 assert(!env.KIMIX_ADMIN_ACCOUNTS.includes(p));assert.ok(JSON.parse(env.KIMIX_ADMIN_ACCOUNTS).event_staff);
 await call('login',{id:'event_staff',password:p});
 assert.equal((await call('state')).user,'event_staff');
});
test('production handler round trip using a simulated Redis REST endpoint',async()=>{
 const changes=['KV_REST_API_URL','KV_REST_API_TOKEN','KIMIX_ADMIN_ACCOUNTS'].map(k=>[k,process.env[k]]);
 const prior=globalThis.fetch;
 try{
  process.env.KV_REST_API_URL='https://example.org';process.env.KV_REST_API_TOKEN='local-only';
  process.env.KIMIX_ADMIN_ACCOUNTS=JSON.stringify({tester:profile});
  const m=new Map();
  globalThis.fetch=async (url,init)=>{
   const [op,k,v,...args]=JSON.parse(init.body);let result;
   if(op==='EVAL'&&v===1)result=1;
   else if(op==='EVAL'){const [head,d]=args,[prev,record,next]=args.slice(v);result=(m.get(head)||'')===prev?1:0;if(result){m.set(head,next);m.set(d,record)}}
   else if(op==='SET'){m.set(k,v);result='OK'}
   else if(op==='GET')result=m.get(k)||null;
   else throw Error(op);
   return Response.json({result});
  };
  const request=(action,data,cookie='')=>handler.fetch(new Request(base+'/api/cms?action='+action,{method:data?'POST':'GET',headers:{'content-type':'application/json',origin:base,'x-kimix-admin':'1',cookie},body:data&&JSON.stringify(data)}));
  const login=await request('login',{id:'tester',password:pw});assert.equal(login.status,200);
  const cookie=login.headers.get('Set-Cookie').split(';')[0];
  const doc=KM.empty();doc.copy.ko={invite:'일반 관람 안내'};
  assert.equal((await request('publish',{doc,rev:0},cookie)).status,200);
  const publicResult=await (await request('public')).json();
  assert.equal(publicResult.doc.copy.ko.invite,doc.copy.ko.invite);
 }finally{
  globalThis.fetch=prior;
  for(const [k,v] of changes){if(v===undefined)delete process.env[k];else process.env[k]=v}
 }
});
