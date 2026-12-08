
(()=>{
'use strict';
const $l=id=>document.getElementById(id), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t, smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const rx=(v,a)=>[v[0],v[1]*Math.cos(a)-v[2]*Math.sin(a),v[1]*Math.sin(a)+v[2]*Math.cos(a)];const rz=(v,a)=>[v[0]*Math.cos(a)-v[1]*Math.sin(a),v[0]*Math.sin(a)+v[1]*Math.cos(a),v[2]];const ry=(v,a)=>[v[0]*Math.cos(a)+v[2]*Math.sin(a),v[1],-v[0]*Math.sin(a)+v[2]*Math.cos(a)];
// Real Octane mesh: Jako, CC BY 4.0; geometry only, custom blueprint rendering.
// Source: https://sketchfab.com/3d-models/octane-rocket-league-car-9910f0a5d158425bbc7deb60c7a81f69
const octaneSource=new URL('assets/octane.glb',document.baseURI).href;
let importedOctane=null,octaneGL=null,modelFailed=false;
let motionScaleCache=null;
const octaneStatus=$l('lab-model-status');
function parseOctane(buffer){
 const d=new DataView(buffer);if(d.byteLength<20||d.getUint32(0,true)!==0x46546c67||d.getUint32(4,true)!==2||d.getUint32(8,true)!==d.byteLength)throw Error('Not a valid GLB 2.0 file.');
 let j,bin;for(let p=12;p+8<=buffer.byteLength;){const n=d.getUint32(p,true),type=d.getUint32(p+4,true);if(p+8+n>buffer.byteLength)throw Error('Invalid GLB chunk.');if(type===0x4e4f534a)j=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,p+8,n)));if(type===0x004e4942)bin=p+8;p+=8+n}
 if(!j||bin===undefined)throw Error('Missing GLB geometry.');
 const identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
 const mul=(a,b)=>Array.from({length:16},(_,i)=>{const row=i%4,col=i>>2;let v=0;for(let k=0;k<4;k++)v+=a[k*4+row]*b[col*4+k];return v});
 const matrix=n=>{if(n.matrix)return n.matrix;const [x,y,z,w]=n.rotation||[0,0,0,1], [sx,sy,sz]=n.scale||[1,1,1],[tx,ty,tz]=n.translation||[0,0,0];return [(1-2*y*y-2*z*z)*sx,(2*x*y+2*z*w)*sx,(2*x*z-2*y*w)*sx,0,(2*x*y-2*z*w)*sy,(1-2*x*x-2*z*z)*sy,(2*y*z+2*x*w)*sy,0,(2*x*z+2*y*w)*sz,(2*y*z-2*x*w)*sz,(1-2*x*x-2*y*y)*sz,0,tx,ty,tz,1]};
 const v3=(m,v)=>[m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12],m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14]];
 const read=i=>{const a=j.accessors[i],b=j.bufferViews[a.bufferView];if(!b||a.sparse)throw Error('Unsupported GLB accessor.');const sizes={5121:1,5123:2,5125:4,5126:4},n={SCALAR:1,VEC3:3}[a.type],size=sizes[a.componentType];if(!n||!size)throw Error('Unsupported geometry format.');const off=bin+(b.byteOffset||0)+(a.byteOffset||0),stride=b.byteStride||size*n;const get=p=>a.componentType===5126?d.getFloat32(p,true):a.componentType===5125?d.getUint32(p,true):a.componentType===5123?d.getUint16(p,true):d.getUint8(p);return Array.from({length:a.count},(_,k)=>n===1?get(off+k*stride):Array.from({length:n},(_,c)=>get(off+k*stride+c*size)))};
 const groups=[],all=[];function visit(i,parent){const n=j.nodes[i],m=mul(parent,matrix(n));if(n.mesh!==undefined)for(const p of j.meshes[n.mesh].primitives){if(p.mode!==undefined&&p.mode!==4)continue;const vertices=read(p.attributes.POSITION).map(v=>v3(m,v)),indices=p.indices===undefined?vertices.map((_,i)=>i):read(p.indices);const name=(j.materials?.[p.material]?.name||'').toLowerCase();const kind=name.includes('window')?'glass':name.includes('tread')?'tire':name.includes('rim')?'rim':name.includes('paint')?'body':name.includes('chassis')?'metal':'trim';groups.push({vertices,indices,kind});for(const v of vertices)all.push(v)}for(const c of n.children||[])visit(c,m)}
 for(const n of j.scenes[j.scene||0].nodes)visit(n,identity);if(!all.length)throw Error('No car mesh found.');const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const v of all)for(let k=0;k<3;k++){min[k]=Math.min(min[k],v[k]);max[k]=Math.max(max[k],v[k])}const factor=4.75/(max[0]-min[0]);if(!Number.isFinite(factor)||factor<=0)throw Error('Invalid model dimensions.');
 const center=[(min[0]+max[0])/2,min[1],(min[2]+max[2])/2];for(const v of all)for(let k=0;k<3;k++)v[k]=(v[k]-center[k])*factor;
 const bounds={min:min.map((v,k)=>(v-center[k])*factor),max:max.map((v,k)=>(v-center[k])*factor)};
 return {groups,all,bounds,triangles:groups.reduce((n,g)=>n+g.indices.length/3,0)};
}
function makeOctaneGL(model){
 const surface=document.createElement('canvas'),gl=surface.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true});if(!gl)throw Error('WebGL is not available.');
 function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,`attribute vec3 p;attribute vec3 n;uniform mat4 m;uniform mat3 rot;varying vec3 normal;void main(){gl_Position=m*vec4(p,1.);normal=rot*n;}`));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 normal;uniform vec3 color;uniform float edge;void main(){float lighting=.57+.43*abs(dot(normalize(normal),normalize(vec3(-.4,.75,.7))));gl_FragColor=vec4(color*(edge>0.5?1.:lighting),1.);}`));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
 const loc={p:gl.getAttribLocation(prog,'p'),n:gl.getAttribLocation(prog,'n'),m:gl.getUniformLocation(prog,'m'),rot:gl.getUniformLocation(prog,'rot'),color:gl.getUniformLocation(prog,'color'),edge:gl.getUniformLocation(prog,'edge')};
 const color={body:[[.08,.32,.65],[.54,.84,1]],glass:[[.025,.07,.13],[.48,.70,.89]],tire:[[.035,.07,.12],[.36,.54,.73]],rim:[[.31,.43,.58],[.72,.88,1]],metal:[[.16,.24,.35],[.56,.74,.91]],trim:[[.12,.23,.38],[.52,.75,.94]]};
 const buffers=[];const norm=(a,b,c)=>{const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;return n.map(v=>v/l)};
 const buf=a=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);return b};
 for(const group of model.groups){const {vertices:v,indices:idx,kind}=group,tri=[],lines=[],edges=new Map();const key=v=>v.map(x=>Math.round(x*10000)).join(',');for(let i=0;i<idx.length;i+=3){const p=[v[idx[i]],v[idx[i+1]],v[idx[i+2]]];if(p.some(x=>!x))throw Error('Invalid face index');const n=norm(...p);for(const q of p)tri.push(...q,...n);for(let k=0;k<3;k++){let a=p[k],b=p[(k+1)%3],ka=key(a),kb=key(b),id=ka<kb?ka+'|'+kb:kb+'|'+ka,old=edges.get(id);if(old){old.count++;if(n.reduce((sum,x,i)=>sum+x*old.n[i],0)<.88)old.crease=true}else edges.set(id,{a,b,n,count:1,crease:false})}}for(const e of edges.values())if(e.count===1||e.crease){lines.push(...e.a,0,1,0,...e.b,0,1,0)}buffers.push({kind,tri:buf(tri),count:tri.length/6,lines:buf(lines),lineCount:lines.length/6})}
 function render(w,h,project,rotation,wire){if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.useProgram(prog);const o=project([0,0,0]),axes=[[1,0,0],[0,1,0],[0,0,1]].map(v=>project(v).map((x,i)=>x-o[i]));const cols=axes.flatMap(v=>[2*v[0]/w,-2*v[1]/h,-v[2]/10,0]);gl.uniformMatrix4fv(loc.m,false,new Float32Array([...cols,2*o[0]/w-1,1-2*o[1]/h,-o[2]/10,1]));gl.uniformMatrix3fv(loc.rot,false,new Float32Array(rotation));gl.enableVertexAttribArray(loc.p);gl.enableVertexAttribArray(loc.n);const draw=(b,count,mode,c,edge)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.vertexAttribPointer(loc.p,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(loc.n,3,gl.FLOAT,false,24,12);gl.uniform3fv(loc.color,c);gl.uniform1f(loc.edge,edge);gl.drawArrays(mode,0,count)};gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,1);for(const b of buffers){const c=color[b.kind][0];draw(b.tri,b.count,gl.TRIANGLES,wire?c.map((v,i)=>v*.65+[.035,.10,.17][i]):c,0)}gl.disable(gl.POLYGON_OFFSET_FILL);for(const b of buffers){const c=color[b.kind][1];draw(b.lines,b.lineCount,gl.LINES,wire?c:c.map(v=>v*.60),1)}return surface}
 return {render,dispose:()=>{for(const b of buffers){gl.deleteBuffer(b.tri);gl.deleteBuffer(b.lines)}gl.deleteProgram(prog);gl.getExtension('WEBGL_lose_context')?.loseContext()}};
}
// Canvas fallback still renders the imported geometry, never a substitute model.
function makeOctaneCanvas(model){
 const surface=document.createElement('canvas'),ctx=surface.getContext('2d');
 const colors={body:['#185fa6','#83cfff'],glass:['#081b30','#689cc4'],trim:['#1a2e45','#7399b5'],tire:['#0a1422','#416585'],rim:['#6388ae','#c9e6ff'],metal:['#344e68','#a6c8e8']};
 const data=model.groups.map(g=>{const points=[],ids=new Map(),remap=[];for(const v of g.vertices){const key=v.map(x=>Math.round(x*45)).join(',');if(!ids.has(key)){ids.set(key,points.length);points.push(v)}remap.push(ids.get(key))}const faces=[],edges=new Map(),seen=new Set();for(let i=0;i<g.indices.length;i+=3){const q=g.indices.slice(i,i+3).map(k=>remap[k]);if(new Set(q).size<3)continue;const key=[...q].sort((a,b)=>a-b).join(',');if(seen.has(key))continue;seen.add(key);const [a,b,c]=q.map(k=>points[k]),u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;for(let k=0;k<3;k++)n[k]/=l;const f={q,n,edge:[false,false,false]};faces.push(f);for(let k=0;k<3;k++){const a=q[k],b=q[(k+1)%3],id=Math.min(a,b)+','+Math.max(a,b),old=edges.get(id);if(old){old.count++;if(n.reduce((sum,x,j)=>sum+x*old.f.n[j],0)<.88){f.edge[k]=true;old.f.edge[old.k]=true}}else edges.set(id,{f,k,count:1})}}for(const e of edges.values())if(e.count===1)e.f.edge[e.k]=true;return {points,faces,kind:g.kind}});
 function render(w,h,project,rotation,wire){if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}ctx.clearRect(0,0,w,h);const out=[];for(const g of data){const pp=g.points.map(project);for(const f of g.faces){const p=f.q.map(k=>pp[k]),z=(p[0][2]+p[1][2]+p[2][2])/3;out.push({p,z,kind:g.kind,edge:f.edge,n:f.n})}}out.sort((a,b)=>a.z-b.z);for(const f of out){const p=f.p,[fill,edge]=colors[f.kind];const normal=[0,1,2].map(k=>rotation[k]*f.n[0]+rotation[k+3]*f.n[1]+rotation[k+6]*f.n[2]);const shade=.6+.4*Math.abs(normal[0]*-.36+normal[1]*.67+normal[2]*.63);const rgb=[1,3,5].map(k=>Math.round(parseInt(fill.slice(k,k+2),16)*shade));ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);ctx.lineTo(p[1][0],p[1][1]);ctx.lineTo(p[2][0],p[2][1]);ctx.closePath();ctx.fillStyle=`rgb(${rgb.join(',')})`;ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.6;ctx.fill();ctx.stroke();ctx.beginPath();for(let k=0;k<3;k++)if(f.edge[k]){ctx.moveTo(p[k][0],p[k][1]);ctx.lineTo(p[(k+1)%3][0],p[(k+1)%3][1])}ctx.strokeStyle=edge;ctx.globalAlpha=wire?.9:.45;ctx.lineWidth=wire?.8:.55;ctx.stroke();ctx.globalAlpha=1}return surface}
 return {render,dispose:()=>{}};
}
async function installOctane(buffer){const model=parseOctane(buffer);let renderer;try{renderer=makeOctaneGL(model)}catch(e){renderer=makeOctaneCanvas(model)}octaneGL?.dispose();importedOctane=model;motionScaleCache=null;octaneGL=renderer;modelFailed=false;octaneStatus.textContent='Octane · Jako / CC BY 4.0';$l('lab-model-retry').hidden=true;drawCar($l('lab-hero-car'),{pitch:.02,roll:.02,wire:true,yaw:-.83});render(pos)}
async function loadOctane(url){modelFailed=false;octaneStatus.textContent=labText('loading');try{const response=await fetch(url,{credentials:'omit',signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error('HTTP '+response.status);await installOctane(await response.arrayBuffer());return true}catch(e){if(!importedOctane){modelFailed=true;octaneStatus.textContent=labText('unavailable');$l('lab-model-retry').hidden=false;drawCar($l('lab-hero-car'),{pitch:.02,roll:.02,wire:true,yaw:-.83});render(pos)}return false}}

$l('lab-model-retry').addEventListener('click',()=>loadOctane(octaneSource));

function motionPose(pos,dir){
 // Schematic speedflip: the local X axis is the car's longitudinal axis.
 // Cancel forward pitch early; keep the full longitudinal roll and only a slight diagonal heading.
 const pitch=pos<.26?lerp(0,-.10,smooth(pos/.26)):pos<.43?lerp(-.10,-.32,smooth((pos-.26)/.17)):pos<.58?lerp(-.32,-.12,smooth((pos-.43)/.15)):pos<.78?lerp(-.12,-.07,smooth((pos-.58)/.20)):lerp(-.07,0,smooth((pos-.78)/.14));
 const heading=dir*.10*smooth((pos-.26)/.17)*(1-smooth((pos-.70)/.22));
 const roll=dir*2*Math.PI*smooth((pos-.29)/.63),lift=.42*Math.sin(clamp(pos/.94,0,1)*Math.PI);
 return {pitch,roll,yaw:-.73+heading,lift};
}
// Fit once across the complete sequence in both directions. The scale never depends on the current frame.
function fitMotionScale(w,h){
 const base=Math.min(w*.119,h*.19);
 if(!importedOctane)return base;
 if(motionScaleCache?.model===importedOctane&&motionScaleCache.w===w&&motionScaleCache.h===h)return motionScaleCache.scale;
 const cy=h*.68,margin=22,cameraTilt=.30,{min,max}=importedOctane.bounds,verts=importedOctane.all;
 let scale=base;
 for(const dir of [-1,1])for(let i=0;i<=240;i++){
  const {pitch,roll,yaw,lift}=motionPose(i/240,dir);
  const sp=Math.sin(pitch),cp=Math.cos(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
  let bottom=Infinity;
  for(const v of verts)bottom=Math.min(bottom,sp*v[0]+cp*(cr*(v[1]-.65)-sr*v[2]));
  const vertical=-.66-bottom+lift;
  for(const x of [min[0],max[0]])for(const y of [min[1],max[1]])for(const z of [min[2],max[2]]){
   const q=rz(rx([x,y-.65,z],roll),pitch);q[1]+=vertical;
   const p=rx(ry(q,yaw),cameraTilt);
   if(Math.abs(p[0])>1e-6)scale=Math.min(scale,(w*.5-margin)/Math.abs(p[0]));
   if(p[1]>1e-6)scale=Math.min(scale,(cy-margin)/p[1]);else if(p[1]<-1e-6)scale=Math.min(scale,(h-cy-margin)/-p[1]);
  }
 }
 motionScaleCache={model:importedOctane,w,h,scale};return scale;
}
function drawCar(canvas,{pitch=0,roll=0,wire=false,yaw=-.73,lift=0,progress=0,mirror=-1}={}){
 const ctx=canvas.getContext('2d');if(!ctx)return;const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);const scale=wire? Math.min(w*.157,h*.204):fitMotionScale(w,h),cy=h*(wire?.58:.68); const cameraTilt=wire?.77:.30; const turn=v=>rz(rx([v[0],v[1]-.65,v[2]],roll),pitch); const bottom=wire?0:importedOctane?importedOctane.all.reduce((min,v)=>Math.min(min,turn(v)[1]),Infinity):0; const vertical=wire?0:-.66-bottom+lift;
 const viewPoint=v=>{let q=turn(v);q[1]+=vertical;return rx(ry(q,yaw),cameraTilt)};

 const transform=v=>{const q=viewPoint(v);return [w*.5+q[0]*scale,cy-q[1]*scale,q[2]]};
 function line(points,color,thick=1,dash=[]){ctx.beginPath();points.forEach((v,i)=>{const a=transform(v);i?ctx.lineTo(a[0],a[1]):ctx.moveTo(a[0],a[1])});ctx.strokeStyle=color;ctx.lineWidth=thick;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])}
 if(!wire){ctx.strokeStyle='#28465e';ctx.lineWidth=1;for(let x=0;x<w;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}for(let y=0;y<h;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()};ctx.fillStyle='#06101b77';ctx.beginPath();ctx.ellipse(w*.5,h*.87,w*.25,h*.045,0,0,Math.PI*2);ctx.fill()}
 if(!octaneGL){ctx.fillStyle='#a1bed7';ctx.font='16px sans-serif';ctx.textAlign='center';ctx.fillText(labText(modelFailed?'unavailable':'loading'),w/2,h/2);ctx.textAlign='start';return}
 const rotate=v=>rx(ry(rz(rx(v,roll),pitch),yaw),cameraTilt);const rotation=[[1,0,0],[0,1,0],[0,0,1]].flatMap(rotate);ctx.drawImage(octaneGL.render(w,h,transform,rotation,wire),0,0);
  if(wire){ctx.save();ctx.strokeStyle='#7db5e372';ctx.lineWidth=1;ctx.setLineDash([4,5]);ctx.strokeRect(w*.08,h*.08,w*.84,h*.84);ctx.beginPath();ctx.moveTo(w*.50,h*.09);ctx.lineTo(w*.50,h*.91);ctx.moveTo(w*.09,h*.56);ctx.lineTo(w*.91,h*.56);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#a8d9f9';ctx.font='11px monospace';ctx.fillText(labText('axonometric'),w*.09,h*.075);ctx.fillText('JAKO / CC BY 4.0',w*.09,h*.95);ctx.restore()}
 if(!wire&&progress<.94){const phase=progress<.26?0:progress<.48?1:progress<.78?2:3;const arcColor=phase===2?'#57e4a8':'#d7f0ff';ctx.save();ctx.shadowBlur=9;ctx.shadowColor=arcColor;for(const x of [-2.4,2.35]){const pts=Array.from({length:52},(_,i)=>{let a=(i/51*1.65+.08)*Math.PI*mirror;return [x,.65+1.4*Math.cos(a),1.4*Math.sin(a)]});line(pts,arcColor,2.4);let e=pts.at(-1),p=pts.at(-3),a=transform(e),b=transform(p),angle=Math.atan2(a[1]-b[1],a[0]-b[0]);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(a[0]-13*Math.cos(angle-.46),a[1]-13*Math.sin(angle-.46));ctx.moveTo(a[0],a[1]);ctx.lineTo(a[0]-13*Math.cos(angle+.46),a[1]-13*Math.sin(angle+.46));ctx.strokeStyle=arcColor;ctx.lineWidth=2.4;ctx.stroke()}ctx.restore();ctx.font='11px monospace';ctx.fillStyle='#a1bed7';ctx.fillText(labText('rollPitch'),18,24);ctx.fillText(labText('slowMotion'),18,h-15)}else if(!wire){ctx.fillStyle='#57e4a8';ctx.font='bold 15px monospace';ctx.fillText(labText('landed'),18,25);ctx.fillStyle='#a1bed7';ctx.font='11px monospace';ctx.fillText(labText('recovery'),18,h-15)}
}
let pos=0,dir=-1,playing=false,scrollSync=true,playStart=0,frame=0,lastPhase=-1,scrollFrame=0;
const slider=$l('lab-progress'), flow=$l('lab-flow'), lessons=[...document.querySelectorAll('.lab-lesson')];
const labText=key=>{const code=$l('language').value;return LAB_STRINGS[code]?.[key]??LAB_STRINGS.en[key]??key};
function lang(){for(const el of document.querySelectorAll('[data-lab]'))el.textContent=labText(el.dataset.lab);for(const el of document.querySelectorAll('[data-lab-aria]'))el.setAttribute('aria-label',labText(el.dataset.labAria));const iframe=$l('lab-video').querySelector('iframe');if(iframe)iframe.title=labText('videoAria');if(!importedOctane)octaneStatus.textContent=labText(modelFailed?'unavailable':'loading');$l('lab-play').textContent=labText(playing?'pause':'play');$l('lab-mirror').textContent=labText(dir===-1?'mirrorLeft':'mirrorRight');$l('lab-scroll').textContent=labText(scrollSync?'scrollOn':'scrollOff');$l('lab-current').textContent=labText(['s1Title','s2Title','s3Title','s4Title'][Math.max(0,lastPhase)]);drawCar($l('lab-hero-car'),{pitch:.02,roll:.02,wire:true,yaw:-.83});render(pos);}
function render(p){pos=clamp(p,0,1);slider.value=Math.round(pos*1000);let phase=pos<.26?0:pos<.48?1:pos<.78?2:3;const dodgeX=65*Math.sin(Math.PI/6),dodgeY=-65*Math.cos(Math.PI/6);let dx=0,dy=0;if(pos>=.22&&pos<.36){let a=smooth((pos-.22)/.14);dx=dir*dodgeX*a;dy=dodgeY*a}else if(pos>=.36&&pos<.46){dx=dir*dodgeX;dy=dodgeY}else if(pos>=.46&&pos<.58){let a=smooth((pos-.46)/.12);dx=lerp(dir*dodgeX,0,a);dy=lerp(dodgeY,65,a)}else if(pos>=.58&&pos<.84){dy=65}else if(pos>=.84){dy=65*(1-smooth((pos-.84)/.16))}
 drawCar($l('lab-motion'),{...motionPose(pos,dir),progress:pos,mirror:dir});
 $l('lab-knob').setAttribute('transform',`translate(${dx*.34} ${dy*.34})`);$l('lab-dodge-guide').setAttribute('d',`M230 200L${230+dir*dodgeX} ${200+dodgeY}`);let arrow=$l('lab-stick-arrow'),cancel=phase>=2;arrow.setAttribute('d',`M230 200L${230+dx} ${200+dy}`);arrow.setAttribute('stroke',cancel?'#57e4a8':'#54d7f0');arrow.setAttribute('marker-end',cancel?'url(#lab-arrow-green)':'url(#lab-arrow)');arrow.setAttribute('opacity',Math.hypot(dx,dy)>3?'1':'0');$l('lab-jump-halo').setAttribute('opacity',(pos>.08&&pos<.17)||(pos>.34&&pos<.42)?'1':'0');$l('lab-stick-chip').textContent=Math.hypot(dx,dy)<3?labText('neutral'):`${Math.round(Math.atan2(dx,-dy)*180/Math.PI)}°`;$l('lab-phase-chip').textContent=String(phase+1).padStart(2,'0');
 if(phase!==lastPhase){lastPhase=phase;lessons.forEach((l,i)=>l.classList.toggle('active',i===phase));$l('lab-current').textContent=labText(['s1Title','s2Title','s3Title','s4Title'][phase])}
}
function setScroll(enabled){scrollSync=enabled;$l('lab-scroll').setAttribute('aria-pressed',String(enabled));$l('lab-scroll').textContent=labText(enabled?'scrollOn':'scrollOff')}
function stop(){playing=false;cancelAnimationFrame(frame);$l('lab-play').textContent=labText('play')}
function playTick(now){if(!playing)return;render((now-playStart)/4800);if(pos>=1){stop();return}frame=requestAnimationFrame(playTick)}
$l('lab-play').addEventListener('click',()=>{if(playing){stop();return}setScroll(false);playing=true;playStart=performance.now()-(pos>=.99?0:pos)*4800;$l('lab-play').textContent=labText('pause');frame=requestAnimationFrame(playTick)});
$l('lab-mirror').addEventListener('click',()=>{dir=-dir;$l('lab-mirror').textContent=labText(dir===-1?'mirrorLeft':'mirrorRight');render(pos)});
$l('lab-scroll').addEventListener('click',()=>{stop();setScroll(!scrollSync);syncScroll()});slider.addEventListener('input',()=>{stop();setScroll(false);render(Number(slider.value)/1000)});
for(const btn of document.querySelectorAll('[data-lab-seek]'))btn.addEventListener('click',()=>{stop();setScroll(false);render(Number(btn.dataset.labSeek));if(innerWidth<=850||innerHeight<=650)$l('lab-flow').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})});
 function syncScroll(){if(!scrollSync||playing||innerWidth<=850||innerHeight<=650)return;const r=flow.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const visual=flow.querySelector('.lab-visuals'),vh=visual.getBoundingClientRect().height,line=innerHeight*.47;const centers=lessons.map(l=>{const b=l.getBoundingClientRect();return b.top+b.height*.5});const start=centers[0]-Math.min(180,innerHeight*.22),end=Math.min(centers[3]-Math.min(50,innerHeight*.05),r.bottom-vh+line-110);const knots=[start,centers[0],centers[1],centers[2],end];if(end<=centers[2]+25){const distance=Math.max(1,end-start);for(let i=1;i<4;i++)knots[i]=start+distance*[0,.17,.43,.70][i]}const values=[0,.15,.39,.65,1];let p=0;if(line>=end)p=1;else if(line>start){let n=0;while(n<3&&line>knots[n+1])n++;p=lerp(values[n],values[n+1],clamp((line-knots[n])/Math.max(1,knots[n+1]-knots[n]),0,1))}if(Math.abs(p-pos)>.001)render(p)}
window.addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;syncScroll()})},{passive:true});window.addEventListener('resize',syncScroll);
$l('language').addEventListener('change',lang);if(matchMedia('(prefers-reduced-motion: reduce)').matches)setScroll(false);drawCar($l('lab-hero-car'),{pitch:.02,roll:.02,wire:true,yaw:-.83});render(0);lang();
loadOctane(octaneSource);
})();

