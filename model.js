// Coordinates in metres. Exterior +X east, +Z south. Interior shots use local axes.
const T=THREE,V=(...a)=>new T.Vector3(...a),C=c=>new T.Color(c),pi=Math.PI,{sin,cos,pow}=Math
const clamp=t=>Math.max(0,Math.min(t,1)),smooth=t=>clamp(t)**2*(3-2*clamp(t)),mix=(a,b,t)=>a+(b-a)*t
let seed=928,rand=()=>((seed=seed*16807%2147483647)/2147483647)
const world=document.querySelector('#world'),marks=document.querySelector('#marks')
const targets=[],samples3=[],regions3=[],effects=[],pick=(o,action)=>{o.userData.act=action;targets.push(o);return o}
let gl,scene,camera,sun,sky,env,hemi,groups={},draws={},root,updates,active,labels=[],dx=0,dy=0,ratio=1
const put=(g,o,x=0,y=0,z=0)=>{g.add(o);o.position.set(x,y,z);return o}
const group=(g,...a)=>put(g,new T.Group(),...a)
function mat(c,p={}){return c?.isMaterial?c:new T.MeshStandardMaterial({color:c,roughness:.55,...p})}
const flat=(c,p={})=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide,...p})
const mesh=(g,geo,c,...a)=>put(g,new T.Mesh(geo,mat(c)),...a)
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,18,12)
function box(g,c,x,y,z,w,h,d){let m=mesh(g,cube,c,x,y,z);m.scale.set(w,h,d);return m}
function orb(g,c,x,y,z,w,h=w,d=w){let m=mesh(g,ball,c,x,y,z);m.scale.set(w,h,d);return m}
function beam(g,c,a,b,w,h=w){let A=V(...a),B=V(...b),o=box(g,c,...A.clone().lerp(B,.5).toArray(),w,h,A.distanceTo(B));o.quaternion.setFromUnitVectors(V(0,0,1),B.sub(A).normalize());return o}
function batch(g,geo,items,c=mat(0xffffff)){
 let o=put(g,new T.InstancedMesh(geo,c,items.length)),s=new T.Object3D()
 items.forEach(([x,y,z,w,h,d,col,r=0],i)=>{s.position.set(x,y,z);s.rotation.y=r;s.scale.set(w,h,d);s.updateMatrix();o.setMatrixAt(i,s.matrix);o.setColorAt(i,C(col))});return o
}
function texture(w,h,paint){let e=document.createElement('canvas');e.width=w;e.height=h;paint(e.getContext('2d'),w,h);let t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
const photo=i=>{let t=new T.TextureLoader().load(maps[i],()=>dirty=true);t.colorSpace=T.SRGBColorSpace;return t}
function init(){
 gl=new T.WebGLRenderer({canvas:world,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false;scene=new T.Scene();camera=new T.PerspectiveCamera(52,1,.08,3500)
 hemi=put(scene,new T.HemisphereLight(0xe1efff,0xffe3ce,2));sun=put(scene,new T.DirectionalLight(0xfff0d6,2.3),-95,140,80)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-210,right:210,top:210,bottom:-210,near:.5,far:500})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00018;sun.shadow.normalBias=.12
 env=texture(1024,512,(ctx,w,h)=>{let a=ctx.createLinearGradient(0,0,0,h);['#24568b','#719ed0','#dbeeff','#fff7eb','#7c8c98','#283642','#cdcdca','#7e8c99'].forEach((v,i)=>a.addColorStop([0,.27,.44,.493,.5,.53,.62,1][i],v));ctx.fillStyle=a;ctx.fillRect(0,0,w,h);for(let i=0;i<100;i++){ctx.fillStyle='rgba(37,57,79,.33)';ctx.fillRect(rand()*w,268,rand()*35,-rand()*30)}for(let x of [90,490,780]){let b=ctx.createRadialGradient(x,221,0,x,221,85);b.addColorStop(0,'white');b.addColorStop(1,'#ffffff00');ctx.fillStyle=b;ctx.fillRect(x-90,130,180,180)}})
 env.mapping=T.EquirectangularReflectionMapping;scene.environment=env
 sky=mesh(scene,new T.SphereGeometry(2100,48,28),flat(0xffffff,{map:env,fog:false,side:T.BackSide}));sky.scale.x=-1
 scene.fog=new T.FogExp2(0xd9e6ef,.0018)
}
function surface(nx,ny,fn){
 let g=new T.PlaneGeometry(1,1,nx,ny),p=g.attributes.position
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)p.setXYZ(j*(nx+1)+i,...fn(i/nx,j/ny))
 g.computeVertexNormals();return g
}
function tag(s,x,y,z){
 if(s==='板块分离'||s.includes('RFID')||s.includes('上层展厅')||s==='展厅入口'||s.includes('退台')||s.includes('点云')||s.includes('放线')||/^0[1-5]/.test(s))return
 let el=document.createElement('span')
 if(s.includes('12.83')||s.includes('38 m')||s.includes('2,200')||s.includes('↑')||s.includes('95,888')){
 el.className='metric';el.innerHTML=s.includes('12.83')?'12.83<small>万㎡ · 总建筑面积约</small>':s.includes('38 m')?'38 m<small>无柱中庭</small>':s.includes('2,200')?'2,200 t<small>钢桁架 · 约重</small>':s.includes('95,888')?'95,888<small>块不锈钢面板</small>':s.replace('↑  ','').split(' /')[0]+' m<small>整体提升 · 共 33 m</small>'
 }else el.textContent=s
 marks.append(el);labels.push([el,V(x,y,z)])
}
const animate=f=>updates.push(f)
const cyan=0x50ddff,gold=0xffba56
function line(g,pts,color=cyan,w=.1){
 let path=new T.CatmullRomCurve3(pts.map(p=>V(...p))),m=mesh(g,new T.TubeGeometry(path,80,w,6,false),flat(color))
 m.reveal=t=>m.geometry.setDrawRange(0,36*Math.floor(80*clamp(t)));return m
}
function shadow(g,x,y,z,w,d,opacity=.48){
 let map=shadow.map??=texture(128,128,c=>{let a=c.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#091426');a.addColorStop(.55,'#101b2f99');a.addColorStop(1,'#00000000');c.fillStyle=a;c.fillRect(0,0,128,128)})
 let o=mesh(g,new T.PlaneGeometry(w,d),flat(0xffffff,{map,transparent:true,opacity,depthWrite:false}),x,y,z);o.rotation.x=-pi/2;return o
}
function paving(g,size,col){
 let map=texture(256,256,c=>{c.fillStyle=col;c.fillRect(0,0,256,256);c.strokeStyle='#51596677';c.strokeRect(0,0,256,256);for(let i=0;i<4500;i++){c.fillStyle=rand()>.5?'#ffffff16':'#00000010';c.fillRect(rand()*256,rand()*256,2,2)}});map.repeat.set(size/3,size/3)
 return mesh(g,new T.PlaneGeometry(size,size),mat(0xffffff,{map,metalness:.17,roughness:.39}),0,0,0).rotation.x=-pi/2
}
function panels(dark=false){
 return texture(1024,512,c=>{for(let j=0;j<24;j++)for(let i=-1;i<13;i++){
 let x=i*86+(j%2)*43,y=j*21.34,k=135+rand()*44+30*cos(j*.29),a=dark&&rand()<.47*(1+sin(i*.65+j*.14))
 c.fillStyle=a?['#285576','#467f9c','#254762','#739db3'][Math.floor(rand()*4)]:'rgb('+k+','+(k+6)+','+(k+10)+')'
 c.beginPath();c.moveTo(x,y);c.lineTo(x+86,y);c.lineTo(x+86+(j%2?9:-9),y+22);c.lineTo(x+(j%2?9:-9),y+22);c.closePath();c.fill();c.strokeStyle='#1b344688';c.lineWidth=1.3;c.stroke()
 for(let h=1;h<19;h+=2){c.fillStyle=rand()>.5?'#ffffff16':'#001a3011';c.fillRect(x+6,y+h,73,.65)}
 }})
}
// Crossed alpha-cut foliage planes with procedurally clustered canopies.
function grove(g,trees){
 let map=grove.map??=texture(512,512,c=>{
 c.lineCap='round'
 function branch(x,y,angle,l,n){
 let a=x+cos(angle)*l,b=y+sin(angle)*l
 c.strokeStyle='#635b4d';c.lineWidth=.13*l;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
 if(n>0){for(let j=-1;j<2;j++)branch(a,b,angle+j*.54+(rand()-.5)*.52,l*(.58+.24*rand()),n-1)}
 else{
 for(let j=0;j<240;j++){
 let q=rand()*pi*2,r=Math.sqrt(rand())*42,dy=r*sin(q),light=33-dy*.33+(256-a)*.035+rand()*10
 c.fillStyle='hsl('+(79+rand()*21)+',31%,'+light+'%)'
 c.beginPath();c.ellipse(a+cos(q)*r,b+dy,2+rand()*4,1+rand()*2,rand()*pi,0,pi*2);c.fill()
 }}
 }
 branch(256,512,-pi/2,129,5)
 })
 let foliage=[]
 for(let [x,y,z,r] of trees)for(let j=0;j<3;j++)foliage.push([x,r*1.58,z,3.6*r,3.16*r,1,0xd7e1ca,j*pi/3+(x%5)])
 batch(g,new T.PlaneGeometry(1,1),foliage,mat(0xffffff,{map,alphaTest:.5,side:T.DoubleSide,roughness:.9}))
}
function city(g){
 paving(g,420,'#dbd8d0');box(g,0x688660,0,-1.25,0,2600,2,2600)
 let blocks=[],trees=[],trunks=[],roads=[]
 for(let i=0;i<290;i++){
 let x=rand()*1500-750,z=rand()*1430-715;if(Math.hypot(x,z)<345||x< -160&&z<200||Math.abs(x-143)<46||Math.abs(z-124)<44)continue
 let h=12+rand()**2*110;blocks.push([x,h/2,z,18+rand()*28,h,17+rand()*21,rand()>.4?0xbac8d1:0x899eae])
 }
 let win=texture(64,128,c=>{c.fillStyle='#cbd6dd';c.fillRect(0,0,64,128);c.fillStyle='#70859b';for(let j=0;j<24;j++)for(let i=0;i<6;i++)c.fillRect(11*i,5.35*j,9,3)})
 batch(g,cube,blocks,mat(0xffffff,{map:win}))
 for(let i=0;i<35;i++){let a=i*2.4;orb(g,0x69828c,900*cos(a),-60,900*sin(a),290,130+rand()*130,300)}
 for(let z of [-139,124]){
 roads.push([0,.045,z,1600,.07,25,0x535e66])
 for(let j=-70;j<70;j++)for(let k of [-7,0,7])roads.push([j*10,.09,z+k,5,.02,.22,0xe9e5cf])
 for(let j=0;j<70;j++)roads.push([rand()*800-400,.8,z+(rand()-.5)*19,4,1.5,2,[0x37455b,0xffffff,0xae6652][j%3]])
 }
 roads.push([143,.04,0,22,.07,1400,0x535e66])
 
 batch(g,cube,roads)
 for(let i=0;i<4;i++){
 let a=orb(g,0x829e54,-46,.1+i*.54,76,69-i*4,1,17-i*2);a.rotation.y=-.14
 }
 for(let i=0;i<2300;i++){
 let x=rand()*850-510,z=rand()*770-385
 if((x>-122&&x<126&&Math.abs(z)<90)||Math.abs(z-124)<14||Math.abs(z+139)<20||Math.abs(x-143)<13||x<0&&Math.abs(z)<19)continue
 let r=1.4+rand()*3.15;trees.push([x,r*1.45,z,r,r*1.17,r,[0x406343,0x678247,0x819954,0x355d48][i%4],rand()*6]);trunks.push([x,r*.59,z,.37,r*1.2,.37,0x594c41])
 }
 grove(g,trees.filter(a=>Math.abs(a[0])<250&&Math.abs(a[2])<215))
 batch(g,new T.DodecahedronGeometry(1,0),trees.filter(a=>Math.abs(a[0])>=250||Math.abs(a[2])>=215))
 for(let i=0;i<7;i++){let o=orb(g,i===6?0xc9aa71:0x8996a0,-132,i*1.7,-48,35-i*.85,3.1,24-i*.8)}
 shadow(g,17,.13,-7,310,194,.94);shadow(g,-136,.16,-47,114,87)
}
function outline(h,inset=0){
 let t=h/57,b=sin(pi*t),s=(1+b*.10-Math.max(0,t-.79)**2*5.5)*(1-inset),x=t*34
 let p=[[-29-29*t,0],[-42-14*t,-21],[-92+x,-30],[-96+x,-48],[-61+x,-61],[8,-65],[62,-56],[88,-29],[91,7],[77,44],[32,61],[-36+x,64],[-85+x,53],[-94+x,35],[-74+x,23],[-40-15*t,18]]
 return new T.CatmullRomCurve3(p.map(([a,z])=>V(a*s,h,z*s)),true,'catmullrom',.48)
}
function outside(g){
 city(g);campus(g)
 let skin=group(g),glass=mat(0x203e55,{metalness:.67,roughness:.15,side:T.DoubleSide}),white=mat(0xf3f6fa,{side:T.DoubleSide}),facades=[]
 let rings=[[0,.055],[7,.049],[8,.018],[12,.018],[12.2,.05],[15,.046],[15.4,.004],[20,0],[20.45,.041],[23.5,.04],[24,0],[29,0],[29.3,.032],[33,.032],[33.4,0],[39,.002],[39.4,.031],[43,.026],[43.3,0],[48,.001],[53,.016],[56,.053],[57,.122],[57,.999]]
 for(let j=1;j<rings.length;j++){
 let [h,a]=rings[j-1],[k,b]=rings[j],isGlass=[1,5,9,13,17].includes(j),map=panels(j===7||j===15)
 map.repeat.set(29,Math.max(.08,(k-h)/12))
 let material=isGlass?glass:mat(0xf8fcff,{map,metalness:.68,roughness:.28,side:T.DoubleSide})
 let rows=Array.from({length:7},(_,l)=>outline(mix(h,k,l/6),mix(a,b,l/6)))
 let m=mesh(skin,surface(480,6,(u,v)=>{let p=rows[Math.round(v*6)].getPoint(u);p.y+=sin(u*pi*4+.5)*sin(v*pi/2*(k-h)/57+h/57*pi)*1.8;return p.toArray()}),material)
 // Continuous horizontal bands share the same edge profile.
 let p=m.geometry.attributes.position
 for(let l=0;l<p.count;l++){let y=mix(h,k,Math.floor(l/481)/6);p.setY(l,y+sin((l%481)/480*pi*4+.5)*sin(y/57*pi)*1.8)}
 m.geometry.computeVertexNormals()
 if(j===1){
  let idx=Array.from(m.geometry.index.array),open=[]
  for(let l=0;l<idx.length;l+=3){
   let v=idx[l];if(p.getX(v)<0&&Math.abs(p.getZ(v))<6)continue
   open.push(...idx.slice(l,l+3))
  }
  m.geometry.setIndex(open)
 }
 facades.push([pick(m,"skin"),material])
 }
 let front=group(g,-30,0,0)
 for(let i=-11;i<=11;i++)if(Math.abs(i)>2)box(front,0x768791,0,8,1.85*i,.25,16,.13)
 for(let j=1;j<5;j++)box(front,0x9bacbd,0,3.8*j,0,.23,.15,42)
 for(let i=0;i<3;i++){let o=box(g,0xdbdadd,-104,1+i*1.2,29+i*5,60,1.2,5);o.rotation.z=.041}
 let doors=pick(group(front),"entrance")
 for(let side of [-1,1]){
 box(doors,0x354454,0,2.9,side*5,.7,5.8,.42)
 box(doors,flat(0xfff6cd),-1,5.61,side*2.6,.6,.15,5.25)
 box(doors,0xa4b4bd,6,3,side*6,14,6,.7)
 }
 box(doors,0x42566b,5,6.3,0,14,1,13)
 box(doors,flat(0xe9eff9,{map:photo(10)}),19,6,0,.1,16,26)
 for(let j=0;j<7;j++)box(doors,flat(0xfff4d8),j*2,5.74,0,.12,.09,11)
 let glassBars=[]
 for(let level of [13.55,21.98,31.15,41.2]){
 let edge=outline(level,.034)
 for(let j=0;j<210;j++){let a=edge.getPoint(j/210)
 glassBars.push([a.x,a.y+sin(j/210*pi*4+.5)*sin(level/57*pi)*1.8,a.z,.113,3.44,.113,0x9ca9b2])}}
 batch(skin,cube,glassBars)
 let walkers=group(g,-79,0,0);people(walkers,13,61,31)
 for(let n=0;n<5;n++){
 let road=outline(0,-.23-n*.016)
 line(g,road.getPoints(260).map(p=>[p.x,.052,p.z]),0x99a29e,.045)
 }
 let routes=group(g),paths=[line(routes,[[144,.4,101],[144,.4,68],[126,.4,35],[100,.4,14]],gold,.55),line(routes,[[-186,.5,12],[-126,.5,1],[-70,.5,0],[-33,.5,0]],cyan,.58)]
 let rim=outline(43.4,-.005);paths.push(line(routes,rim.getPoints(130).map(p=>[p.x,p.y+1,p.z]),cyan,.23))
 let skylight=group(skin,18,57.08,0)
 box(skylight,glass,0,0,0,16,.3,61)
 for(let i=-10;i<=10;i++)box(skylight,0x95a5ad,0,.2,i*3,16,.14,.21)
 let grid=group(g)
 for(let k of [3,7,11,15,19]){let r=outline(2.45*k,-.005);line(grid,r.getPoints(120).map(p=>p.toArray()),0x2785ab,.16)}
 animate((i,t)=>{
 routes.visible=i===3||i===4||i===25;grid.visible=i===19&&t<.91
 paths.forEach((p,j)=>{p.visible=j===2||j===1&&i===4;p.reveal(t*1.6)});facades.forEach(([m,c])=>m.material=i===19&&t<.81?white:c)
  if(i===19){tag("连续曲面",-56,35,43);tag("U 形开口",-47,10,-5)};if(i===4)tag('公园侧   /   开放 · 连接 · 停留',-105,12,-35)
 if(i===3)tag('城市侧   /   辨识 · 到达 · 地标',38,42,30)
 if(i===25)tag('行走 · 仰望 · 绕行',-60,39,-23)
 let n=i===24?smooth((t-.08)*1.55):0
 hemi.intensity=1.85-n*1.59;sun.intensity=2.1-n*2;sun.color.set(0xfff1da).lerp(C(0xff8750),n)
 sky.material.color.set(0xffffff).lerp(C(0x375183),n);scene.fog.color.set(0xd5e3ee).lerp(C(0x182944),n);glass.emissive.set(0xffcf8b).multiplyScalar(n*.95)
 })
}

function people(g,n,w,d,offset=0){
 const bodies=[],limbs=[],heads=[],walkers=[]
 for(let k=0;k<n;k++){
 let x=(rand()-.5)*w,z=(rand()-.5)*d+offset,s=.82+rand()*.25
 if(Math.abs(x)<2)x+=3.5;if(n===32&&x>0&&x<20&&z>-27&&z<18)x=-x*.81
 const tone=[0xe0a679,0xab7452,0xf8c698][k%3],top=[0x325878,0xb55730,0xe0d7b8,0x264841,0x262735,0xe8edf5,0xbca383][k%7]
 let a=group(g,x,0,z);a.scale.setScalar(s);a.rotation.y=rand()*6
 orb(a,tone,0,1.57,0,.11,.14,.113);orb(a,0x262324,0,1.64,-.025,.12,.107,.12)
 mesh(a,new T.CylinderGeometry(.208,.16,.598,12),top,0,1.12,0).scale.z=.73
 orb(a,top,0,1.38,0,.22,.088,.157)
 if(k%3===0){box(a,0x514239,0,1.14,-.19,.27,.36,.105);box(a,0x967152,0,1.07,-.25,.23,.14,.053)}
 orb(a,tone,0,1.44,0,.075,.1,.083)
 let legs=[]
 for(let l of [-1,1]){
 let leg=group(a,l*.099,.83,0);legs.push(leg)
 orb(leg,0x253242,0,-.385,0,.088,.45,.083);orb(leg,0x202534,0,-.79,.046,.083,.055,.139)
 let arm=orb(a,top,l*.213,1.138,0,.064,.303,.08);arm.rotation.z=l*.11;if(k%4===1)arm.rotation.x=-1.13
 }
 shadow(a,.15,.028,0,1.45,.83,.7)
 if(k%4===0)walkers.push([a,legs,x,z])
 }
 animate((i,t)=>walkers.forEach(([o,legs,x,z],k)=>{let d=Math.min(1,t*1.5);o.rotation.y=pi;o.position.z=z-d*5;legs[0].rotation.x=.42*sin(d*pi*12);legs[1].rotation.x=-legs[0].rotation.x}))
}
function hall(g){
 let shell=group(g),roof=pick(group(g),"roof"),rig=pick(group(g),"rig"),crowd=group(g)
 paving(g,225,'#a6a09a');people(crowd,32,38,68)
 const ribs=texture(512,512,c=>{for(let i=0;i<32;i++){let a=168+rand()*30;c.fillStyle='rgb('+a+','+(a+4)+','+(a+7)+')';c.fillRect(0,i*16,512,16);c.fillStyle='#414852';c.fillRect(0,i*16,512,1.8)}});ribs.repeat.set(1,2.5)
 const silver=mat(0xf4f4ee,{map:ribs,roughness:.34,metalness:.61,side:T.DoubleSide})
 const light=flat(0xfff4da),graphite=mat(0x334454),glass=mat(0xbbd9ed,{roughness:.12,metalness:.8,transparent:true,opacity:.36})
 const mullions=[]
 for(let side of [-1,1]){
 for(let m=0;m<11;m++){
 let z=-49+m*9.7
 box(shell,flat(0xf9e8c6,{transparent:true,opacity:.085,depthWrite:false}),side*10,.016,z,27,.01,4).rotation.y=-.37
 }
 box(shell,0xb4ab98,side*27,3,0,4,6,110)
 mesh(shell,surface(96,32,(u,v)=>[side*(25-3.5*sin(v*pi/2)**8+1.6*sin(u*10+v*2)),5+v*34,(u-.5)*110]),silver)
 box(shell,light,side*23,5,0,2,.28,110)
 for(let z=-48;z<54;z+=12){pick(box(shell,graphite,side*24.7,2,z,1,4,6),'door');box(shell,light,side*24,4.1,z,.3,.12,6)}
 for(let j=0;j<2;j++){
 let z=side*(14-j*46),x=side*19,y=j?23:side>0?23:18
 box(shell,silver,x,y,z,16,18,22)
 box(shell,graphite,x,y-9,z,16.1,.28,22.1)
 for(let v of [-6,0,6])box(shell,light,side*10.8,y+v,z,.16,.074,21.7)
 for(let n=0;n<3;n++)box(shell,0x718595,x,y+6*n-6,z,16.3,.17,22.1)
 box(shell,glass,side*10.9,y,z,.16,17.8,21.9)
 for(let k=-5;k<=5;k++)mullions.push([side*10.75,y,z+k*2,.15,18,.11,0x374552])
 for(let k=-3;k<=3;k++)box(shell,light,x,y-9.17,z+k*2.8,13,.1,.11)
 shadow(shell,x,.026,z,42,51,.49)
 }
 for(let l of [0,1]){
 let x=side*(19+2*l)
 pick(beam(shell,0x526270,[x,0,-13],[x,9,6],1.9,.59),"stairs")
 for(let b of [-1,1])beam(shell,light,[x+b*.9,.92,-13],[x+b*.9,9.92,6],.1)
 for(let j=0;j<38;j++)mullions.push([x,.452+j*9/38,-13.22+j*.5,1.7,.02,.055,0xe6c887])
 for(let b of [-1,1])beam(shell,glass,[x+b*.9,.58,-13],[x+b*.9,9.58,6],.055,.78)
 for(let j=0;j<38;j++)mullions.push([x,.32+j*9/38,-13+j*.5,1.7,.244,.5,0x748393])
 }
 }
 for(let side of [-1,1]){
 let z=side*54
 for(let l of [-1,1])box(shell,glass,l*15,19,z,24,38,.15)
 box(shell,glass,0,21,z,6,34,.15)
 for(let j=-8;j<=8;j++)if(j)mullions.push([j*3,19,z-.17*side,.16,38,.28,0x4c6376])
 for(let j=1;j<=10;j++)mullions.push([0,3.65*j,z-side*.19,51,.14,.29,0x495b6a])
 let tex=photo(2);tex.repeat.set(.62,.38);tex.offset.set(.24,.608)
 box(shell,flat(0xe2efff,{map:tex}),0,42,z*1.84,285,92,.21)
 let treeList=[]
 for(let n=0;n<132;n++){
 let x=rand()*150-75
 if(Math.abs(x)<9)continue
 let r=1+rand()*3
 treeList.push([x,r*.9,side*(67+rand()*21),r,r*1.2,r,[0x829c55,0x445e38,0x6c8e58][n%3]])
 }
 grove(shell,treeList)
 box(shell,0x8ca866,0,.03,side*82,172,.05,30)
 box(shell,0xeae5da,0,.1,side*82,14,.05,34)
 }
 batch(shell,cube,mullions)
 for(let side of [-1,1]){
 for(let z of [-34,23]){
 let bench=box(shell,0xbba281,side*9,.39,z,5,.27,1.1)
 box(shell,graphite,side*9,.15,z,4,.29,.77);shadow(shell,side*9,.028,z,8,3)
 }
 
 }

 box(roof,flat(0xfff9ef),0,42,0,55,.2,110)
 for(let side of [-1,1]){
 box(roof,silver,side*17,38.8,0,17,1.5,110)
 for(let j=-5;j<=5;j++)box(roof,light,side*19,38,j*10,.33,.1,7)
 }
 const steel=mat(0x223846,{metalness:.4}),parts=[]
 for(let row=-5;row<=5;row++){
 let a=group(rig,0,0,row*9);parts.push(a)
 for(let y of [0,3.4])box(a,steel,0,y,0,52,.37,.41)
 for(let k=0;k<14;k++)beam(a,steel,[-26+k*52/14,k%2*3.4,0],[-26+(k+1)*52/14,(1-k%2)*3.4,0],.24)
 }
 for(let j=-6;j<=6;j++)box(rig,steel,j*4,3.43,0,.25,.26,105)
 const posts=group(g),hoists=[]
 for(let l of [-1,1])for(let j=-2;j<=2;j++){let x=l*26,z=j*21;box(posts,0x677f96,x,21,z,1,42,1);box(posts,0xe2943c,x,42,z,2,1.6,2);hoists.push(box(posts,0xffa344,x,20,z,.21,40,.21))}
 let balcony=group(shell)
 box(balcony,0x667483,12.75,9.18,7,22,.53,3.5)
 box(balcony,glass,11.8,10,8.8,22,1.1,.06)
 box(balcony,0xeae8d8,11.8,10.57,8.8,22,.07,.1)
 for(let j=1;j<=22;j+=2)box(balcony,0x76838e,j,10,8.8,.042,1.08,.042)
 const portal=group(shell)
 box(portal,flat(0xffffff,{map:photo(33)}),23.89,2,-24,.04,4,6)
 for(let z of [-27,-21])box(portal,flat(cyan),23.84,2,z,.09,4,.12)
 box(portal,flat(cyan),23.84,4,-24,.09,.11,6)
 const above=group(shell),accents=group(shell)
 line(above,[[4,10,12],[0,1.68,26]],cyan,.035)
 line(above,[[4,10,12],[-10,17,37]],gold,.035)
 for(let z of [3,25])beam(accents,flat(cyan),[11,14,z],[26,14,z],.15)
 beam(accents,flat(cyan),[11,14,3],[11,14,25],.15)
 beam(accents,flat(cyan),[-11,14,21],[-11,14,43],.15)
 for(let n=0;n<10;n++){
 let patch=mesh(shell,new T.PlaneGeometry(3,28),flat(0xfff5d6,{transparent:true,opacity:.17,depthWrite:false}),-14+n*3,.013,31)
 patch.rotation.x=-pi/2;patch.rotation.z=.42
 }
 let gauge=group(g)
 let neon=flat(0x45edff,{depthTest:false,depthWrite:false,transparent:true})
 box(gauge,neon,-7,19,-9,.28,38,.28).renderOrder=35
 box(gauge,flat(0x17cfff,{depthTest:false,transparent:true,depthWrite:false,opacity:.25}),-7,19,-9,.63,38,.63).renderOrder=34
 for(let j=0;j<=38;j++)box(gauge,neon,-7,j,-9,j%5===0||j===38?2.1:.72,.116,.116).renderOrder=35
 const routes=group(g),flow=[
 line(routes,[[0,.13,23],[0,.13,7],[-6,.13,1],[-15,.13,-6],[-24,.13,-12]],cyan,.145),
 line(routes,[[0,.13,23],[0,.13,7],[6,.13,-3],[15,.13,-13.8],[19,.13,-13.7]],gold,.145),
 line(routes,[[19,.63,-13],[19,5.13,-3.5],[19,9.63,6]],gold,.14),
 line(routes,[[19,9.54,6],[18,9.54,7],[10,9.54,7],[3,9.54,7]],gold,.14),
 line(routes,[[0,1.68,6],[-11,16,-14]],gold,.044),line(routes,[[0,1.68,6],[11,22,-32]],cyan,.044)]
 const returning=line(g,[[-24,.14,-12],[-14,.14,-11],[0,.14,2],[0,.14,8]],0xffffff,.17)
 let dot=orb(g,flat(0xffffff),0,0,0,.35)
 let lamps=group(g)
 for(let k of [-1,1]){
 for(let j=0;j<7;j++)box(lamps,light,k*23.67,3.8,-46+j*14,.17,.18,3.5)
 let fillet=mesh(lamps,surface(104,28,(u,v)=>{
 let a=v*pi/2,x=25-3.5+1.6*sin(u*10+2)
 return [k*(x-4+4*cos(a)),34+4*sin(a),110*(u-.5)]
 }),silver)
 let cove=mesh(lamps,surface(96,18,(u,v)=>[k*(25+1.6*sin(u*10)-1.3*(1-v)**2),4.85+1.65*v,110*(u-.5)]),silver)
 }
 animate((i,t)=>{
 let lift=i===15?smooth((t-.06)/.76):i===14?1-smooth((t-.16)/.47):1
 rig.position.y=5+33*lift
 let explode=i===14?sin(pi*smooth((t-.59)/.41)):0
 parts.forEach((m,k)=>m.position.x=explode*(k%2?12:-12))
 let engineering=(i===14&&t>.14)||(i===15)
 shell.visible=roof.visible=!engineering;posts.visible=engineering;crowd.visible=!engineering
 hoists.forEach(m=>{m.scale.y=42-rig.position.y;m.position.y=42-m.scale.y/2})
 lamps.visible=!engineering;gauge.visible=shot===15
 portal.visible=shot===24||shot===25;above.visible=shot===19;accents.visible=role===3
 returning.visible=dot.visible=i===12
 routes.visible=i===12||role===0||role===1
 if(shot===19)tag('首层 · 公共核心',0,2,26)
 if(shot===15)tag('38 m',-13,Math.min(27,13+t*21),-12)
 if(step===16){
 const locs=[[15,5,-7],[0,17,-26],[-9,3,-10],[-11,22,-10]]
 for(let j=0;j<=phase;j++)tag(roles[j][0],...locs[j])
 }
 if(role>=0){
 flow.forEach((m,k)=>{m.visible=role===0?k<4:k>=4;m.reveal(local*2)})
 }
 if(i===12){
 let f=clamp(t*3-2);returning.reveal(f);dot.visible=f>0;dot.position.copy(returning.geometry.parameters.path.getPoint(f))
 flow.forEach((m,k)=>{m.visible=k<4;m.reveal(t*3-[0,.25,.9,1.15][k])})
 tag('展厅方向',-19,3,-10);tag('连廊',15,11,5)
 }
 if(engineering){if(i===15)tag('↑  '+(lift*33).toFixed(1)+' / 33 m',-21,rig.position.y+3,19);tag('约 2,200 t',23,rig.position.y+2,25)}
 })
}
function floorplan(g){
 const m=mesh(g,new T.PlaneGeometry(121.6,86),flat(0xffffff,{map:photo(9)}));m.rotation.x=-pi/2
 let blue=flat(0x148bc9,{transparent:true,opacity:.49}),amber=flat(0xee9e36,{transparent:true,opacity:.62}),vol=group(g)
 for(let z of [-16.7,20])box(vol,blue,12,4,z,48,8,10)
 box(vol,blue,41,4,1,10,8,42);box(vol,amber,12,2,2,45,4,24)
 let arrow=line(g,[[9,6,2],[-18,6,2],[-34,6,2]],0xe89130,.6)
 for(let j of [-1,1])beam(g,flat(0xe89130),[-34,6,2],[-29,6,2+j*3],1)
 let ghost=group(g)
 const envelope=mesh(g,surface(180,27,(u,v)=>{
 let a=outline(v*56.98,Math.max(0,v-.9)*2).getPoint(u)
 return [a.x*.49+10,a.y*.46+6,a.z*.49]
 }),mat(0xaccde4,{transparent:true,side:T.DoubleSide,opacity:.7,depthWrite:false,metalness:.48,roughness:.34}))
 for(let y of [0,12,24,36,48]){
 let a=outline(y).getPoints(120).map(p=>[p.x*.49+10,y*.46+6,p.z*.49])
 let curve=line(ghost,a,0x326786,.21);curve.material.transparent=true
 }
 vol.children.forEach((m,j)=>{m.material=m.material.clone();regions3.push(m);pick(m,'z'+[1,2,1,0][j])})
 animate((i,t)=>{
 envelope.material.opacity=.82*(1-smooth(t*1.28));envelope.visible=t<.8;ghost.children.forEach(m=>m.material.opacity=.91-.8*smooth(t))
 if(t===1&&zone<0){tag('中央中庭',10,5,2);tag('展厅与服务',12,9,-17);tag('影院与剧场',41,9,1);tag('科学公园',-30,7,2)}
 if(zone>=0)tag(regions[zone][0],...[[10,5,2],[12,9,-17],[41,9,1],[-31,7,2]][zone])
 vol.scale.y=.49+.48*sin(pi*t);arrow.reveal(3*t-1)
 regions3.forEach((m,j)=>{m.material.opacity=(m.userData.act==='z'+zone?.78:.33)*smooth(t*3);m.scale.y=(j===3?4:8)*(m.userData.act==='z'+zone?1.7:1)})
 })
}
function facade(g){
 const tiles=[],samples=[],points=[]
 function pt(x,y){return [x,y,1.6*cos(.19*x)+.65*cos(.42*y)]}
 let back=mesh(g,surface(64,32,(u,v)=>pt((u-.5)*24,(v-.5)*13)),mat(0x152b41,{side:T.DoubleSide}));back.position.z=-.2
 for(let j=-5;j<=5;j++)for(let k=-6;k<=6;k++){
 let x=k*1.8+(j%2)*.28,y=j*.91
 let color=(k>-2&&rand()>.54)?[0x126093,0x599cb5,0x254c76][(k+5+j+12)%3]:[0x9eaab3,0xdde1e3,0xa1b0c1][(j+12+k)%3]
 let point=(u,v)=>pt(x+(u-.5)*1.784+(v-.5)*.28*(j%2?-1:1),y+(v-.5)*.895)
 let a=surface(8,5,point)
 let m=mesh(g,a,mat(color,{metalness:.74,roughness:.31,side:T.DoubleSide}))
 let side=surface(32,1,(u,v)=>{
 let f=u*4,p=f<=1?point(f,0):f<=2?point(1,f-1):f<=3?point(3-f,1):point(0,4-f)
 p[2]-=v*.085;return p
 })
 mesh(m,side,mat(0x516e89,{side:T.DoubleSide,metalness:.5}))
 let edge=put(m,new T.LineSegments(new T.EdgesGeometry(a,32),new T.LineBasicMaterial({color:cyan,transparent:true})))
 pick(m,"tile:"+k+","+j);tiles.push([m,edge,k,j]);for(let l=0;l<36;l++)points.push(...pt(x+rand()*1.7-.85,y+rand()*.86-.43))
 }
 // Points retain panel order for the horizontal survey.
 let cloud=put(g,new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3)),new T.PointsMaterial({size:.059,color:cyan})),0,0,.13)
 for(let k=-1;k<=1;k++){
 let a=surface(30,22,(u,v)=>[(u-.5)*4,(v-.5)*3,k===-1?0:.95*sin(u*pi)+(k===1?1.1*sin(v*pi):0)])
 let o=mesh(g,a,mat(k===1?0x4596be:0xc9d7e2,{side:T.DoubleSide,metalness:.61,roughness:.3}),k*5,0,0);pick(o,"s"+(k+1));samples3.push(o);samples.push(o)
 put(o,new T.LineSegments(new T.WireframeGeometry(a),new T.LineBasicMaterial({color:0x294663,transparent:true,opacity:.26})))
 }
 let scanner=group(g,-3,-3,6)
 for(let i=0;i<3;i++)beam(scanner,0xffac46,[0,0,0],[cos(i*2.09),-1.8,sin(i*2.09)],.09)
 box(scanner,0xffae3e,0,.28,0,.52,.76,.48);orb(scanner,0x142b3d,0,.35,-.21,.16)
 let tool=group(g),clip=group(g)
 box(tool,0xc1cad2,0,0,.5,.42,.5,.91)
 box(tool,0xd2973b,0,0,1.3,.68,.87,1.12)
 box(tool,flat(gold),0,0,-.06,.036,.036,.38)
 orb(tool,flat(0xfff6bf),0,0,-.2,.084)
 box(clip,0xf3f7fa,0,0,0,.87,.39,.07)
 for(let n=-8;n<=8;n++)box(clip,0x101822,n*.043,0,.04,n%3?.017:.03,.26,.01)
 let ray=box(g,flat(cyan),0,0,0,.027,.027,1)
 animate((i,t)=>{
 const split=i===6?smooth(t*1.5):i===8?1-smooth(t*1.4):i===16?sin(pi*smooth((t-.32)/.6)):0
 back.visible=i!==7;cloud.visible=scanner.visible=ray.visible=i===17||i===16&&t>=.8
 tool.visible=i===16&&t>=.4&&t<.6
 clip.visible=i===16&&t>=.6&&t<.8
 let phase=clamp((t-.4)*5)*4
 let x0=.85*Math.max(-1,Math.min(1,Math.abs(phase-2)*2-2)),y0=.405*Math.max(-1,Math.min(1,Math.abs(phase-3)*2-2))
 if(phase<1)y0=.405*(2*phase-1)
 tool.position.set(x0,y0,pt(x0,y0)[2]+split*2.45+.2)
 clip.position.set(0,0,2.33+split*2.45)
 tiles.forEach(([m,e,x,y])=>{
 m.visible=i!==7
 let chosen=(x===tileX&&y===tileY),shift=(i===6||i===8)?pull*(Math.abs(x)<=1&&Math.abs(y)<=1?1.1-.18*Math.abs(x)-.12*Math.abs(y):0):i===16?split*(Math.abs(x)<=1&&Math.abs(y)<=1?2.45-.44*Math.abs(x)-.3*Math.abs(y):0):chosen?pull*2.72:0
 m.position.set(.304*sin(.342*x),.273*sin(.3822*y),1).normalize().multiplyScalar(shift)
 if(chosen&&shift>1&&i===6)tag('SZ–'+String(427+x+13*y).padStart(4,'0')+'  ·  编号示意',x*1.8+m.position.x,y*.91-1.25+m.position.y,pt(x*1.8,y*.91)[2]+m.position.z)
 e.material.opacity=i===16?.8:i===17?.32:i===6?smooth(t*2)*.87:.19
 m.material.wireframe=i===16&&t<.32
 m.material.emissive.set(i===16&&t>=.2&&t<.4?(Math.abs(x)+Math.abs(y)<4?0x9c3311:0x062857):0x000000)
 })
 samples.forEach((o,k)=>{o.visible=i===7;if(o.visible){
 tag(["平板","单曲板","双曲板"][k],(k-1)*5,-4.1,0);o.rotation.y=spin[k][0];o.rotation.x=spin[k][1];o.position.z=k===sample?2.3:0
 o.material.emissive.set(sample===k?0x15374b:0x000000)
 }})
 
 if(scanner.visible){
 let u=i===16?0:t
 let a=V(-3,-2.65,6),b=i===16?V(...pt(0,0)):V(...pt(8*sin(u*48),-5+10*u));ray.position.copy(a).lerp(b,.5);ray.scale.z=a.distanceTo(b);ray.lookAt(b)
 cloud.geometry.setDrawRange(0,Math.floor(points.length/3*u));tag(u>.82?'点云与模型比对':'放线与扫描',-3,-1.8,6)}
 })
}

