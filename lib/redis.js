// All keys share one Redis hash slot. Only the small head is read when nothing changed.
export function setup(){throw Object.assign(new Error('configuration missing'),{code:'SETUP'})}
const commitScript=[
 "if (redis.call('GET',KEYS[1]) or '') ~= ARGV[1] then return 0 end",
 "redis.call('SET',KEYS[2],ARGV[2])",
 "redis.call('SET',KEYS[1],ARGV[3])",
 "for i=3,#KEYS do redis.call('EXPIRE',KEYS[i],1800) end",
 "return 1"
].join('\n');
const rateScript="local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],600) end; return n";
export function storage(env,send){
 const base=env.KV_REST_API_URL||env.UPSTASH_REDIS_REST_URL;
 const key=env.KV_REST_API_TOKEN||env.UPSTASH_REDIS_REST_TOKEN;
 const scope=env.VERCEL_ENV==='preview'?'preview':env.VERCEL_ENV==='development'?'dev':'prod';
 const prefix='{kimix2027:'+scope+'}:';
 async function redis(...cmd){
  if(send)return send(...cmd);
  if(!base?.startsWith('https://')||!key)setup();
  const res=await fetch(base,{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},redirect:'error',cache:'no-store',body:JSON.stringify(cmd),signal:AbortSignal.timeout(8500)});
  if(!res.ok)throw Error('storage');
  const result=await res.json();
  if(result.error||!('result' in result))throw Error('storage');
  return result.result;
 }
 const head=prefix+'head',doc=id=>prefix+'doc:'+id;
 return {
  async head(){const prev=await redis('GET',head);return {token:prev||'',value:prev?JSON.parse(prev):null}},
  async doc(id){const value=await redis('GET',doc(id));if(!value)throw Error('storage');return JSON.parse(value)},
  async cas(prior,h,data,retired){
   const keys=[head,doc(h.draft.id),...retired.map(doc)];
   return (await redis('EVAL',commitScript,keys.length,...keys,prior.token,JSON.stringify(data),JSON.stringify(h)))===1;
  },
  async count(id){return redis('EVAL',rateScript,1,prefix+'login:'+id)},
  async session(id){const raw=await redis('GET',prefix+'session:'+id);return raw?JSON.parse(raw):null},
  async create(id,obj,ttl){if(await redis('SET',prefix+'session:'+id,JSON.stringify(obj),'EX',ttl)!=='OK')throw Error('storage')},
  async remove(id){await redis('DEL',prefix+'session:'+id)}
 };
}
