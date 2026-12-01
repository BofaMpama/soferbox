import test from 'node:test';
import assert from 'node:assert/strict';
import { getShareImage } from '../src/lib/utils/share-image.js';
const origin='https://soferbox.vercel.app';
test('missing featured asset returns the approved brand card',()=>{
 const result=getShareImage(null,origin);
 assert.equal(result.url,origin+'/brand/share-v2.png');
 assert.equal(result.type,'image/png');
 assert.deepEqual([result.width,result.height],[1200,630]);
});
test('featured asset wins and keeps full composition in JPEG',()=>{
 const result=getShareImage({url:'//images.ctfassets.net/space/id/cover.png?w=500&fit=crop',alt:'Cover'},origin);
 const url=new URL(result.url);
 assert.equal(url.hostname,'images.ctfassets.net');
 for(const [k,v] of Object.entries({w:'1200',h:'630',fit:'pad',fm:'jpg'})) assert.equal(url.searchParams.get(k),v);
 assert.equal(result.alt,'Cover'); assert.equal(result.type,'image/jpeg');
});
test('invalid or non-image host uses safe default',()=>{
 for(const url of ['garbage','http://images.ctfassets.net/a','https://example.com/a.png','https://images.ctfassets.net.example.com/a']) assert.equal(getShareImage({url},origin).url,origin+'/brand/share-v2.png');
});
test('preview image URL stays on the host being tested',()=>assert.equal(getShareImage(null,'https://preview.example.com').url,'https://preview.example.com/brand/share-v2.png'));
