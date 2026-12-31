// Depth-buffered renderer for the inspection studio and WebGL-free race views.
const Studio=(()=>{
const {sin,cos,abs,min,max,sqrt}=Math;
function render(model,w,h,angle,tilt,size,paint,brake=false,pan=0,rise=0,phase=0){
 const {m,groups,anchors}=model,depth=new Float32Array(w*h).fill(-100),rgba=new Uint8ClampedArray(w*h*4);
 const s=sin(angle),c=cos(angle),st=sin(tilt),ct=cos(tilt),origin=m.h*.46;
 let B=new Float32Array(7*13000);
 for(const g of groups){
 const I=g.i,P=g.p,N=g.n,mat=g.mat,C=mat==='paint'?paint:Fleet.palette[mat],r=C>>16,b=C&255,f=(C>>8)&255;
 const body=mat==='paint',glass=mat==='glass'||mat==='tint',metal=['steel','gold','spoke','rotor','wire','aluminum'].includes(mat),led=['red','white','blue'].includes(mat);
 const refl=body?.86:glass?1.12:metal?.45:mat==='rubber'?.026:mat==='gap'?.004:.088;
 const rot=g.part.startsWith('Wheel')?phase:0,cp=cos(rot),sp=sin(rot),pivot=anchors[g.part]||[0,0,0];
 if(B.length<P.length/3*7)B=new Float32Array(P.length/3*7);
 for(let j=0,k=0;j<P.length;j+=3,k+=7){
 let x=P[j],y=P[j+1]-pivot[1],z=P[j+2]-pivot[2],Y=y*cp-z*sp+pivot[1],Z=y*sp+z*cp+pivot[2],d=x*s+Z*c,t=(Y-origin)*st+d*ct,A=size/(1-t/13);
 B[k]=w*.5+(x*c-Z*s-pan)*A;B[k+1]=h*.5-((Y-origin)*ct-d*st-rise)*A;B[k+2]=t;B[k+3]=c*N[j]-s*(N[j+2]*cp+N[j+1]*sp);B[k+4]=N[j+1]*cp-N[j+2]*sp;B[k+5]=s*N[j]+c*(N[j+2]*cp+N[j+1]*sp);B[k+6]=Y;
 }
 for(let j=0;j<I.length;j+=3){
 const A=I[j]*7,D=I[j+1]*7,E=I[j+2]*7,x=B[A],y=B[A+1],x1=B[D],x2=B[E],y1=B[D+1],y2=B[E+1];
 const xlo=max(0,Math.ceil(min(x,x1,x2))),xhi=min(w-1,Math.floor(max(x,x1,x2))),ylo=max(0,Math.ceil(min(y,y1,y2))),yhi=min(h-1,Math.floor(max(y,y1,y2)));
 if(xlo>xhi||ylo>yhi)continue;
 const ax=x1-x,ay=y1-y,bx=x2-x,by=y2-y,det=ax*by-ay*bx;
 if(abs(det)<1e-7)continue;
 const ux=by/det,vx=-ay/det,uy=-bx/det,vy=ax/det;
 for(let py=ylo;py<=yhi;py++){
 let u=(xlo-x)*ux+(py-y)*uy,v=(xlo-x)*vx+(py-y)*vy;
 for(let px=xlo,idx=py*w+xlo;px<=xhi;px++,idx++,u+=ux,v+=vx){
 if(u<-.00001||v<-.00001||u+v>1.00001)continue;
 let l=1-u-v,t=B[A+2]*l+B[D+2]*u+B[E+2]*v;if(t<depth[idx])continue;depth[idx]=t;
 let k=idx*4;
 let nx=B[A+3]*l+B[D+3]*u+B[E+3]*v,ny=B[A+4]*l+B[D+4]*u+B[E+4]*v,nz=B[A+5]*l+B[D+5]*u+B[E+5]*v,Y=B[A+6]*l+B[D+6]*u+B[E+6]*v;
 let mag=1/sqrt(nx*nx+ny*ny+nz*nz+.000001);nx*=mag;ny*=mag;nz*=mag;
 const view=nx*(w*.5-px-size*pan)/(size*13)+ny*st+nz*ct;
 const ry=2*view*ny-st+(Y-.57)*.19,rx=2*view*nx+(px-w*.5)/size*.139,rz=2*view*nz-ct;
 const fres=1-min(1,abs(view)),ao=min(1,.12+Y*2.52);
 const cut=(a,k)=>min(1,max(0,1.4-abs(a)*k));
 let shine=.038+.22*max(0,ry)+.57*cut(ry-.51-rx*.12,22)*cut(rx+.16,1.54)+.83*cut(ry-.85+rx*.22,28)*cut(rx-.46,1.7)+.61*cut(rx+.86,27)*cut(ry-.14,2)+.49*cut(ry-.085,45)*cut(rx-.5,2.4)+.28*cut(ry+.49,6);
 let cool=.84*cut(rx-.98,21)*cut(ry-.03,1.95)+.45*cut(rx+.585,30)*cut(ry-.27,2.52);
 const energy=ao*refl*(.48+fres*fres*.97),ref=shine*energy*255,ice=cool*energy*255;
 let diff=ao*(.37+.54*max(0,ny*.9-nx*.44+nz*.23)+.28*max(0,nx*.94+ny*.33)+.15*max(0,nz));
 if(body)diff*=.86+.23*cut(ry-.37,3)+.13*cut(rx+.68,4);
 if(glass)diff=.63;
 if(m.id==='gt'&&body)diff*=1.10;
 if(metal)diff*=.44+.69*cut(ry-.25,1.35)+.43*cut(rx+.65,4)+.26*cut(Y-.48,5.7)+.215*cut(Y-.16,11);
 if(mat==='caliper')diff*=1.45;
 if(led)diff=1;
 const alpha=mat==='tint'&&rgba[k+3]?min(.94,.42+.42*fres):1;
 rgba[k]=rgba[k]*(1-alpha)+alpha*r*diff+ref*.94+ice*.42+(mat==='red'&&brake?36:0);
 rgba[k+1]=rgba[k+1]*(1-alpha)+alpha*f*diff+ref+ice*.8+(mat==='red'&&brake?89:0);
 rgba[k+2]=rgba[k+2]*(1-alpha)+alpha*b*diff+ref*1.12+ice+(mat==='red'&&brake?25:0);
 rgba[k+3]=255;
 }
 }
 }
 }
 return rgba
}
const frames=new Map();
function picture(model,w,h,...params){
 let cv=document.createElement('canvas');cv.width=w;cv.height=h;
 cv.getContext('2d').putImageData(new ImageData(render(model,w,h,...params),w,h),0,0);return cv
}
function race(c,x,y,k,id,paint,angle,brake,wing,rims,boost,glow,wide,change,keyDamage){
 const m=Fleet.models[id],q=angle<0?-1:1;
 let a=abs(angle);a=Math.round(a/(a<.26?.033:.085))*(a<.26?.033:.085);
 const small=k<58,tilt=wide?.325:.229,sz=small?50:140,ww=Math.ceil((m.width*abs(cos(a))+m.length*abs(sin(a))+.68)*sz*1.21),hh=Math.ceil((m.h+.55+m.length*sin(tilt))*sz*1.2);
 let key=[id,paint,a,!!brake,wing,rims,wide,small,keyDamage].join('|'),cv=frames.get(key);
 if(!cv){
 const mesh=Fleet.get(id,rims,wing,1);cv=picture(change?change(mesh):mesh,ww,hh,a,tilt,sz,paint,brake);
 if(frames.size>34)frames.delete(frames.keys().next().value);
 frames.set(key,cv)}
 c.save();c.translate(x,y);c.scale(q*k,k);
 if(glow||brake){c.save();c.scale(1,.18);const g=c.createRadialGradient(0,0,0,0,0,1.78);g.addColorStop(0,glow?'#'+glow.toString(16).padStart(6,'0')+'90':'#ff152b87');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(-2,-2,4,4);c.restore()}
 c.drawImage(cv,-ww/2/sz,-hh/2/sz-m.h*.46,ww/sz,hh/sz);
 if(boost)for(const s of [-1,1]){let sx=(s*m.width*.333*cos(a)-m.length*.5*sin(a))*1.17,sy=m.length*.53*sin(tilt)-.31;let g=c.createRadialGradient(sx,sy,0,sx,sy,.26);g.addColorStop(0,'#fff');g.addColorStop(.41,'#56ccff');g.addColorStop(1,'#005dff00');c.fillStyle=g;c.fillRect(sx-.27,sy-.27,.54,.54)}
 c.restore()
}
return {render,picture,race}
})();
