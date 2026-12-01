import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { join } from 'node:path';
const dir = process.argv[2] || 'static/brand';
const src = readFileSync(join(dir, 'approved-master.png'));
const W = src.readUInt32BE(16), H = src.readUInt32BE(20);
if (W !== 1200 || H !== 630 || src[24] !== 8 || src[25] !== 3 || src[28] !== 0) throw new Error('Unexpected approved logo PNG format');
let pal, alpha, parts=[];
for(let p=8;p<src.length;){const len=src.readUInt32BE(p),name=src.toString('ascii',p+4,p+8),v=src.subarray(p+8,p+8+len);if(name==='PLTE')pal=v;if(name==='tRNS')alpha=v;if(name==='IDAT')parts.push(v);p+=12+len;}
const packed=inflateSync(Buffer.concat(parts)), pixels=Buffer.alloc(W*H);
function paeth(a,b,c){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;}
for(let y=0;y<H;y++){const off=y*(W+1),f=packed[off];if(f>4)throw new Error('PNG filter');for(let x=0;x<W;x++){const i=y*W+x,a=x?pixels[i-1]:0,b=y?pixels[i-W]:0,c=x&&y?pixels[i-W-1]:0;pixels[i]=(packed[off+x+1]+[0,a,b,Math.floor((a+b)/2),paeth(a,b,c)][f])&255;}}
function crc(buf){let n=0xffffffff;for(const b of buf){n^=b;for(let j=0;j<8;j++)n=(n>>>1)^((n&1)?0xedb88320:0);}return(n^0xffffffff)>>>0;}
function chunk(name,bytes){const payload=Buffer.concat([Buffer.from(name),bytes]),head=Buffer.alloc(4),end=Buffer.alloc(4);head.writeUInt32BE(bytes.length);end.writeUInt32BE(crc(payload));return Buffer.concat([head,payload,end]);}
function render(name,w,h,sample){const raw=Buffer.alloc(h*(1+w*4));for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=sample(x,y);raw.set(v,y*(1+w*4)+1+x*4);}const header=Buffer.alloc(13);header.writeUInt32BE(w);header.writeUInt32BE(h,4);header[8]=8;header[9]=6;writeFileSync(join(dir,name),Buffer.concat([src.subarray(0,8),chunk('IHDR',header),chunk('IDAT',deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]));}
function pixel(x,y){if(x<0||x>=W||y<0||y>=H)return [0,0,0,0];const i=pixels[y*W+x];return [pal[i*3],pal[i*3+1],pal[i*3+2],alpha?.[i]??255];}
const cream=[242,238,223],ink=[24,43,48];
// Match the existing site --yellow token, changing only the Box letterforms.
// The left edge of the B overlaps the horizontal range of the preceding r;
// distinguish those few columns by the original warm-gold palette.
const goldHex=readFileSync('src/app.css','utf8').match(/--yellow:\s*#([0-9a-f]{6})\b/i)?.[1];
if(!goldHex)throw new Error('Missing SoferBox --yellow design token');
const gold=[0,2,4].map(i=>parseInt(goldHex.slice(i,i+2),16));
function wordmarkPixel(x,y){
 const v=pixel(x,y);
 if(v[3]&&y>=260&&y<=370&&x>=710&&x<=905&&
    (x>=725||(v[0]>v[1]+10&&v[0]>v[2]+20)))return [...gold,v[3]];
 return v;
}
function onBackground(v,bg){const a=v[3]/255;return [...bg.map((b,i)=>Math.round(b*(1-a)+v[i]*a)),255];}
mkdirSync(dir,{recursive:true});
render('logo-light.png',604,164,(x,y)=>wordmarkPixel(x+298,y+233));
render('logo-dark.png',604,164,(x,y)=>{const sx=x+298,v=wordmarkPixel(sx,y+233);if(sx>=485&&sx<725&&v[3]&&v[0]<120&&v[1]<130)return [...cream,v[3]];return v;});
render('icon.png',180,164,(x,y)=>pixel(x+298,y+233));
render('favicon.png',192,192,(x,y)=>onBackground(pixel(x+292,y+219),ink));
render('logo-monochrome.png',604,164,(x,y)=>{const v=pixel(x+298,y+233);return [...(x+298>=485?ink:(v[0]+v[1]+v[2]>450?cream:ink)),v[3]];});
render('share.png',1200,630,(x,y)=>onBackground(wordmarkPixel(x,y),cream));
// The social card is a larger, centered view of the approved master, with no board labels or rules.
// Composite before bilinear interpolation so transparent edges do not create dark halos.
render('share-v2.png',1200,630,(x,y)=>{
	const sx=(x-599.5)/1.4+599.5, sy=(y-314.5)/1.4+314.5;
	const ix=Math.floor(sx),iy=Math.floor(sy),fx=sx-ix,fy=sy-iy;
	const q=[onBackground(wordmarkPixel(ix,iy),cream),onBackground(wordmarkPixel(ix+1,iy),cream),onBackground(wordmarkPixel(ix,iy+1),cream),onBackground(wordmarkPixel(ix+1,iy+1),cream)];
	return [0,1,2].map(i=>Math.round(q[0][i]*(1-fx)*(1-fy)+q[1][i]*fx*(1-fy)+q[2][i]*(1-fx)*fy+q[3][i]*fx*fy)).concat(255);
});
