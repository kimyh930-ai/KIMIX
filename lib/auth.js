import {pbkdf2,randomBytes,timingSafeEqual,createHash} from 'node:crypto';
import {promisify} from 'node:util';
import {fail,reply} from './cms.js';
import {setup} from './redis.js';
const derive=promisify(pbkdf2),ttl=8*60*60;
const digest=value=>createHash('sha256').update(value).digest('hex');
const cookie=(token,age)=>({'Set-Cookie':'__Host-kimix='+token+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age});
const read=req=>req.headers.get('cookie')?.match(/(?:^|;\s*)__Host-kimix=([0-9a-f]{64})(?:;|$)/)?.[1];
export function accounts(env,store){
 function credentials(){
  let list;
  try{list=JSON.parse(env.KIMIX_ADMIN_ACCOUNTS)}catch{setup()}
  if(!list||Array.isArray(list)||typeof list!=='object'||!Object.keys(list).length||Object.entries(list).some(([id,v])=>!/^[a-z][a-z0-9_-]{2,31}$/.test(id)||typeof v!=='string'||!/^([0-9a-f]{32})\.([0-9a-f]{64})$/.test(v)))setup();
  return list;
 }
 return {
  async user(req){
   const list=credentials(),token=read(req);
   if(!token)return null;
   const s=await store.session(digest(token));
   return s&&s.expires>Date.now()&&Object.hasOwn(list,s.id)&&s.check===digest(list[s.id])?s.id:null;
  },
  async login(req,body){
   const list=credentials();
   const id=typeof body?.id==='string'?body.id.trim().toLowerCase():'';
   const input=typeof body?.password==='string'?body.password:'';
   const ip=req.headers.get('x-vercel-forwarded-for')?.split(',')[0]||req.headers.get('x-real-ip')||'none';
   const limited=()=>fail('로그인 시도가 많습니다. 10분 후 다시 시도하세요.',429);
   if(await store.count('ip:'+digest(ip))>15||await store.count('all')>120)return limited();
   const found=Object.hasOwn(list,id);
   const [salt,hash]=(found?list[id]:'0'.repeat(32)+'.'+'0'.repeat(64)).split('.');
   const supplied=await derive(input,Buffer.from(salt,'hex'),600000,32,'sha256');
   if(!timingSafeEqual(supplied,Buffer.from(hash,'hex'))||!found||!input)return fail('아이디 또는 비밀번호를 확인하세요.',401);
   const old=read(req);if(old)await store.remove(digest(old));
   const token=randomBytes(32).toString('hex');
   await store.create(digest(token),{id,check:digest(list[id]),expires:Date.now()+ttl*1000},ttl);
   return reply({ok:true},200,cookie(token,ttl));
  },
  async logout(req){
   const token=read(req);if(token)await store.remove(digest(token));
   return reply({ok:true},200,cookie('',0));
  }
 };
}
