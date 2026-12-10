import { DurableObject } from 'cloudflare:workers';
import { api } from './api.mjs';
import { assets } from './assets.mjs';

export class StampStore extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.storage.sql.exec(
      'CREATE TABLE IF NOT EXISTS cards (id TEXT PRIMARY KEY NOT NULL, created_at INTEGER NOT NULL)'
    );
    ctx.storage.sql.exec(
      'CREATE TABLE IF NOT EXISTS stamps (card_id TEXT NOT NULL REFERENCES cards(id), booth TEXT NOT NULL, stamped_at INTEGER NOT NULL, PRIMARY KEY (card_id, booth))'
    );
    ctx.storage.sql.exec(
      'CREATE TABLE IF NOT EXISTS attempts (bucket TEXT PRIMARY KEY NOT NULL, count INTEGER NOT NULL, expires INTEGER NOT NULL)'
    );
  }

  fetch(request) {
    return api(request, this.ctx.storage.sql, this.env.STAFF_CODES?.trim());
  }
}

export default {
 async fetch(request,env) {
  const path = new URL(request.url).pathname;
  try {
   if (path.startsWith('/api/')) {
    return await env.STAMP_STORE.getByName('korean-night').fetch(request);
   }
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
