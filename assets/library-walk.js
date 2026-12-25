/* Texture-mapped, real perspective library passage. No video or external runtime. */
(() => {
 'use strict';
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const assetsDirectory = new URL('.',document.currentScript.src);
 let shelfImage=null;
 const shelfReady=new Promise(resolve=>{
  const img=new Image();
  img.onload=()=>{shelfImage=img;resolve(true)};
  img.onerror=()=>resolve(false);
  img.src=new URL('shelf-texture.webp',assetsDirectory).href;
 });
 function seeded(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
 function grainTexture(kind){
  const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),r=seeded(kind==='floor'?645:111);
  x.fillStyle=kind==='floor'?'#3d2419':'#41241f';x.fillRect(0,0,512,512);
  if(kind==='floor'){
   const w=76;
   for(let n=0;n<7;n++){
    const a=n*w; const col=['#5f3c28','#4b2b20','#69442c','#503022','#563522','#70492b','#422c1c'][n];
    x.fillStyle=col;x.fillRect(a,0,w-2,512);
    x.fillStyle='#21110d';x.fillRect(a,0,2,512);
    for(let j=0;j<12;j++){
     const y=(n%2?64:0)+j*146;x.fillStyle='#2a1812';x.fillRect(a,y%512,w-1,2);
    }
   }
  }
  for(let i=0;i<1700;i++){
   const xx=r()*512, yy=r()*512, l=10+r()*160;
   x.strokeStyle=i%2?'rgba(175,112,70,.10)':'rgba(10,5,3,.12)';
   x.lineWidth=0.5+r()*1.6;x.beginPath();x.moveTo(xx,yy);x.quadraticCurveTo(xx+(r()-.5)*6,yy+l/2,xx+(r()-.5)*4,yy+l);x.stroke();
  }
  return c;
 }
 const vs=`
 attribute vec3 a_position;attribute vec2 a_uv;attribute vec3 a_normal;
 uniform vec3 u_camera;uniform float u_yaw,u_pitch,u_aspect;
 varying vec2 v_uv;varying vec3 v_world,v_normal;varying float v_depth;
 void main(){
  vec3 q=a_position-u_camera;
  float x=cos(u_yaw)*q.x-sin(u_yaw)*q.z;
  float z=sin(u_yaw)*q.x+cos(u_yaw)*q.z;
  float y=cos(u_pitch)*q.y-sin(u_pitch)*z;
  z=sin(u_pitch)*q.y+cos(u_pitch)*z;
  float focal=1.37;
  gl_Position=vec4(x*focal/u_aspect,y*focal,1.0057*z-.1605,z);
  v_uv=a_uv;v_world=a_position;v_normal=a_normal;v_depth=z;
 }`;
 const fs=`
 precision mediump float;
 uniform sampler2D u_texture;uniform float u_base;uniform vec3 u_tint;uniform float u_time;
 varying vec2 v_uv;varying vec3 v_world,v_normal;varying float v_depth;
 void main(){
  vec3 base=texture2D(u_texture,v_uv).rgb*u_tint;
  float lampDist=abs(mod(v_world.z+1.25,4.6)-2.3);
  float pool=exp(-lampDist*lampDist*.28);
  float level=clamp((v_world.y+.3)/3.9,0.0,1.0);
  float flicker=1.0+.025*sin(u_time*9.0+v_world.z*.44)+.016*sin(u_time*13.0);
  float ambient=u_base+pool*.48*flicker;
  float directional=.82+.15*abs(v_normal.x)+.11*max(0.0,v_normal.y);
  vec3 illumination=vec3(1.12,.81,.63)*ambient*directional;
  vec3 rgb=base*illumination;
  float fog=clamp((v_depth-15.0)/24.0,0.0,.77);
  rgb=mix(rgb,vec3(.086,.043,.037),fog);
  gl_FragColor=vec4(rgb,1.0);
 }`;
 function shader(gl,type,src){let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
 const programFor=gl=>{const p=gl.createProgram(),v=shader(gl,gl.VERTEX_SHADER,vs),f=shader(gl,gl.FRAGMENT_SHADER,fs);gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);gl.deleteShader(v);gl.deleteShader(f);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p};
 function texture(gl,source){
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  const c=document.createElement('canvas');c.width=512;c.height=512;const ctx=c.getContext('2d');ctx.drawImage(source,0,0,512,512);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);return t
 }
 function fallbackShelf(){
  const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d'),r=seeded(74);
  ctx.fillStyle='#29140f';ctx.fillRect(0,0,512,512);
  const colors=['#3a171d','#4f211c','#1e2321','#57402c','#65412e','#302224','#662c2d','#292929'];
  for(let row=0;row<5;row++){
   const y=row*101+6;let a=10;
   while(a<500){const w=8+r()*23,h=63+r()*21;ctx.fillStyle=colors[Math.floor(r()*colors.length)];ctx.fillRect(a,y+87-h,w-1,h);ctx.fillStyle='rgba(208,160,107,.22)';ctx.fillRect(a+2,y+93-h,Math.max(1,w-5),2);ctx.fillRect(a+2,y+80,Math.max(1,w-5),2);ctx.fillStyle='rgba(255,255,255,.055)';ctx.fillRect(a,y+87-h,2,h);a+=w;}
   const g=ctx.createLinearGradient(0,y+87,0,y+100);g.addColorStop(0,'#936147');g.addColorStop(.3,'#4e2c20');g.addColorStop(1,'#21110d');ctx.fillStyle=g;ctx.fillRect(0,y+87,512,13);
  }
  return c;
 }
 function buildScene(gl,program){
  const shelf=texture(gl,shelfImage||fallbackShelf()),wood=texture(gl,grainTexture('wood')),floor=texture(gl,grainTexture('floor'));
  const batches={shelf:{data:[],tex:shelf,base:.52,tint:[1.08,1,1]},wood:{data:[],tex:wood,base:.47,tint:[1.05,1,1]},floor:{data:[],tex:floor,base:.63,tint:[1,1,1]}};
  function quad(batch,a,b,c,d,normal,uv=[[0,0],[1,0],[1,1],[0,1]]){
   const verts=[a,b,c,d];for(let idx of [0,1,2,0,2,3])batch.data.push(...verts[idx],...uv[idx],...normal)
  }
  function box(batch,x1,y1,z1,x2,y2,z2){
   quad(batch,[x1,y1,z1],[x2,y1,z1],[x2,y2,z1],[x1,y2,z1],[0,0,-1]);
   quad(batch,[x2,y1,z2],[x1,y1,z2],[x1,y2,z2],[x2,y2,z2],[0,0,1]);
   quad(batch,[x1,y1,z2],[x1,y1,z1],[x1,y2,z1],[x1,y2,z2],[-1,0,0]);
   quad(batch,[x2,y1,z1],[x2,y1,z2],[x2,y2,z2],[x2,y2,z1],[1,0,0]);
   quad(batch,[x1,y2,z1],[x2,y2,z1],[x2,y2,z2],[x1,y2,z2],[0,1,0]);
   quad(batch,[x1,y1,z2],[x2,y1,z2],[x2,y1,z1],[x1,y1,z1],[0,-1,0]);
  }
  // Both shelves run parallel to the reader's actual forward camera path.
  const aisle=1.7,height=4.45,segment=2.4;
  for(let i=-2;i<12;i++){
   let z=i*segment,z2=z+segment;
   const uv=i%2===0?[[0,0],[1,0],[1,1],[0,1]]:[[1,0],[0,0],[0,1],[1,1]];
   quad(batches.shelf,[-aisle,0,z2],[-aisle,0,z],[-aisle,height,z],[-aisle,height,z2],[1,0,0],uv);
   quad(batches.shelf,[aisle,0,z],[aisle,0,z2],[aisle,height,z2],[aisle,height,z],[-1,0,0],uv);
   // Slightly protruding pilasters create physically distinct bookshelf bays.
   box(batches.wood,-aisle-.02,0,z-.038,-aisle+.10,height,z+.038);
   box(batches.wood,aisle-.10,0,z-.038,aisle+.02,height,z+.038);
   if(i%2===0){
    box(batches.wood,-aisle-.1,height-.06,z-.065,aisle+.1,height+.02,z+.065);
   }
  }
  // Oak planks, overhead ceiling, and an end-cap bookcase for a coherent scene.
  quad(batches.floor,[-aisle,0,-5],[aisle,0,-5],[aisle,0,31],[-aisle,0,31],[0,1,0],[[0,0],[1,0],[1,9],[0,9]]);
  quad(batches.wood,[-aisle,height,-5],[-aisle,height,31],[aisle,height,31],[aisle,height,-5],[0,-1,0],[[0,0],[0,9],[1,9],[1,0]]);
  quad(batches.shelf,[-aisle,0,29],[aisle,0,29],[aisle,height,29],[-aisle,height,29],[0,0,-1]);
  // Baseboards and crown moulding are real depth-bearing geometry.
  for(let side of [-1,1]){
   const x=side*aisle;
   box(batches.wood,x-.035,0,-5,x+.035,.15,29);
   box(batches.wood,x-.065,height-.20,-5,x+.065,height-.03,29);
  }
  for(const b of Object.values(batches)){b.buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b.data),gl.STATIC_DRAW)}
  return batches
 }
 async function start(canvas,{duration=5000,onProgress=()=>{},onDone=()=>{}}={}){
  // Never block navigation if the texture is unavailable or WebGL is unsupported.
  await Promise.race([shelfReady,new Promise(r=>setTimeout(r,800))]);
  const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true});
  if(!gl)return null;
  let program,batches,frame=0,cancelled=false,done=false,first=null;
  let contextLost=false;
  const lost=e=>{e.preventDefault();contextLost=true;stop();onDone()};
  function stop(){if(cancelled)return;cancelled=true;cancelAnimationFrame(frame);canvas.removeEventListener('webglcontextlost',lost);if(!contextLost){if(batches)Object.values(batches).forEach(b=>{gl.deleteBuffer(b.buffer);gl.deleteTexture(b.tex)});if(program)gl.deleteProgram(program)}}
  try{
   program=programFor(gl);batches=buildScene(gl,program);
   gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(.04,.018,.018,1);
   const pos=gl.getAttribLocation(program,'a_position'),uv=gl.getAttribLocation(program,'a_uv'),normal=gl.getAttribLocation(program,'a_normal');
   for(const loc of [pos,uv,normal])gl.enableVertexAttribArray(loc);
   const u={};for(const name of ['u_camera','u_yaw','u_pitch','u_aspect','u_texture','u_base','u_tint','u_time'])u[name]=gl.getUniformLocation(program,name);
   gl.uniform1i(u.u_texture,0);canvas.addEventListener('webglcontextlost',lost,{once:true});
   const draw=(now)=>{
    if(cancelled)return;
    if(first===null)first=now;const t=(now-first)/1000,p=clamp((now-first)/duration,0,1);
    const dpr=Math.min(devicePixelRatio||1,1.5);const width=Math.max(1,Math.floor(canvas.clientWidth*dpr)),height=Math.max(1,Math.floor(canvas.clientHeight*dpr));
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    gl.viewport(0,0,width,height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    // One continuous moving camera; gentle head sway and vertical walking bob.
    const stride=t*2*Math.PI*1.5;
   const slowingAt = 0.78;
const tail = 1 - slowingAt;
const elapsedTail = Math.max(0, p - slowingAt);

const distance =
  (p - elapsedTail * elapsedTail / (2 * tail))
  / (1 - tail / 2);

const settle =
  1 - Math.min(1, Math.max(0, (p - 0.74) / 0.26));

const camZ = 0.45 + distance * 10.2;
const camX = Math.sin(stride * 0.5) * 0.055 * settle;
const camY = 1.70 + Math.sin(stride) * 0.038 * settle;
    const yaw=Math.sin(stride*.5)*.012+Math.sin(p*Math.PI*2)*.015,pitch=Math.sin(stride)*.005-.012;
    gl.uniform3f(u.u_camera,camX,camY,camZ);gl.uniform1f(u.u_yaw,yaw);gl.uniform1f(u.u_pitch,pitch);gl.uniform1f(u.u_aspect,width/height);gl.uniform1f(u.u_time,t);
    for(const b of Object.values(batches)){
     gl.bindBuffer(gl.ARRAY_BUFFER,b.buffer);
     gl.vertexAttribPointer(pos,3,gl.FLOAT,false,32,0);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,32,12);gl.vertexAttribPointer(normal,3,gl.FLOAT,false,32,20);
     gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,b.tex);gl.uniform1f(u.u_base,b.base);gl.uniform3fv(u.u_tint,b.tint);
     gl.drawArrays(gl.TRIANGLES,0,b.data.length/8);
    }
    onProgress(p);
    if(p>=1){
  if(!done){
    done=true;
    onDone();
  }
  return;
}
    frame=requestAnimationFrame(draw)
   };
   frame=requestAnimationFrame(draw);return stop
  }catch(e){stop();console.warn('Skipping library walk:',e);return null}
 }
 window.LibraryWalk={start};
})();