function theory(g){
 let pieces=[],studio=group(g)
 let wall=box(g,0xefeee9,0,0,-2,11,10,.12)
 let grid=new T.GridHelper(68,34,0x4f7b9a,0x274860);grid.position.y=-5;g.add(grid)
 for(let j=0;j<7;j++){
 let geo=surface(64,16,(u,v)=>[u,0,v])
 let o=pick(mesh(studio,geo,mat(0xe5edf3,{side:T.DoubleSide,roughness:.27,metalness:.35})),'mind')
 pieces.push(o)
 }
 animate((i,t)=>{
 const u=smooth((t-.025)/.36),v=smooth((t-.36)/.32),w=smooth((t-.69)/.29)
 wall.visible=t<.26;wall.position.z=-2-28*u;studio.rotation.y=-.22+sin(pi*t)*.37
 pieces.forEach((o,j)=>{
 let geo=o.geometry,p=geo.attributes.position
 for(let k=0;k<p.count;k++){
 let a=(k%65)/64-.5,b=Math.floor(k/65)/16-.5
 let x=j?12*a:7*a,y=j?-4.98+j*.063:7*b,z=j?-2-j*.5:0
 x=mix(x,15*a+(j-3)*.78,u);y=mix(y,(j-3)*1.04+((j%3)-1)*a*5+b*3,u);z=mix(z,b*7+(j-3)*.84,u)
 let curve=2.4*sin(a*5+j*.56)+1.4*cos(b*3+a*2)
 p.setXYZ(k,mix(x,16*a,v),mix(y,curve+(j-3)*.96,v),mix(z,b*7,v))
 }
 p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
 o.material.color.set(j===0?0x0b111d:j%3===1?0xf45234:0xe3e8f5).lerp(C(j%2?0x71badb:0xf0f6f8),v)
 o.material.wireframe=w>.26&&j%2===0
 })
 })
}
function exhibit(g){
 paving(g,80,'#172435');let rings=[]
 box(g,0x10111b,0,12,0,42,.4,64)
 for(let j=-1;j<=1;j+=2)box(g,0x18243a,j*17,6,0,1,14,62)
 box(g,flat(0xffffff,{map:photo(15)}),0,5,-17,33,10,.15)
 for(let j=-16;j<20;j+=2)box(g,flat(j%4?0x3798cd:0x7853e6),0,11.75,j,24,.04,.043)
 for(let i=0;i<8;i++){let r=mesh(g,new T.TorusGeometry(2+i*.24,.045,8,100),flat(i%2?0x93f7ff:0x268fff),0,4,-6);rings.push(r)}
 let globe=pick(mesh(g,new T.IcosahedronGeometry(1.8,2),flat(0x5acfff,{wireframe:true}),0,4,-6),"orb")
 mesh(g,new T.CylinderGeometry(2.2,2.6,1.2,48),0x314262,0,.6,-6)
 for(let k=-2;k<=2;k++){
 box(g,0x384765,k*4,.52,1,1.4,1,.72);pick(box(g,flat(cyan),k*4,1.07,1,1.36,.08,.7),'l1').rotation.x=.31
 }
 people(pick(group(g),"l2"),17,23,14,3)
 let lamp=put(g,new T.PointLight(0x25b7ff,320,28),0,4,-4);put(g,new T.PointLight(0xff2787,450,32),-7,5,-12)
 animate((i,t)=>{hemi.intensity=.36;sun.intensity=.07;rings.forEach((r,k)=>{r.rotation.y=sin(t*6+k)*1.3;r.rotation.x=t*5+k*.5});globe.rotation.y=t*7;lamp.intensity=300+130*sin(t*20);globe.scale.setScalar(1+(lesson===1?.35:0));lamp.color.set(lesson===1?0xff57cc:0x25b7ff)})
}
const sceneKeys='outside outside outside outside outside outside facade facade facade outside floorplan hall hall hall hall hall facade facade theory outside exhibit exhibit exhibit hall outside'.split(' ')
const paths=[
[[ -254,177,320],[-115,134,324],[73,103,295],[0,23,0]],
[[73,103,295],[196,82,214],[249,52,89],[0,23,0]],
[[249,52,89],[242,27,2],[209,16,-80],[0,23,0]],
[[209,16,-80],[208,21,86],[69,41,202],[0,22,0]],
[[69,41,202],[-132,60,186],[-235,56,30],[-27,20,0]],
[[-235,56,30],[-145,29,103],[-63,19,91],[[-27,20,0],[-45,22,54]]],
[[-5,2,17],[2,.65,14],[0,0,1]],[[0,6,19],[0,1,17],[0,0,0]],[[2,.65,14],[-5,2,17],[0,0,1]],
[[-146,2,3],[-58,1.7,.2],[-19,1.7,0],[[-25,10,0],[6,4,0]]],
[[18,81,96],[0,124,1],[0,0,0]],
[[0,1.68,49],[1,1.68,33],[0,1.68,21],[[0,6,-26],[0,19,-9]],77],
[[0,1.68,21],[4,3.4,14],[[0,19,-9],[3,7,-9]],76],
[[4,3.4,14],[10,1.7,-6],[19,1.75,-13],[19,6,-4],[19,10.65,6],[9,11,7],[4,11,7],[[0,7,-9],[23,4,-10],[18,8,2],[3,13,18],[-1,13,27],[0,18,52]],79],
[[3,16,-12],[0,7,19],[38,21,77],[[0,18,52],[0,38,6],[0,12,0]],68],
[[38,21,77],[18,16,80],[0,3,37],[[0,12,0],[0,26,0],[0,24,-5]],72],
[[-7,3,16],[3,2,15],[0,0,1]],[[3,2,15],[2,0,18],[[0,0,1],[0,0,2]]],
[[6,5,24],[-9,8,22],[0,0,0]],
[[-149,166,129],[-241,76,32],[0,22,0]],
[[0,1.67,24],[2,1.67,9],[0,4,-5],68],
[[2,1.67,9],[7,2.1,5],[0,3,-4],72],
[[7,2.1,5],[9,6,12],[0,3,-4],72],
[[0,1.7,-18],[0,1.7,19],[0,1.7,61],[0,4,94],70],
[[-46,2,0],[-160,32,15],[-242,135,202],[[-67,3,0],[-20,23,0],[0,18,0]]]
]
sceneKeys.push('outside','outside','outside','outside')
paths[1]=[[-245,182,301],[-155,135,281],[-85,107,264],[0,22,0],54]
paths[25]=[[-85,107,264],[-161,68,214],[-200,44,145],[0,22,0],54]
paths[26]=[[-200,44,145],[-211,32,60],[[0,22,0],[-55,16,12]],54]
paths[27]=[[-211,32,60],[-180,131,46],[[-55,16,12],[-15,20,0]],54]
paths[2]=[[-180,131,46],[-56,158,262],[104,162,260],[0,15,0],60]
paths[28]=[[104,162,260],[243,197,154],[55,14,0],60]
paths[3]=[[243,197,154],[179,103,213],[39,49,222],[[55,14,0],[56,16,23],[0,20,0]],60]
paths[4]=[[39,49,222],[-132,60,186],[-235,56,30],[[0,20,0],[-27,20,0]],57]
paths[12]=[[0,1.68,21],[4,5.9,14],[[0,19,-9],[3,3,-9]],80]
function render(i,t){
 if(!gl)return
 let key=sceneKeys[i]
 if(i===9&&t>.70)key='hall'
 if(!groups[key]){
 root=groups[key]=group(scene);updates=draws[key]=[]
 ;({outside,facade,hall,floorplan,exhibit,theory})[key](root)
 if(key==='outside')root.traverse(m=>{if(m.isMesh&&!m.material.transparent&&!m.material.isMeshBasicMaterial){m.castShadow=true;m.receiveShadow=true}})
 }
 for(let k in groups)groups[k].visible=k===key
 if(active!==key){gl.shadowMap.needsUpdate=true;active=key}sky.visible=key==='outside';scene.background=C(key==='hall'?0xeaf5ff:0x122236);scene.fog.density=sky.visible?.00143:key==='hall'?.003:0
 hemi.intensity=key==='hall'?2.07:1.58;sun.intensity=key==='hall'?1.1:2.15;sun.color.set(0xfff3e7)
 labels=[];marks.replaceChildren();draws[key].forEach(fn=>fn(i,t))
 let args=paths[i].slice(),fov=typeof args.at(-1)==='number'?args.pop():52,target=args.pop(),s=smooth(t)
 const at=a=>new T.CatmullRomCurve3(a.map(p=>V(...p))).getPoint(s)
 let pos=at(args),look=typeof target[0]==='number'?V(...target):at(target)
 if(i===9&&t>.70){pos.set(0,1.68,53-4*smooth((t-.70)/.30));look.set(0,6,-26);fov=77}
 if(i===24){
 pos.set(-122-151*s,9+156*s,12+196*s);look.set(0,16+5*sin(pi*t),0)
 }
 if(i===14){
 let v=smooth((t-.14)/.37),u=smooth(t/.15)
 pos.set(mix(4,23,v),mix(11,21,v),mix(7,91,v))
 look.set(0,mix(mix(18,39,u),12,smooth((t-.23)/.44)),mix(52,12,v))
 }
 if(i===15){
 pos.set(23,21,91)
 look.set(0,12+22*smooth(t/.83),12)
 }
 
 if(shot===14)look.set(0,6,-26)
 if(shot===15||shot===16){
 pos.set(0,1.68,21)
 look=shot===15?V(0,6+13*s,-26+17*s):new T.CatmullRomCurve3([[0,19,-9],[7,4,-7],[1,17,-26],[-6,3,-24],[0,19,-9]].map(a=>V(...a))).getPoint(clamp(t*1.14))
 }
 if(shot===18){
 let a=smooth(t/.51),b=smooth((t-.51)/.49)
 pos=new T.CatmullRomCurve3([[4,5.9,14],[9,1.7,1],[14,1.7,-14],[18,1.7,-16],[19,2,-13]].map(v=>V(...v))).getPoint(a)
 pos.y+=9.12*b;pos.z+=19.7*b
 let angle=.26*a+2.88*smooth((t-.20)/.31)+.52*smooth((t-.8)/.2)
 look=pos.clone().add(V(sin(angle)*14,2.3+4.4*sin(pi*b),-cos(angle)*14));fov=80
 }
 if(shot===19){pos.set(19-15*s,11.12,6.7+.3*s);look.set(12-12*s,13.4+4.6*s,19+33*s);fov=80-10*s}
 if(shot===24){pos=at([[0,1.68,20],[5,1.68,0],[11,1.68,-19],[14,1.68,-24]]);look=at([[6,4,-31],[13,3,-34],[24,2,-24]])}
 if(shot===25){pos.set(14+9*s,1.68,-24);look.set(24,2,-24)}
 if([9,11,12,20,23].includes(i))pos.y+=sin(t*70)*.035
 let w=stageW(),h=innerHeight
 world.style.filter=i===9?'brightness('+(1+1.8*Math.exp(-(((t-.70)*33)**2)))+')':'none' 
 camera.position.copy(pos);camera.up.set(0,1,0)
 camera.aspect=w/h;camera.fov=Math.min(110,fov+Math.max(0,1.5-w/h)*30)
 camera.lookAt(look);camera.rotateOnWorldAxis(V(0,1,0),dx);camera.rotateX(dy)
 let side=0; adjustView(i,t,key)
 camera.setViewOffset(w,h,i===1&&w>920?-w*.105:0,h*(i===7?.066:i===11?.015:i===14||i===15?.025:.064),w,h);camera.updateProjectionMatrix()
 if([5,6,8,16,17].includes(i)&&gl.extensions.has("EXT_color_buffer_float"))focusPass(i,pos.distanceTo(look))
 else gl.render(scene,camera)
 for(let [el,p] of labels){
 p.project(camera)
 let x=(p.x+1)*w/2,y=(1-p.y)*h/2
 let wide=el.offsetWidth/2+10
 x=Math.max(wide,Math.min(w-wide,x));y=Math.max(h*.115+el.offsetHeight,Math.min(h*.7,y))
 el.style.cssText='left:'+x+'px;top:'+y+'px;'+(Math.abs(p.z)>1||Math.abs(p.x)>1.17?'display:none':'')
 }
}
function resize(){if(gl){gl.setPixelRatio(Math.min(devicePixelRatio,1800/innerWidth));gl.setSize(stageW(),innerHeight,false)}}



