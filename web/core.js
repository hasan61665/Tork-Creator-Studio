export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function wav(samples,rate=44100){const b=new ArrayBuffer(44+samples.length*2),v=new DataView(b);function str(i,s){for(let j=0;j<s.length;j++)v.setUint8(i+j,s.charCodeAt(j))}str(0,'RIFF');v.setUint32(4,b.byteLength-8,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,samples.length*2,true);for(let i=0;i<samples.length;i++)v.setInt16(44+i*2,Math.round(clamp(samples[i],-1,1)*32767),true);return b}
export function synth(kind,seconds,rate=44100,seed=1234){let a=new Float32Array(Math.round(clamp(seconds,.2,15)*rate)),s=seed|0,low=0;for(let i=0;i<a.length;i++){s=(Math.imul(1664525,s)+1013904223)|0;let n=(s>>>0)/2147483648-1,t=i/rate;low=low*.96+n*.04;let e=Math.min(1,t*80,(seconds-t)*35),v=0;
 if(kind==='Ayak sesi'){let f=t% .48;v=(low*2+n*.28)*Math.exp(-f*24)}
 else if(kind==='Yağmur')v=n*.13+low*.45+(Math.abs(n)>.995?n*.42:0);
 else if(kind==='Rüzgâr')v=low*1.8*(.55+.45*Math.sin(t*2.7));
 else if(kind==='Motor'){let f=45*t+7*t*t;v=Math.sin(f*6.283)*.35+Math.sin(f*12.566)*.18+low*.4}
 else if(kind==='Kapı')v=(Math.sin(2*Math.PI*(100*t+190*t*t))*.2+n*.10)*Math.exp(-t*2)+low*2*Math.exp(-Math.abs(t-.7)*28)
 else if(kind==='Sandık')v=(Math.sin(2*Math.PI*260*t)*.22+Math.sin(2*Math.PI*392*t)*.18)*Math.exp(-t*4)+n*.28*Math.exp(-t*30);
 else v=(Math.sin(2*Math.PI*440*t)*.4+n*.2)*Math.exp(-t*9);
 a[i]=clamp(v*clamp(e,0,1),-1,1)}return a}
export function editAudio(a,rate,start,end,speed,gain,echo){let lo=Math.floor(clamp(start,0,1)*a.length),hi=Math.max(lo+1,Math.floor(clamp(end,0,1)*a.length));let len=Math.max(1,Math.min(rate*60,Math.floor((hi-lo)/speed))),out=new Float32Array(len),delay=Math.floor(rate*.18);for(let i=0;i<len;i++){let p=lo+i*speed,j=Math.floor(p),f=p-j;out[i]=clamp(((a[j]||0)*(1-f)+(a[j+1]||0)*f)*gain+(i>=delay?out[i-delay]*echo:0),-1,1)}return out}
// Orthographic silhouette intersection. Inputs are cropped, centered masks of known turntable angles.
export function hull(views,N=40){N=Math.floor(clamp(N,20,64));if(views.length<3)throw Error('En az üç farklı açı gerekir.');let grid=new Uint8Array(N*N*N),id=(x,y,z)=>(z*N+y)*N+x;function sample(v,x,y,z){let t=v.angle*Math.PI/180,u=x*Math.cos(t)+z*Math.sin(t),U=Math.round((u*.5+.5)*(v.w-1)),V=Math.round((.5-y*.5)*(v.h-1));if(U<0||U>=v.w||V<0||V>=v.h)return -1;return V*v.w+U}
 for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){let X=(x+.5)/N*2-1,Y=(y+.5)/N*2-1,Z=(z+.5)/N*2-1;grid[id(x,y,z)]=views.every(v=>{let i=sample(v,X,Y,Z);return i>=0&&v.mask[i]})?1:0}
 const sides=[[1,0,0,[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]],[-1,0,0,[[0,0,1],[0,1,1],[0,1,0],[0,0,0]]],[0,1,0,[[0,1,1],[1,1,1],[1,1,0],[0,1,0]]],[0,-1,0,[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]],[0,0,1,[[1,0,1],[1,1,1],[0,1,1],[0,0,1]]],[0,0,-1,[[0,0,0],[0,1,0],[1,1,0],[1,0,0]]]],p=[],c=[],idx=[];
 const occupied=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<N&&y<N&&z<N&&grid[id(x,y,z)];
 for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(!occupied(x,y,z))continue;for(let [dx,dy,dz,vs] of sides){if(occupied(x+dx,y+dy,z+dz))continue;let k=p.length/3,X=(x+.5)/N*2-1,Y=(y+.5)/N*2-1,Z=(z+.5)/N*2-1;let color=[.6,.6,.6];let best=-Infinity;for(let v of views){let t=v.angle*Math.PI/180,score=dz*Math.cos(t)-dx*Math.sin(t),i=sample(v,X,Y,Z);if(i>=0&&v.mask[i]&&score>best){best=score;color=[v.rgb[i*4]/255,v.rgb[i*4+1]/255,v.rgb[i*4+2]/255]}}
 for(let q of vs){p.push((x+q[0])/N-.5,(y+q[1])/N,(z+q[2])/N-.5);c.push(...color)}idx.push(k,k+1,k+2,k,k+2,k+3)}}
 if(!idx.length)throw Error('Silüetler kesişmiyor. Fotoğraf açılarını ve arka planı kontrol et.');return {p,c,idx,voxels:grid.reduce((a,b)=>a+b,0)}
}
