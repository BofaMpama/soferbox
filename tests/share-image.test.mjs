import test from 'node:test';
import assert from 'node:assert/strict';
import { getShareImage } from '../src/lib/utils/share-image.js';
const origin='https://soferbox.vercel.app';
test('no cover returns existing JPEG fallback',()=>{const i=getShareImage(null,origin);assert.equal(i.url,origin+'/SoferBox-OG.jpg');assert.deepEqual([i.width,i.height,i.type],[1734,907,'image/jpeg']);});
test('published cover takes precedence',()=>{const i=getShareImage({url:'//images.ctfassets.net/space/id/cover.png?w=50',alt:'Cover'},origin);const u=new URL(i.url);assert.equal(u.hostname,'images.ctfassets.net');assert.equal(u.searchParams.get('fit'),'pad');assert.equal(u.searchParams.get('w'),'1200');assert.equal(u.searchParams.get('h'),'630');assert.equal(i.alt,'Cover');});
test('invalid references fall back',()=>{for(const url of ['garbage','http://images.ctfassets.net/a','https://images.ctfassets.net.evil.example/a']) assert.equal(getShareImage({url},origin).url,origin+'/SoferBox-OG.jpg');});
test('preview uses its own fallback origin',()=>assert.equal(getShareImage(null,'https://preview.example.com').url,'https://preview.example.com/SoferBox-OG.jpg'));
