import { api } from './api.mjs';
import { assets } from './assets.mjs';
export default {
 async fetch(request,env) {
  const path = new URL(request.url).pathname;
  try {
   if (path.startsWith('/api/')) return await api(request,env,path);
   if (!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405});
   const asset = Object.hasOwn(assets,path) ? assets[path] : null;
   if (!asset) return new Response('Not found',{status:404});
   const [type,body] = asset;
   const binary = /^(image|font)\//.test(type);
   const data = binary ? Uint8Array.from(atob(body),c=>c.charCodeAt(0)) : body;
   return new Response(request.method === 'HEAD' ? null : data,{headers:{
    'Content-Type':type,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
    'Content-Security-Policy':"default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'",
    'Cache-Control':binary?'public,max-age=3600':'no-cache'
   }});
  } catch(error) {
   console.error(error.message);
   return Response.json({error:'server'},{status:500,headers:{'Cache-Control':'no-store'}});
  }
 }
};
