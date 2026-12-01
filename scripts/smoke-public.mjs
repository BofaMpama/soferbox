// pnpm smoke:public https://your-preview.example.com /writings/poems/hero ...
import assert from 'node:assert/strict';
const origin=process.argv[2] || 'https://soferbox.vercel.app';
const args=process.argv.slice(3);
const routes=['/',...args];
if(!args.length){
 const response=await fetch(new URL('/sitemap.xml',origin),{signal:AbortSignal.timeout(20000)});
 assert.equal(response.status,200,'sitemap must be accessible');
 for(const m of (await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)){
  const path=new URL(m[1].replaceAll('&amp;','&')).pathname;
  if(/^\/writings\/(poems|stories|blogs)\/[^/]+\/?$/.test(path)) routes.push(path);
 }
 assert.ok(routes.length>1,'No writing URLs found; supply known article paths');
}
let failures=0;
for(const path of new Set(routes)){
 try{
  const response=await fetch(new URL(path,origin),{headers:{'user-agent':'SoferBox-SSR-Smoke/1.0','accept':'text/html'},signal:AbortSignal.timeout(20000)});
  assert.equal(response.status,200,'direct page request must succeed');
  const html=await response.text();
  const tags=[...html.slice(0,html.indexOf('</head>')).matchAll(/<meta\b[^>]*>/gi)].map(m=>m[0]);
  const attr=(tag,key)=>tag.match(new RegExp('(?:^|\\s)'+key+'=["\\\']([^"\\\']*)["\\\']','i'))?.[1];
  const images=tags.filter(t=>attr(t,'property')==='og:image');
  assert.equal(images.length,1,'one primary og:image');
  const url=attr(images[0],'content')?.replaceAll('&amp;','&');
  assert.ok(url?.startsWith('https://'),'absolute HTTPS image');
  const media=await fetch(url,{signal:AbortSignal.timeout(20000)});
  assert.equal(media.status,200,'image URL must respond');
  assert.match(media.headers.get('content-type')||'',/^image\/(jpeg|png)(?:;|$)/i);
  await media.arrayBuffer();
  console.log('PASS',path,url);
 }catch(error){failures++;console.error('FAIL',path,error.message);}
}
if(failures)process.exitCode=1;
