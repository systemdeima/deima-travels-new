/* Deima Travels · gate globe. Plain WebGL (no library), ~6 KB. Loaded lazily by motion.js on desktop only.
   Dotted Earth turned towards Colombo, with flight paths that follow the door you point at:
   out = Colombo to the world, in = the world to Colombo, events = teams gathering in Sri Lanka. */
(()=>{'use strict';
const gate=document.getElementById('gate');if(!gate)return;
const box=document.createElement('div');box.className='gGlobe';box.setAttribute('aria-hidden','true');
const cv=document.createElement('canvas');box.appendChild(cv);
const bg=gate.querySelector('.gBg');if(bg)bg.after(box);else gate.prepend(box);
const gl=cv.getContext('webgl',{antialias:true,premultipliedAlpha:true,alpha:true});if(!gl){box.remove();return}
const D=Math.PI/180,CMB=[6.93,79.85];
const DEST={out:[[4.17,73.51],[35.68,139.69],[1.35,103.82],[25.2,55.27],[51.5,-.12],[13.75,100.5],[-33.87,151.2],[37.57,126.98]],
 in:[[51.5,-.12],[35.68,139.69],[48.85,2.35],[-33.87,151.2],[37.57,126.98],[52.52,13.4],[25.2,55.27],[1.35,103.82]],
 mice:[[1.35,103.82],[12.97,77.59],[25.2,55.27],[22.3,114.17],[3.14,101.69],[19.07,72.88],[35.68,139.69],[28.61,77.21]]};
const COL={out:[.118,.42,1],in:[.06,.62,.56],mice:[.86,.15,.47],idle:[.118,.42,1]};
const v3=(lat,lon)=>[Math.cos(lat*D)*Math.sin(lon*D),Math.sin(lat*D),Math.cos(lat*D)*Math.cos(lon*D)];
// ---------- shaders
const VS=`attribute vec3 p;attribute float k;uniform mat3 R;uniform float S,dpr,prog,tail,mv;varying float a;varying float kk;
void main(){vec3 q=R*p;float z=q.z;gl_Position=vec4(q.x*S,q.y*S,-z*.5,1.);
 if(mv<.5){a=smoothstep(-.05,.45,z)*.5+.06*step(0.,z);gl_PointSize=(1.4+1.6*max(z,0.))*dpr*S*1.15;}
 else if(mv<1.5){float d=prog-k;a=(d>=0.&&d<tail)?(1.-d/tail):0.;a*=smoothstep(-.15,.2,z);gl_PointSize=(3.2+2.6*(1.-d/tail))*dpr*S*1.1;}
 else{a=1.;gl_PointSize=k*dpr;}kk=k;}`;
const FS=`precision mediump float;varying float a;varying float kk;uniform vec3 col;uniform float mf;uniform float t;
void main(){vec2 c=gl_PointCoord-.5;float r=length(c);if(mf>1.5){float ring=fract(t*.6);float w=smoothstep(.02,0.,abs(r-ring*.5))*(1.-ring);float dot=smoothstep(.12,.08,r);gl_FragColor=vec4(col,1.)*(w*.9+dot);return;}
 float m=smoothstep(.5,.32,r);if(m<=0.)discard;gl_FragColor=vec4(col,1.)*a*m;}`;
function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o}
let pr;try{pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw gl.getProgramInfoLog(pr)}catch(e){box.remove();return}
gl.useProgram(pr);
const UL={},U=n=>UL[n]||(UL[n]=gl.getUniformLocation(pr,n)),MODE=v=>{gl.uniform1f(U('mv'),v);gl.uniform1f(U('mf'),v)},A={p:gl.getAttribLocation(pr,'p'),k:gl.getAttribLocation(pr,'k')};
function buf(arr,n){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);return{b,n}}
function bind(P,K,stride){gl.bindBuffer(gl.ARRAY_BUFFER,P);gl.enableVertexAttribArray(A.p);gl.vertexAttribPointer(A.p,3,gl.FLOAT,false,16,0);gl.enableVertexAttribArray(A.k);gl.vertexAttribPointer(A.k,1,gl.FLOAT,false,16,12)}
// ---------- arcs (great circle, lifted), as dense dots carrying their position 0..1
function arc(a,b,lift){const A0=v3(...a),B0=v3(...b),om=Math.acos(Math.min(1,A0[0]*B0[0]+A0[1]*B0[1]+A0[2]*B0[2])),n=Math.max(40,Math.round(om*90)),out=[];
 for(let i=0;i<=n;i++){const t=i/n,s1=Math.sin((1-t)*om)/Math.sin(om),s2=Math.sin(t*om)/Math.sin(om),h=1+Math.sin(Math.PI*t)*lift*Math.min(1,om*1.1);
  out.push((A0[0]*s1+B0[0]*s2)*h,(A0[1]*s1+B0[1]*s2)*h,(A0[2]*s1+B0[2]*s2)*h,t)}return out}
