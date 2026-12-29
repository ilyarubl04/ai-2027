(()=>{
const canvas=document.getElementById('sculpt'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
let intro=0,pulse=1;
let ready=false,request=0,visible=true,grip=null,draw=null,initial=true;
let px=0,py=0,sx=0,sy=0,prev=0,velX=0,velY=0;
function init(){
if(ready)return;
const gl=canvas?.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
if(!gl){canvas.hidden=true;return}
let program=gl.createProgram();
function shader(type,s){let a=gl.createShader(type);gl.shaderSource(a,s);gl.compileShader(a);if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a));gl.attachShader(program,a)}
shader(gl.VERTEX_SHADER,`#version 300 es
in vec3 pos,norm,skin;
uniform vec3 turns;
uniform float progress;
out vec3 N, K, P;
mat3 rx(float q){return mat3(1.,0.,0.,0.,cos(q),-sin(q),0.,sin(q),cos(q));}
mat3 ry(float q){return mat3(cos(q),0.,sin(q),0.,1.,0.,-sin(q),0.,cos(q));}
mat3 rz(float q){return mat3(cos(q),-sin(q),0.,sin(q),cos(q),0.,0.,0.,1.);}
void main(){
 mat3 r=rz(turns.z)*rx(turns.x)*ry(turns.y);
 float t=skin.z*6.283185;
 vec3 center=vec3(sin(t)+2.*sin(2.*t),cos(t)-2.*cos(2.*t),-1.16*sin(3.*t));
 float rise=pow(max(0.,sin(progress*3.141593)),2.);
 float bend=pow(.5+.5*cos(t-6.283185*progress),5.);
 float scale=1.-rise*.52*bend;
 vec3 point=center+(pos-center)*scale;
 point+=rise*bend*(.069*center+vec3(0.,0.,.1));
 N=r*norm; K=skin;P=r*point;
 gl_Position=vec4(P.xy*.251*(1.+P.z*.02),-P.z*.16,1.);
}`);
shader(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;
in vec3 N,K,P;
out vec4 color;
void main(){
 vec3 n=normalize(N);
 vec3 light=normalize(vec3(-.62,1.,.64));
 float d=clamp(.47+.5*dot(light,n)+.05*P.z+.03*P.y,0.,1.);
 float ao=K.x;
 float rim=K.y;
 float g=pow(max(0.,dot(n,normalize(light+vec3(0,0,1)))),12.);
 vec3 dark=vec3(.14,.018,.003), lo=vec3(.96,.175,.008),hi=vec3(1.,.395,.048);
 vec3 c=mix(dark,lo,smoothstep(.05,.55,d));
 c=mix(c,hi,smoothstep(.50,1.1,d));
 c+=vec3(.33,.32,.20)*g+vec3(.03,.045,.01)*pow(1.-abs(n.z),3.);
 c*=ao*(.32+.68*rim);
 c+=.018*(fract(sin(dot(gl_FragCoord.xy,vec2(1.827,29.997)))*37813.)-.5);
 color=vec4(c,1.);
}`);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;gl.useProgram(program);
const {sin,cos,PI,hypot}=Math,T=2*PI;
function path(t){return [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.16*sin(3*t)]}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>a.map(y=>y/hypot(...a)),add=(a,b,k=1)=>a.map((x,i)=>x+k*b[i]);
let v=[],indices=[],M=44,D=187;
const centers=Array.from({length:D},(_,o)=>path(T*o/D));
for(let j=0;j<D;j++){
 let t=j*T/D,c=path(t),s=add(path(t+.001),path(t-.001),-1),w=hypot(...s)*T/D/.002/2,l=unit(s),u=unit(cross(l,[0,0,1])),b=cross(l,u);
 let R=.734+.075*cos(t*3+.9),start=v.length/9;
 const profile=[ [.0,-1.15,0,-1,.2],[.89,-.5,0,-1,.5],[.98,-.5,0,-1,.88],[1,-.33,.85,-.53,.98],[1,0,1,0,1],[1,.33,.85,.53,.98],[.98,.5,0,1,.88],[.89,.5,0,1,.5],[.0,1.15,0,1,.2] ];
 for(let m=0;m<M;m++){
 let a=T*m/M,rad=add(u.map(x=>x*cos(a)),b,sin(a)),p=add(c,rad,R);
 let ao=1;
 for(let o=0;o<D;o+=3){
 let diff=Math.abs(o-j);if(diff<9||diff>D-9)continue;
 let a=centers[o],x=a[0]-p[0],y=a[1]-p[1],z=a[2]-p[2],q=Math.sqrt(x*x+y*y+z*z),f=x*rad[0]+y*rad[1]+z*rad[2];
 if(f>0)ao-=Math.max(0,3.15-q)*.034*f/(q*q);
 }
 ao=Math.max(.19,ao);
 profile.forEach(([r,k,x,y,e],i)=>{
 let pt=add(add(c,rad,r*R),l,k*w),n=add(rad.map(z=>z*x),l,y);
 v.push(...pt,...n,ao,e,j/D);
 if(i){let a=start+m*profile.length+i,h=start+((m+1)%M)*profile.length+i;indices.push(a-1,a,h-1,h-1,a,h)}
 });
 }
}
function buf(t,x){gl.bindBuffer(t,gl.createBuffer());gl.bufferData(t,x,gl.STATIC_DRAW)}
buf(gl.ARRAY_BUFFER,new Float32Array(v));buf(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(indices));
['pos','norm','skin'].forEach((k,i)=>{let a=gl.getAttribLocation(program,k);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,i*12)});
const uniform=gl.getUniformLocation(program,'turns'),phase=gl.getUniformLocation(program,'progress');
draw=()=>{
  let size=Math.min(1200,Math.round(canvas.clientWidth*Math.min(2,window.devicePixelRatio||1)*1.1));
  if(!size)return;if(size!==canvas.width)canvas.height=canvas.width=size;
  gl.viewport(0,0,size,size);gl.enable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const a=3.141593*pulse,b=Math.sin(a)**2,c=.5*b*Math.sin(a*2);
  gl.uniform1f(phase,pulse);
  gl.uniform3f(uniform,-.18+sy+b*.32,.12+sx+b*.59+.4*c,.60-.42*b-.37*c);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_INT,0);
  if(initial){canvas.parentElement.classList.add('ready');initial=false}
};
ready=true;
new ResizeObserver(()=>{if(visible&&!initial)draw()}).observe(canvas);
}
function tick(ms){
  request=0;if(!visible||document.hidden||!ready)return;
  if(intro){
    pulse=Math.min(1,(ms-intro)/3350);if(pulse>=1)intro=0
  }
  const d=Math.min(40,prev?ms-prev:16);prev=ms;
  const f=reduced.matches?1:1-Math.exp(-d/(grip?39:91));
  if(!grip&&!reduced.matches){
    const damping=Math.exp(-d/119);
    px+=velX*119*(1-damping);py+=velY*119*(1-damping);
    velX*=damping;velY*=damping
  }
  sx+=(px-sx)*f;sy+=(py-sy)*f;
  draw();
  if(intro||Math.abs(px-sx)+Math.abs(py-sy)>.0008||(!grip&&Math.abs(velX)+Math.abs(velY)>.000008))request=requestAnimationFrame(tick);
  else prev=0;
}
function move(){if(!ready)init();if(ready&&visible&&!request)request=requestAnimationFrame(tick)}
new IntersectionObserver(es=>{
  visible=es[0].isIntersecting;
  if(!visible){if(request)cancelAnimationFrame(request);request=prev=velX=velY=intro=0;pulse=1;grip=null}
  else if(ready&&!initial)move()
}).observe(canvas);
function prepare(){if(!ready&&visible)try{init()}catch{canvas.hidden=true}}
function animateCover(){
 if(visible&&scrollY<innerHeight*.48&&!document.hidden&&initial&&!reduced.matches&&!grip){
   prepare();
   if(ready){intro=performance.now();pulse=0;move()}
 }
}
if(document.readyState==='complete')setTimeout(animateCover,220);
else addEventListener('load',()=>setTimeout(animateCover,220),{once:true});
reduced.addEventListener?.('change',()=>{if(reduced.matches){intro=0;pulse=1;velX=velY=0;if(ready)move()}});
canvas.addEventListener('pointerenter',prepare,{once:true});
canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  prepare();velX=velY=0;
  grip={x:e.clientX,y:e.clientY,at:e.timeStamp,id:e.pointerId};
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove=e=>{
  if(!grip||e.pointerId!==grip.id)return;
  const k=4.5/canvas.clientWidth,dx=(grip.x-e.clientX)*k,dy=(e.clientY-grip.y)*k;
  const dt=Math.max(8,e.timeStamp-grip.at);
  if(dt>120||reduced.matches){velX=velY=0}
  else {velX=Math.max(-.008,Math.min(.008,.4*velX+.6*dx/dt));velY=Math.max(-.008,Math.min(.008,.4*velY+.6*dy/dt))}
  px+=dx;py+=dy;Object.assign(grip,{x:e.clientX,y:e.clientY,at:e.timeStamp});move()
};
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{
  if(!grip||e.pointerId!==grip.id)return;
  if(e.timeStamp-grip.at>60||e.type==='pointercancel')velX=velY=0;
  grip=null;if(!initial||px||py)move()
};
canvas.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)){
    e.preventDefault();velX=velY=0;
    px+=e.key==='ArrowLeft'?.27:e.key==='ArrowRight'?-.27:0;py+=e.key==='ArrowUp'?-.27:e.key==='ArrowDown'?.27:0;
    if(e.key==='Home'){px=py=intro=0;pulse=1}move()
  }
};
canvas.ondblclick=()=>{px=py=velX=velY=intro=0;pulse=1;move()};
canvas.addEventListener('webglcontextlost',()=>{initial=true;ready=false;canvas.parentElement.classList.remove('ready');canvas.hidden=true});
})();
