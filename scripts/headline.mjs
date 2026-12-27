import {deflateSync,inflateSync} from 'node:zlib'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
// Rasterized lettering for consistent social previews on runners without fonts.
const letters=JSON.parse(inflateSync(Buffer.from(readFileSync(new URL('../data/headline-glyphs.b64',import.meta.url),'utf8'),'base64')))
const u32=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n>>>0);return b}
function chunk(name,data){
 const bytes=Buffer.concat([Buffer.from(name),data])
 let c=-1
 for(const v of bytes){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}
 return Buffer.concat([u32(data.length),bytes,u32(~c)])
}
export function cover(out,title,label){
 const w=1200,h=630,stride=3601,b=Buffer.alloc(stride*h)
 const white=[249,251,255],red=[255,79,82],grey=[185,204,223]
 function rect(x,y,width,height,rgb){
  for(let j=y;j<y+height;j++)b.fill(Buffer.from(rgb),j*stride+1+3*x,j*stride+1+3*(x+width))
 }
 rect(0,0,w,h,[12,21,34]);rect(0,0,16,h,red);rect(68,115,1064,2,[58,73,91])
 for(let i=0;i<5;i++)for(let j=0;j<34;j++)rect(954+i*38-Math.floor(j/2),54+j,23,1,i===4?red:white)
 const glyph=c=>letters[c]||letters['?']
 const width=t=>[...t].reduce((a,c)=>a+((c===' '||c==='\u00a0')?21:glyph(c)[0]+6),0)
 function draw(t,x,y,s,color){
  for(const c of t){
   if((c===' '||c==='\u00a0')){x+=21*s;continue}
   const [n,raw]=glyph(c),a=Buffer.from(raw,'base64')
   for(let j=0;j<88*s;j++)for(let i=0;i<n*s;i++){
    const alpha=a[Math.floor(j/s)*n+Math.floor(i/s)]/255
    const p=(y+j)*stride+1+(Math.round(x)+i)*3
    for(let k=0;k<3;k++)b[p+k]=Math.round(b[p+k]*(1-alpha)+color[k]*alpha)
   }
   x+=(n+6)*s
  }
 }
 draw('AUTOTECH REVIEW',68,40,.62,white)
 draw(label,68,143,Math.min(.47,1050/width(label)),red)
 let s=1.23,lines
 do{
  s-=.03;lines=['']
  for(const word of title.replace(/in Canada$/, "in\u00a0Canada").split(/ +/)){
   let line=(lines.at(-1)+' '+word).trim()
   if(lines.at(-1)&&width(line)*s>1050)lines.push(word)
   else lines[lines.length-1]=line
  }
 }while((lines.length*s*88>333||lines.some(l=>width(l)*s>1050))&&s>.2)
 lines.forEach((line,i)=>draw(line,65,Math.round(367+(i-lines.length/2)*88*s),s,white))
 rect(68,550,1064,2,[58,73,91]);draw('autotechreview.ca',68,565,.44,grey)
 const png=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([u32(w),u32(h),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(b)),chunk('IEND',Buffer.alloc(0))])
 const name=createHash('sha256').update(png).digest('hex').slice(0,20)+'.png'
 mkdirSync(join(out,'assets','headlines'),{recursive:true});writeFileSync(join(out,'assets','headlines',name),png)
 return '/assets/headlines/'+name
}
