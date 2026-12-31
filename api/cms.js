import {cms} from '../lib/cms.js';
import {accounts} from '../lib/auth.js';
import {storage} from '../lib/redis.js';
export default {
 async fetch(request){
  const store=storage(process.env);
  return cms(request,store,accounts(process.env,store));
 }
};