const arcs={};for(const m of ['out','in','mice'])arcs[m]=DEST[m].map(d=>{const pts=m==='out'?arc(CMB,d,.22):arc(d,CMB,m==='mice'?.14:.22);return buf(pts,pts.length/4)});
const hub=buf([...v3(...CMB),26],1);
let land=null;
fetch('assets/globe-land.bin?v=1').then(r=>r.arrayBuffer()).then(ab=>{const u=new Uint16Array(ab),o=[];for(let i=0;i<u.length;i+=2){o.push(...v3(u[i]/100-90,u[i+1]/100-180),0)}land=buf(o,o.length/4);box.classList.add('on')}).catch(()=>box.remove());
// ---------- state
let mode='idle',t0=performance.now(),cur=0,shown=[],dpr=Math.min(devicePixelRatio||1,matchMedia('(pointer:coarse)').matches?1.25:1.75);
const sel=()=>{const m=mode==='idle'?'out':mode;const L=arcs[m].length;const pick=[];const base=Math.floor((performance.now()-t0)/2600);for(let i=0;i<(mode==='idle'?3:L);i++)pick.push((base+i*3)%L);return{m,pick}};
gate.querySelectorAll('.door').forEach(d=>{const set=()=>{mode={world:'out',island:'in',mice:'mice'}[d.dataset.go]||'idle';t0=performance.now()};d.addEventListener('pointerenter',set);d.addEventListener('focus',set);d.addEventListener('pointerleave',()=>{mode='idle'});d.addEventListener('blur',()=>{mode='idle'})});
function place(){const pin=gate.querySelector('.gPin'),g=gate.getBoundingClientRect();if(!pin)return;const p=pin.getBoundingClientRect(),W=box.offsetWidth,cy=p.top+p.height/2-g.top;box.style.top=Math.round(cy+.266*W-W/2)+'px';box.style.bottom='auto'}
function size(){place();const r=box.getBoundingClientRect(),w=Math.round(r.width*dpr);if(cv.width!==w){cv.width=w;cv.height=w}gl.viewport(0,0,cv.width,cv.height)}
function rot(t){const lon=-CMB[1]+Math.sin(t*.00005)*14,tilt=(46-CMB[0])*D,cy=Math.cos(lon*D),sy=Math.sin(lon*D),cx=Math.cos(tilt),sx=Math.sin(tilt);
 // Ry(lon) then Rx(tilt) ; column-major for GLSL
 const ry=[cy,0,-sy, 0,1,0, sy,0,cy],rx=[1,0,0, 0,cx,-sx, 0,sx,cx];
 const m=(a,b)=>{const o=new Array(9);for(let c=0;c<3;c++)for(let r=0;r<3;r++){o[c*3+r]=a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2]}return o};return m(rx,ry)}
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
let raf=0;
function draw(now){raf=0;if(gate.hidden||document.hidden)return;size();gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
 const S=.74;gl.uniformMatrix3fv(U('R'),false,rot(now));gl.uniform1f(U('S'),S);gl.uniform1f(U('dpr'),dpr*cv.width/900/dpr);gl.uniform1f(U('t'),now/1000);
 if(land){bind(land.b);MODE(0);gl.uniform3f(U('col'),.07,.22,.5);gl.drawArrays(gl.POINTS,0,land.n)}
 const {m,pick}=sel();const c=COL[mode]||COL.idle;gl.uniform3fv(U('col'),c);MODE(1);gl.uniform1f(U('tail'),.42);
 pick.forEach((i,j)=>{const a=arcs[m][i];const ph=((now-t0)/2600+j*.33)%1;gl.uniform1f(U('prog'),ph*1.42);bind(a.b);gl.drawArrays(gl.POINTS,0,a.n)});
 bind(hub.b);MODE(2);gl.uniform3fv(U('col'),c);gl.uniform1f(U('dpr'),dpr*(mode==='mice'?2.4:1.6));gl.drawArrays(gl.POINTS,0,1);
 raf=requestAnimationFrame(draw)}
const go=()=>{if(!raf&&!gate.hidden&&!document.hidden)raf=requestAnimationFrame(draw)};
new MutationObserver(go).observe(gate,{attributes:true,attributeFilter:['hidden']});document.addEventListener('visibilitychange',go);addEventListener('resize',()=>{dpr=Math.min(devicePixelRatio||1,matchMedia('(pointer:coarse)').matches?1.25:1.75);go()});
go();
})();
