// shared drawing helpers: box braids, black star, chrome gradient
function rnd(seed){let s=seed>>>0;return()=>((s=Math.imul(s^s>>>15,2246822507)+0x9e3779b9>>>0)/4294967296)}
// a box braid along a sampled curve: chain of slanted ellipses + gold cuff
function braid(pts, w, opts={}){
  const col=opts.col||['#ff2a2a','#c40d1c','#7a0610'];
  const id='bg'+Math.random().toString(36).slice(2,7);
  let out=`<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${col[0]}"/><stop offset=".55" stop-color="${col[1]}"/><stop offset="1" stop-color="${col[2]}"/></linearGradient></defs><g>`;
  // resample evenly
  const seg=[];let L=0;for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(d);L+=d}
  const step=w*0.62;let t=0,k=0,acc=0,n=0;
  const at=d=>{let a=0;for(let i=0;i<seg.length;i++){if(a+seg[i]>=d){const f=(d-a)/seg[i];return[pts[i][0]+(pts[i+1][0]-pts[i][0])*f,pts[i][1]+(pts[i+1][1]-pts[i][1])*f,Math.atan2(pts[i+1][1]-pts[i][1],pts[i+1][0]-pts[i][0])]}a+=seg[i]}const p=pts[pts.length-1];return[p[0],p[1],0]};
  const taper=opts.taper??0.55;
  for(let d=0;d<L;d+=step){const [x,y,a]=at(d);const f=1-taper*(d/L);const ww=w*f;const side=(n++%2?1:-1);
    const deg=a*180/Math.PI+side*28;
    out+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(ww*0.62).toFixed(1)}" ry="${(ww*0.36).toFixed(1)}" transform="rotate(${deg.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="url(#${id})" stroke="#3a0006" stroke-width="${(ww*0.07).toFixed(1)}"/>`;
    out+=`<ellipse cx="${(x-ww*0.12).toFixed(1)}" cy="${(y-ww*0.1).toFixed(1)}" rx="${(ww*0.25).toFixed(1)}" ry="${(ww*0.08).toFixed(1)}" transform="rotate(${deg.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#ffb3a8" opacity=".55"/>`;
  }
  if(opts.cuff!==false){const [x,y,a]=at(L*0.82);const ww=w*(1-taper*0.82);
    out+=`<rect x="${x-ww*0.55}" y="${y-ww*0.3}" width="${ww*1.1}" height="${ww*0.6}" rx="${ww*0.15}" transform="rotate(${a*180/Math.PI} ${x} ${y})" fill="#f6c94a" stroke="#6b4a00" stroke-width="${ww*0.06}"/>`;
    const [ex,ey]=at(L);out+=`<circle cx="${ex}" cy="${ey}" r="${w*0.22}" fill="#f6c94a" stroke="#6b4a00" stroke-width="${w*0.05}"/>`}
  return out+'</g>';
}
// smooth curve points from a start, direction, with sine sway
function sway(x,y,len,dir,amp,freq,phase,n=60){const p=[];for(let i=0;i<=n;i++){const t=i/n;const s=t*len;const off=Math.sin(t*freq*Math.PI*2+phase)*amp*t;p.push([x+Math.cos(dir)*s-Math.sin(dir)*off,y+Math.sin(dir)*s+Math.cos(dir)*off])}return p}
function star(cx,cy,r,fill='#000',extra=''){let p=[];for(let i=0;i<10;i++){const rr=i%2?r*0.382:r;const a=-Math.PI/2+i*Math.PI/5;p.push((cx+rr*Math.cos(a)).toFixed(1)+','+(cy+rr*Math.sin(a)).toFixed(1))}return `<polygon points="${p.join(' ')}" fill="${fill}" ${extra}/>`}
const CHROME='linear-gradient(180deg,#ffffff 0%,#d9dde4 22%,#7d8594 45%,#2c313a 50%,#9aa3b2 58%,#f4f6fa 78%,#b8bfcc 100%)';