// Thin depth-of-field pass for close views. The blur radius is derived from camera-space depth.
let rt,quad,ortho
function focusPass(i,dist){
 if(!rt){
 rt=new T.WebGLRenderTarget(world.width,world.height,{depthTexture:new T.DepthTexture(world.width,world.height),type:T.HalfFloatType})
 ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{image:{value:rt.texture},depthMap:{value:rt.depthTexture},px:{value:new T.Vector2()},focal:{value:1}},
 vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 st;uniform sampler2D image,depthMap;uniform vec2 px;uniform float focal;
 void main(){
 float d=texture2D(depthMap,st).r;
 float z=.08*3500./(3500.-d*(3500.-.08));
 float r=clamp((abs(1.-focal/z)-.12)*3.4,0.,3.5);
 vec3 sum=texture2D(image,st).rgb*2.;
 for(int n=0;n<12;n++){float a=float(n)*2.4;sum+=texture2D(image,st+vec2(cos(a),sin(a))*px*r*sqrt((float(n)+1.)/12.)).rgb;}
 gl_FragColor=vec4(sum/14.,1.);
 #include <colorspace_fragment>
 }`
 }))
 }
 rt.setSize(world.width,world.height)
 quad.material.uniforms.px.value.set(1/world.width,1/world.height)
 quad.material.uniforms.focal.value=dist*(i===6||i===16?.82:1)
 gl.setRenderTarget(rt);gl.render(scene,camera);gl.setRenderTarget(null);gl.render(quad,ortho)
}
