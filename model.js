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
 items.forEach(([x,y,z,w,h,d,col,r=0],i)=>{s.position.set(x,y,z);if(r?.isQuaternion)s.quaternion.copy(r);else s.rotation.y=r;s.scale.set(w,h,d);s.updateMatrix();o.setMatrixAt(i,s.matrix);o.setColorAt(i,C(col))});return o
}
function texture(w,h,paint){let e=document.createElement('canvas');e.width=w;e.height=h;paint(e.getContext('2d'),w,h);let t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
const photo=i=>{let t=new T.TextureLoader().load(maps[i],()=>dirty=true);t.colorSpace=T.SRGBColorSpace;return t}
function init(){
 gl=new T.WebGLRenderer({canvas:world,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false;scene=new T.Scene();camera=new T.PerspectiveCamera(52,1,.08,3500)
 hemi=put(scene,new T.HemisphereLight(0xe0f0ff,0xffe8cf,2));sun=put(scene,new T.DirectionalLight(0xfff0d6,2.3),-135,98,68)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-210,right:210,top:210,bottom:-210,near:.5,far:500})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00018;sun.shadow.normalBias=.12
 env=texture(1024,512,(ctx,w,h)=>{let a=ctx.createLinearGradient(0,0,0,h);['#24568b','#5196e6','#e7f4ff','#fff7eb','#7c8c98','#283642','#cdcdca','#7e8c99'].forEach((v,i)=>a.addColorStop([0,.27,.44,.493,.5,.53,.62,1][i],v));ctx.fillStyle=a;ctx.fillRect(0,0,w,h);for(let i=0;i<100;i++){ctx.fillStyle='rgba(37,57,79,.33)';ctx.fillRect(rand()*w,268,rand()*35,-rand()*30)}for(let x of [90,490,780]){let b=ctx.createRadialGradient(x,221,0,x,221,85);b.addColorStop(0,'white');b.addColorStop(1,'#ffffff00');ctx.fillStyle=b;ctx.fillRect(x-90,130,180,180)}})
 env.mapping=T.EquirectangularReflectionMapping;scene.environment=env
 sky=mesh(scene,new T.SphereGeometry(2100,48,28),flat(0xffffff,{map:texture(16,512,c=>{let gr=c.createLinearGradient(0,0,0,512);for(let [y,t] of [[0,'#316595'],[.36,'#438fdf'],[.5,'#b7dcff'],[1,'#dde3e6']])gr.addColorStop(y,t);c.fillStyle=gr;c.fillRect(0,0,16,512)}),fog:false,side:T.BackSide}));sky.scale.x=-1
 let citySky=photo(2);citySky.wrapS=T.MirroredRepeatWrapping;citySky.repeat.set(5,.386);citySky.offset.set(0,.537)
 const horizon=mesh(scene,new T.CylinderGeometry(1180,1180,560,256,1,true),flat(0xfffaf5,{alphaMap:texture(8,512,c=>{let a=c.createLinearGradient(0,0,0,512);a.addColorStop(0,'black');a.addColorStop(.38,'white');a.addColorStop(.73,'white');a.addColorStop(1,'black');c.fillStyle=a;c.fillRect(0,0,8,512)}),map:citySky,side:T.BackSide,fog:false,transparent:true,opacity:.78}),0,104,0)
 sky.userData.horizon=horizon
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
 for(let [x,y,z,r] of trees)for(let j=0;j<3;j++)foliage.push([x,r*1.58,z,3.6*r,3.16*r,1,0xd9e5bd,j*pi/3+(x%5)])
 batch(g,new T.PlaneGeometry(1,1),foliage,mat(0xffffff,{map,alphaTest:.5,side:T.DoubleSide,roughness:.9}))
}
function city(g){
 paving(g,420,'#b9b3a9');const terrain=texture(1024,1024,c=>{
 c.fillStyle='#3f562c';c.fillRect(0,0,1024,1024)
 let state=2683,random=()=>((state=state*16807%2147483647)/2147483647)
 for(let i=0;i<34000;i++){
 let x=random()*1024,y=random()*1024,r=2+random()*9
 c.fillStyle=['#263921','#405b28','#6d8139','#577031','#465d29'][i%5];c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()
 c.fillStyle='#192e2942';c.fillRect(x-r,y+2,r*1.8,2)
 }
 });terrain.repeat.set(10,10)
 box(g,mat(0xe3e3d3,{map:terrain}),0,-1.25,0,2600,2,2600)

 let blocks=[],trees=[],trunks=[],roads=[]
 for(let i=0;i<340;i++){
 let x=rand()*1500-750,z=rand()*1430-715;if(Math.hypot(x,z)<345||x< -160&&z<200||Math.abs(x-143)<46||Math.abs(z-124)<44)continue
 let h=8+rand()**2*64;blocks.push([x,h/2,z,18+rand()*28,h,17+rand()*21,rand()>.4?0xa4bacd:0x587b9a])
 }
 let win=texture(64,128,c=>{c.fillStyle='#cbd6dd';c.fillRect(0,0,64,128);c.fillStyle='#70859b';for(let j=0;j<24;j++)for(let i=0;i<6;i++)c.fillRect(11*i,5.35*j,9,3)})
 batch(g,cube,blocks,mat(0xffffff,{map:win}))

 for(let z of [-139,124]){
 roads.push([0,.045,z,1600,.07,25,0x535e66])
 for(let j=-70;j<70;j++)for(let k of [-7,0,7])roads.push([j*10,.09,z+k,5,.02,.22,0xe9e5cf])
 for(let j=0;j<70;j++)roads.push([rand()*800-400,.8,z+(rand()-.5)*19,4,1.5,2,[0x37455b,0xffffff,0xae6652][j%3]])
 }
 roads.push([143,.04,0,22,.07,1400,0x535e66])

 batch(g,cube,roads)
 for(let i=0;i<2300;i++){
 let x=rand()*850-510,z=rand()*770-385
 if((x>-207&&x<126&&Math.abs(z)<90)||Math.abs(z-124)<14||Math.abs(z+139)<20||Math.abs(x-143)<13||x<0&&Math.abs(z)<19)continue
 let r=1.4+rand()*3.15;trees.push([x,r*1.45,z,r,r*1.17,r,[0x286638,0x578731,0x7a9c31,0x2c5737][i%4],rand()*6]);trunks.push([x,r*.59,z,.37,r*1.2,.37,0x594c41])
 }
 grove(g,trees.filter(a=>Math.abs(a[0])<250&&Math.abs(a[2])<215))
 batch(g,new T.DodecahedronGeometry(1,0),trees.filter(a=>Math.abs(a[0])>=250||Math.abs(a[2])>=215))
 let glades=[],vseed=7421,vr=()=>((vseed=vseed*16807%2147483647)/2147483647)
 for(let j=0;j<14800;j++){
 let x=vr()*1980-990,z=vr()*1980-990
 if(Math.hypot(x,z)<245||Math.abs(x-143)<20||Math.abs(z-124)<18||Math.abs(z+139)<18)continue
 let r=5+vr()*11
 glades.push([x,-1,z,r,4+vr()*9+4*sin(.04*x+.021*z),r,[0x314826,0x43502c,0x5d702e,0x2a4828][j%4]])
 }
 batch(g,new T.IcosahedronGeometry(1,0),glades)
 for(let i=0;i<95;i++){
 let a=i*2.4;orb(g,0x456844,1030*cos(a),-88,1030*sin(a),165,76+vr()*41,179)
 }
 const grass=texture(512,512,c=>{
 c.fillStyle='#648137';c.fillRect(0,0,512,512)
 for(let i=0;i<90000;i++){c.fillStyle=rand()>.53?'#b0b7447a':'#354b2780';c.fillRect(rand()*512,rand()*512,2,3)}
 });grass.repeat.set(20,2)
 for(let side of [-1,1]){
 let path=new T.CatmullRomCurve3([[-195,0,side*86],[-148,0,side*(side<0?89:43)],[-122,0,side*(side<0?84:53)],[-88,0,side*75],[-42,0,side*81],[3,0,side*79],[63,0,side*68],[94,0,side*32],[104,0,side*5]].map(p=>V(...p)))
 function pos(t,w,y){
 let p=path.getPoint(t),a=path.getTangent(t),l=sin(t*pi)**.57
 return [p.x-a.z*w*l,.11+y*l,p.z+a.x*w*l]
 }
 for(let j=0;j<5;j++){
 let h=4.4-j*.86,w=side*(5.2*j-13)
 if(j===1||j===4){
 const hedge=group(g)
 let shrubs=[]
 for(let i=0;i<320;i++){let a=(i+.01)/321;let [x,y,z]=pos(a,w+side*(4+rand()),h-.1);let r=.42+rand()*.51;shrubs.push([x,y,z,r,.3+rand()*.35,r,[0x485724,0x829934,0x91993e,0x46611c][i%4]])}
 batch(hedge,new T.IcosahedronGeometry(1,0),shrubs)
 }
 mesh(g,surface(140,5,(u,v)=>pos(u,w+side*v*5.2,h-.3*v)),mat(0xffffff,{side:T.DoubleSide,map:grass}))
 mesh(g,surface(140,1,(u,v)=>pos(u,w+side*5.2,h-.3-v*1.15)),mat(0xc9bea6,{side:T.DoubleSide}))
 line(g,Array.from({length:101},(_,k)=>pos(k/100,w+side*5.2,h-.26)),0xd6d4bd,.11)
 }
 }
 // Curved planting beds step down towards the entrance plaza.
 for(let j=0;j<7;j++){
 const edge=(u,v,y)=>{
 const a=.16+1.65*u, w=(j+v)*1.56*sin(pi*u)**.58
 return [-97-(31+w)*sin(a),.13+y*sin(pi*u)**.56,24+(29+w)*cos(a)]
 }
 const h=.39+j*.28
 mesh(g,surface(72,3,(u,v)=>edge(u,v,h)),mat([0x718433,0x8b9d37,0xb6ab32,0x819935,0xa3aa35,0x788634,0x576e28][j],{side:T.DoubleSide,roughness:.94}))
 mesh(g,surface(72,1,(u,v)=>edge(u,0,h-v*.42)),mat(0xafa078,{side:T.DoubleSide}))
 line(g,Array.from({length:65},(_,k)=>edge(k/64,0,h+.01)),0xcbbf9c,.055)
 if(j===6)mesh(g,surface(72,1,(u,v)=>edge(u,1,h*(1-v))),mat(0x788347,{side:T.DoubleSide}))
 }
 // West pavilion. Matched control points at podium and roof describe the returned facade.
 const west=group(g,-144,0,-38)
 const loop=pts=>new T.CatmullRomCurve3(pts.map(([x,z])=>V(x,0,z)),true,'catmullrom',.46)
 const base=loop([[-42,-2],[-37,-15],[-20,-22],[9,-23],[28,-19],[39,-14],[38,-9],[31,-6],[30,3],[39,13],[31,17],[8,20],[-18,20],[-37,13]])
 const crown=loop([[-37,-2],[-34,-13],[-19,-18],[5,-19],[21,-17],[35,-14],[22,-10],[15,-5],[17,3],[25,13],[22,14],[5,16],[-18,16],[-33,11]])
 const point=(u,t)=>{
 let p=base.getPoint(u),q=crown.getPoint(u)
 let bulge=.113*sin(pi*t**.67)-.09*(1-t)**6
 let inner=smooth((u-.34)/.09)*(1-smooth((u-.64)/.102))
 let a=p.lerp(q,t).multiplyScalar(1+bulge*(1-inner))
 a.y=4.9+18.2*t-.72*inner*(1-t)
 return a
 }
 function border(u,t,b=0){let p=point(u,t);p.y+=b;return p.toArray()}
 let wrap=metalTiles();wrap.repeat.set(2.7,.63)
 const wall=surface(336,44,(u,t)=>border(u,t))
 mesh(west,wall,mat(0xbac2ce,{map:wrap,side:T.DoubleSide,metalness:.63,roughness:.325}))
 const slab=(path,y,material,scale=1)=>{
 const pts=path.getPoints(336).map(p=>new T.Vector2(p.x*scale,-p.z*scale))
 let cap=mesh(west,new T.ShapeGeometry(new T.Shape(pts)),material,0,y,0)
 cap.rotation.x=-pi/2
 return cap
 }
 const dry=texture(512,512,c=>{
 c.fillStyle='#caa65d';c.fillRect(0,0,512,512)
 for(let i=0;i<60000;i++){c.fillStyle=rand()>.5?'#ffefb555':'#84531740';c.fillRect(rand()*512,rand()*512,2,3)}
 });dry.repeat.set(.08,.08)
 slab(crown,23.09,mat(0xf8edbf,{map:dry,side:T.DoubleSide}))
 mesh(west,surface(336,2,(u,v)=>border(u,1,v*.64)),mat(0x8898a6,{side:T.DoubleSide,metalness:.5}))
 line(west,Array.from({length:151},(_,i)=>border(i/150,1,.65)),0xd4dbe1,.12)
 mesh(west,surface(336,3,(u,v)=>{let p=point(u,0);p.y*=v;return p.toArray()}),mat(0x203544,{metalness:.64,roughness:.2,side:T.DoubleSide}))
 // Planted banks and curved white apron around the recessed plaza.
 let plinth=loop([[-48,-2],[-43,-18],[-24,-27],[8,-28],[38,-23],[57,-16],[59,-10],[53,-6],[49,3],[47,17],[40,21],[10,24],[-23,24],[-41,15]])
 slab(plinth,5.45,mat(0xe7dfce,{side:T.DoubleSide}))
 mesh(west,surface(336,4,(u,v)=>{let p=plinth.getPoint(u).multiplyScalar(.925+.075*v);p.y=v*5.4;return p.toArray()}),mat(0xd8d4c7,{side:T.DoubleSide}))
 let plate=loop([[15,-5],[19,-12],[31,-13],[42,-8],[45,-2],[42,5],[33,9],[25,8],[18,4]])
 slab(plate,5.54,mat(0xddd2bd,{side:T.DoubleSide}))
 line(west,plate.getPoints(128).map(p=>[p.x,6.04,p.z]),0x6a7373,.075)
 for(let j=0;j<4;j++){
 const layer=(u,v)=>{
 let p=plinth.getPoint((.675+u*.615)%1),k=(j+v)*sin(pi*u)**.55*(.68+.28*cos(pi*u*3))
 return [p.x*(1+k*.061),5.55-1.29*j-.32*v,p.z*(1+k*.107)]
 }
 mesh(west,surface(128,3,layer),mat(0xd5ea93,{side:T.DoubleSide,roughness:.94}))
 mesh(west,surface(128,1,(u,v)=>{let p=layer(u,1);p[1]-=v*1.43;return p}),mat(0x999274,{side:T.DoubleSide}))
 }
 const walkway=new T.CatmullRomCurve3([[-207,.18,7],[-185,.18,3],[-154,.18,-5],[-122,.18,-6],[-106,.18,-9],[-94,.18,-28],[-106,.18,-54],[-89,.18,-77]].map(p=>V(...p)))
 mesh(g,surface(128,2,(u,v)=>{let a=walkway.getPoint(u),t=walkway.getTangent(u);return [a.x+t.z*(v-.5)*6,.19,a.z-t.x*(v-.5)*6]}),mat(0xfff4dd,{side:T.DoubleSide}))
 shadow(g,-149,.24,-36,170,126,.99)

  shadow(g,17,.13,-7,310,194,.94);shadow(g,-136,.16,-47,114,87)
}
// A common section wraps the city facade. Toward the park it unfolds into deep lips.
function outline(h,inset=0){
 let t=h/57,b=sin(pi*t),x=32*t*t+2*t
 let p=[[-28-12*t,0],[-40-5*t,-20],[-89+x,-31],[-95+x,-48],[-65+x,-59],[10,-64],[62,-57],[86,-32],[92,2],[82,36],[45,57],[-33+.45*x,61],[-78+x,54],[-95+x,39],[-78+x,23],[-42-4*t,17]]
 return new T.CatmullRomCurve3(p.map(([a,z],i)=>{
 let west=smooth((25-a)/110),roof=t>.71?1-Math.sqrt(Math.max(0,1-((t-.71)/.29)**2)):0
 let scale=.826+.223*Math.sin(2.55*t+.18)-.143*roof
 let X=a*scale+6*roof,Z=z*scale
 if(i===0||i===1||i===15)X=a
 return V(X*(1-inset),h,Z*(1-inset))
 }),true,'catmullrom',.48)
}
function metalTiles(interior=false){
 let atlas=texture(2048,1024,(c,w,h)=>{
 c.fillStyle='#48515d';c.fillRect(0,0,w,h)
 for(let j=0;j<64;j++)for(let k=-1;k<=64;k++){
 let x=k*32+j%2*16,y=j*16,val=(interior?180:195)+rand()*19-10,q=j%2?9:-9
 c.fillStyle='rgb('+val+','+(val+2)+','+(val+4)+')'
 c.beginPath();c.moveTo(x,y);c.lineTo(x+32,y);c.lineTo(x+32+q,y+16);c.lineTo(x+q,y+16);c.closePath();c.fill()
 c.lineWidth=.52;c.strokeStyle='#252e388c';c.stroke()
 }
 for(let j=0;j<h;j++){c.fillStyle=rand()>.5?'#ffffff0d':'#0213230b';c.fillRect(0,j,w,1)}
 })
 return atlas
}
// Function names follow the project brief. Indicative cuts follow the construction team's floor grouping.
const floorLift=[0,60,105,139]
const programs=[
 ['#85e1a8','1F　影院与交流','科普影院、创新实践、科技交流<br>业务管理用房'],
 ['#ffc975','2F　公共中庭','中庭与展览区相连'],
 ['#aca6ff','3–5F　展教空间','展厅、科学表演舞台、自然教室'],
 ['#57d8ff','6F　观测与科研','球幕影院、天文观测台<br>科学家工作站']
]
const districts=['科技展示区','科技交流区','科普影院区','创新实践区','公众服务区','业务管理区','室外科普区']
function programLabels(t,w,h){
 const narrow=w/h<1.4
 const list=document.createElement('div')
 list.className='districts'
 list.style.opacity=smooth(t*3)
 list.innerHTML='<b>七大功能分区</b>'+districts.map((name,j)=>'<div><i>0'+(j+1)+'</i>'+name+'</div>').join('')+'<small>深圳市建筑工务署 · 项目简介</small>'
 marks.append(list)
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('width',w);svg.setAttribute('height',h)
 marks.append(svg)
 programs.forEach(([color,title,detail],j)=>{
 const from=V(-58,[10,20,40,54][j]+floorLift[j]*smooth((t-.09)/.8),43).project(camera)
 const x=w*(1+from.x)/2,y=h*(1-from.y)/2
 const end=w*(narrow?.655:.698),level=h*[.655,.49,.335,.19][j]
 const opacity=smooth((t-.32-(3-j)*.115)/.19)
 const label=document.createElement('div')
 label.className='program-label'
 label.style.cssText='--ink:'+color+';top:'+level+'px;opacity:'+opacity+';left:'+(end+10)+'px;width:'+(w-end-33)+'px'
 label.innerHTML='<b>'+title+'</b><small>'+detail+'</small>'
 marks.append(label)
 svg.insertAdjacentHTML('beforeend','<g opacity="'+opacity+'"><path d="M'+x+' '+y+' L'+mix(x,end,.48)+' '+level+' H'+end+'" fill="none" stroke="'+color+'" stroke-width="1.4"/><circle cx="'+x+'" cy="'+y+'" r="4" fill="'+color+'" stroke="#102538" stroke-width="1.5"/></g>')
 })
}
function outside(g){
 city(g);campus(g)
 const skin=group(g),white=mat(0xc6d3de,{side:T.DoubleSide}),facades=[]
 const glass=mat(0x1d3546,{metalness:.53,roughness:.19,side:T.DoubleSide})
 const atlas=metalTiles(),steel=mat(0xfffeff,{map:atlas,metalness:.64,roughness:.28,side:T.DoubleSide,vertexColors:true})
 const glazing=mat(0x20465f,{metalness:.66,roughness:.16,side:T.DoubleSide,vertexColors:true})
 const ribs=[],levels=[0,11.7,21.4,30.9,40.2,49.2,57]
 let cache=new Map()
 function row(y){
 if(!cache.has(y)){let c=outline(y);c.arcLengthDivisions=680;cache.set(y,c)}
 return cache.get(y)
 }
 function locate(y,u,lip=0,k=0){
 const curve=row(y),p=curve.getPointAt(u),dir=curve.getTangentAt(u)
 const west=smooth((18-p.x)/94),rim=lip*west
 p.x+=dir.z*rim;p.z-=dir.x*rim
 p.y+=sin(pi*y/57)*(1.9*sin(4*pi*u+.8)+.76*cos(8*pi*u-.44))
 return p
 }
 const blocks=Array.from({length:4},()=>group(skin))
 let band=blocks[0]
 const addSkin=(geo,material)=>{let m=mesh(band,geo,material);facades.push([pick(m,'skin'),material]);return m}
 const N=448
 for(let k=0;k<6;k++){
 band=blocks[[0,1,2,2,2,3][k]]
 const ribStart=ribs.length
 let Y=levels[k],H=levels[k+1]-Y
 let profile=k===5?[[0,0],[.3,-1],[.55,-1.8],[.75,-2.5],[.9,-3],[1,0]]:[[0,0],[.09,-.06],[.23,-.11],[.41,-.10],[.58,.12],[.72,.77],[.83,2.35],[.91,4.4],[.96,5.55],[.99,5.65],[1,5.55],[1,0]]
 const pts=[],col=[],uv=[],indices=[],windows=[]
 const edgeL=[.19,.21,.235,.251,.31,.345][k],edgeR=[.79,.766,.74,.695,.653,.61][k]
 for(let r=0;r<profile.length;r++){
 let [f,lip]=profile[r],y=Y+f*H
 for(let j=0;j<=N;j++){
 let u=j/N,p=locate(y,u,lip,k),west=smooth((25-p.x)/94)
 let shade=(1-.8*west*(1-smooth(f/.89)))*(k===0?.74+.26*f:1)
 if(r===profile.length-1&&k<5)shade*=1-.83*west
 if(k===0&&p.x<0&&Math.abs(p.z)<23)shade*=.38
 pts.push(...p.toArray());uv.push(u*6,y/29);col.push(shade,shade*(1-.07*west),shade*(1-.13*west))
 if(!r||!j)continue
 const a=r*(N+1)+j,b=a-N-1
 let opening=k<5&&f<=(k===0?.58:.41)&&((u>edgeL&&u<edgeL+.135-.009*k)||(u>edgeR-.155+.011*k&&u<edgeR))
 if(k===0&&p.x<0&&Math.abs(p.z)<6&&f<=.58)continue
 if(k===0&&p.x<0&&Math.abs(p.z)<19&&f<=.58)opening=true
 let dest=opening?windows:indices
 dest.push(b-1,a-1,b,b,a-1,a)
 if(opening){
 const add=(a,b)=>{
 let v=b.clone().sub(a),m=a.clone().lerp(b,.5)
 ribs.push([m.x,m.y,m.z,.13,.13,v.length()+.02,0x131e28,new T.Quaternion().setFromUnitVectors(V(0,0,1),v.normalize())])
 }
 if(j%2===0)add(locate(Y+H*profile[r-1][0],u,profile[r-1][1]),p)
 if(r===1||f===(k===0?.58:.41))add(p,locate(y,(j-1)/N,lip))
 }
 }}
 const geometry=new T.BufferGeometry()
 for(let [name,a,n] of [['position',pts,3],['uv',uv,2],['color',col,3]])geometry.setAttribute(name,new T.Float32BufferAttribute(a,n))
 geometry.setIndex(indices.concat(windows));geometry.computeVertexNormals()
 geometry.setIndex(indices);addSkin(geometry,steel)
 if(windows.length){let m=geometry.clone();m.setIndex(windows);addSkin(m,glazing)}
 if(k<5){
 let pts=[]
 for(let j=0;j<=N;j++){let u=j/N,p=locate(Y+H,u,4.6);pts.push(p)}
 for(let [u0,u1] of [[.026,.168],[.822,.973]]){
 const ledge=surface(100,4,(u,v)=>{
 let U=mix(u0,u1,u),p=locate(Y+H,U,(3.52+v*1.35)*sin(u*pi)**.25)
 return [p.x,p.y+.08,p.z]
 })
 mesh(band,ledge,mat(0x465b30,{side:T.DoubleSide}))
 const rail=surface(100,1,(u,v)=>{
 let U=mix(u0,u1,u),p=locate(Y+H,U,5*sin(u*pi)**.25)
 return [p.x,p.y+v*.69,p.z]
 })
 mesh(band,rail,mat(0x597482,{side:T.DoubleSide,transparent:true,opacity:.48,metalness:.58}))
 line(band,Array.from({length:80},(_,i)=>{let u=i/79,p=locate(Y+H,mix(u0,u1,u),5*sin(u*pi)**.25);return [p.x,p.y+.71,p.z]}),0xc0b7a1,.047)
 }
 let seam=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x717079,transparent:true,opacity:.46}));band.add(seam)
 }
 // Dense blue panel transitions around the ends of each ribbon of glass.
 if(k<5){
 let verts=[],cols=[]
 for(let [edge,sign] of [[edgeL,-1],[edgeL+.135-.009*k,1],[edgeR,1],[edgeR-.155+.011*k,-1]]){
 for(let r=0;r<9;r++)for(let j=0;j<19;j++){
 let v=(r+.5)/9
 if(rand()>.97-.047*j-.66*Math.abs(v-.48))continue
 const tint=C([0x17354a,0x326486,0x1b4762,0x4380a0,0x344d67,0x667889][Math.floor(rand()*6)])
 function tile(a,b){
 let h=(r+b)/9*(k===0?.58:.41),u=edge+sign*(j+.48*(r%2)+a+.25*(r%2?b:1-b))*.0028
 let t=1;while(profile[t][0]<h)t++
 let [f0,l0]=profile[t-1],[f1,l1]=profile[t],lip=mix(l0,l1,(h-f0)/(f1-f0))
 let y=Y+H*h,p=locate(y,u,lip),dir=row(y).getTangentAt(u)
 return [p.x+dir.z*.08,p.y,p.z-dir.x*.08]
 }
 const corners=[tile(0,0),tile(1,0),tile(0,1),tile(1,1)]
 for(let n of [0,2,1,1,2,3]){verts.push(...corners[n]);cols.push(...tint.toArray())}
 }}
 let m=new T.BufferGeometry()
 m.setAttribute('position',new T.Float32BufferAttribute(verts,3));m.setAttribute('color',new T.Float32BufferAttribute(cols,3));m.computeVertexNormals()
 addSkin(m,mat(0xffffff,{vertexColors:true,metalness:.55,roughness:.32,side:T.DoubleSide}))
 }
 if(ribs.length>ribStart)batch(band,cube,ribs.slice(ribStart))
 }
 const cap=surface(448,28,(u,v)=>{let p=locate(57,u);return [mix(p.x,12,v),57+1.1*sin(v*pi/2),p.z*(1-v)]})
 const crownPanel=addSkin(cap,mat(0xb0b4bc,{map:atlas,roughness:.49,metalness:.55,side:T.DoubleSide}))

 for(let side of [-1,1]){
 for(let j=0;j<4;j++){
 let curve=Array.from({length:56},(_,k)=>{let t=k/55;return [-160+t*118,.14,side*(9+2*j+24*(1-t)**3)]})
 line(g,curve,0x726c60,.076)
 }
 for(let k=0;k<17;k++){
 let x=-145+6*k,z=side*(12+23*(1-k/17)**3)
 box(g,0x454647,x,.5,z,.19,1,.19);box(g,flat(0xfff2c8),x,1,z,.18,.12,.18)
 }
 }
 let front=group(g,-30,0,0)
 for(let i=-11;i<=11;i++)if(Math.abs(i)>2)box(front,0x768791,0,8,1.85*i,.25,16,.13)
 for(let j=1;j<5;j++)box(front,0x9bacbd,0,3.8*j,0,.23,.15,42)
 let doors=pick(group(front),"entrance")
 for(let side of [-1,1]){
 box(doors,0x354454,0,2.9,side*5,.7,5.8,.42)
 box(doors,flat(0xfff6cd),-1,5.61,side*2.6,.6,.15,5.25)
 box(doors,0xa4b4bd,6,3,side*6,14,6,.7)
 }
 box(doors,0x42566b,5,6.3,0,14,1,13)
 box(doors,flat(0xe9eff9,{map:photo(10)}),19,6,0,.1,16,26)
 for(let j=0;j<7;j++)box(doors,flat(0xfff4d8),j*2,5.74,0,.12,.09,11)
 let walkers=group(g,-79,0,0);people(walkers,26,76,32)
 for(let n=0;n<5;n++){
 let road=outline(0,-.23-n*.016)
 line(g,road.getPoints(260).map(p=>[p.x,.052,p.z]),0x99a29e,.045)
 }
 let routes=group(g),paths=[line(routes,[[144,.4,101],[144,.4,68],[126,.4,35],[100,.4,14]],gold,.55),line(routes,[[-186,.5,12],[-126,.5,1],[-70,.5,0],[-33,.5,0]],cyan,.19)]
 let rim=outline(43.4,-.005);paths.push(line(routes,rim.getPoints(130).map(p=>[p.x,p.y+1,p.z]),cyan,.23))
 let skylight=group(band,18,58.14,0)
 box(skylight,glass,0,0,0,16,.65,61)
 for(let l of [-1,1]){box(skylight,0x5c6570,l*13,-.146,0,2.8,.33,57);for(let j=-14;j<=14;j++)box(skylight,0xd2d3d4,l*13,.07,j*2,2.91,.06,.14)}
 for(let i=-10;i<=10;i++)box(skylight,0x95a5ad,0,.28,i*3,16,.61,.27)

 // Illustrative massing only. The seven zones are not seven floors.
 const cuts=blocks.map(b=>group(b))
 for(let j=0;j<4;j++){
 const color=programs[j][0],y=[11.7,21.4,49.2,57][j]
 const edge=Array.from({length:N},(_,n)=>locate(y,n/N))
 if(j<3){
 const triangles=T.ShapeUtils.triangulateShape(edge.map(p=>new T.Vector2(p.x,p.z)),[])
 const geo=new T.BufferGeometry().setFromPoints(edge)
 geo.setIndex(triangles.flat());geo.computeVertexNormals()
 mesh(cuts[j],geo,mat(color,{side:T.DoubleSide,roughness:.62}))
 mesh(cuts[j+1],geo,mat(0x284256,{side:T.DoubleSide}))
 }
 const pts=edge.filter((p,k)=>k%4===0).map(p=>p.toArray())
 line(cuts[j],[...pts,pts[0]],flat(color),.42)

 }
 const crownPaint=crownPanel.material.clone()
 crownPaint.color.set(programs[3][0]);crownPaint.metalness=.18
 const context=group(g)
 for(const child of [...g.children])if(child!==skin&&child!==context)context.add(child)
 let wasSplit=false
 animate((i,t)=>{
 const split=i===27
 if(wasSplit!==split){
 context.visible=!split
 gl.shadowMap.needsUpdate=true
 wasSplit=split
 }
 if(split){
 sky.userData.horizon.visible=sky.visible=false;scene.background=C(0x102538);scene.fog.density=0
 }
 let open=split?smooth((t-.09)/.8):0
 blocks.forEach((obj,j)=>{
 obj.position.y=floorLift[j]*open
 cuts[j].visible=open>.01
 })
 })
 let grid=group(g)
 for(let k of [3,7,11,15,19]){let r=outline(2.45*k,-.005);line(grid,r.getPoints(120).map(p=>p.toArray()),0x2785ab,.16)}
 animate((i,t)=>{
 routes.visible=i===3||i===4||i===25;grid.visible=i===19&&t<.91
 paths.forEach((p,j)=>{p.visible=j===2&&i!==4||j===1&&i===4;p.reveal(t*1.6)});facades.forEach(([m,c])=>m.material=i===27&&m===crownPanel?crownPaint:i===19&&t<.81?white:c)
  if(i===19){tag("连续曲面",-56,35,43);tag("U 形开口",-47,10,-5)};if(i===4)tag('入口广场',-113,3,4)
 if(i===3)tag('城市侧   /   辨识 · 到达 · 地标',38,42,30)
 if(i===25)tag('行走 · 仰望 · 绕行',-60,39,-23)
 let n=i===24?smooth((t-.08)*1.55):0
 hemi.intensity=1.52-n*1.33;sun.intensity=2.92-n*2.77;sun.color.set(0xffecd3).lerp(C(0xff8750),n)
 sky.userData.horizon.material.opacity=.98*(1-n);sky.material.color.set(0xffffff).lerp(C(0x375183),n);scene.fog.color.set(0xa9cdef).lerp(C(0x182944),n);glass.emissive.set(0xffcf8b).multiplyScalar(n*.95)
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
 paving(g,225,'#bcb9b4');let stone=g.children.at(-1).material;stone.transparent=true;stone.opacity=.86;stone.roughness=.34;stone.depthWrite=false;people(crowd,32,38,68)
 const ribs=texture(2048,1024,c=>{
 c.fillStyle='#59667a';c.fillRect(0,0,2048,1024)
 for(let j=0;j<64;j++)for(let l=-1;l<34;l++){
 let x=l*64+(j%2)*32,y=j*16,f=sin(l*.27+j*.13)+cos(j*.16-l*.11),v=178+rand()*24-10
 c.fillStyle=rand()<.06*f+.47*Math.max(0,f-1.42)?['#58748a','#7c95a4','#486580','#78858c'][l%4+1===0?0:l%4]:'rgb('+v+','+(v+4)+','+(v+7)+')'
 c.fillRect(x,y,63.7,15.25);c.fillStyle='#ffffff36';c.fillRect(x,y,64,.85)
 }})
 ribs.repeat.set(2.6,1.68)
 const silver=mat(0xfffbef,{map:ribs,roughness:.4,metalness:.64,side:T.DoubleSide})
  const light=flat(0xfff4da),graphite=mat(0x1d2d3c),glass=mat(0xbbd9ed,{roughness:.12,metalness:.8,transparent:true,opacity:.36})
 const mullions=[]
 for(let side of [-1,1]){
 box(shell,0xb4a38e,side*27,3,0,4,6,110)
 function wall(z,y){
 let ceiling=4.6*(1-Math.sqrt(Math.max(0,1-clamp((y-32)/6)**2)))
 let swell=(.5+.5*cos((z*side-14)*.135))**2
 let amount=5.2*swell*smooth((y-6)/8)*smooth((39-y)/11)
 let setback=(1-smooth((y-11.6)/4.7))*(1-smooth((Math.abs(z)-9)/10))
 return side*mix(24.4-2.3*sin((y-5)/34*pi)-ceiling+sin(z*.1+y*.19)*1.3-amount,24.1,setback)
 }
 mesh(shell,surface(180,92,(u,v)=>[wall((u-.5)*110,5+v*33),5+v*33,(u-.5)*110]),silver)
 for(let h of [5,37.9]){
 let coords=Array.from({length:91},(_,j)=>[wall(110*j/90-55,h)-side*.1,h,110*j/90-55])
 line(shell,coords,h===5?0xffedd5:0x7c8992,h===5?.12:.033)
 }
 mesh(shell,surface(180,1,(u,v)=>[mix(wall((u-.5)*110,5),side*26,v),5,(u-.5)*110]),mat(0x27323a,{side:T.DoubleSide}))
  for(let z=-48;z<54;z+=12){pick(box(shell,graphite,side*24.7,2,z,1,4,6),'door');box(shell,light,side*24,4.1,z,.3,.12,6)}
 for(let j=0;j<2;j++){
 let z=side*(14-j*46),x=side*19,y=j?23:side>0?23:20.8
 // Wrap the suspended volume continuously around both returns.
 const frontZ=z-side*11
 const path=new T.CatmullRomCurve3([[27,-16],[21,-14],[15,-12],[11.8,-10.8],[10.95,-9],[10.95,0],[10.95,9],[11.8,10.8],[15,12],[21,14],[27,16]].map(([a,b])=>V(a*side,0,z+b)))
 let wrap=ribs.clone();wrap.repeat.set(1.3,.8)
 let arc=surface(120,46,(u,v)=>{let p=path.getPointAt(u);let fillet=.83*(1-Math.sqrt(Math.max(0,1-clamp((Math.abs(v-.5)-.47)/.03)**2)));return [p.x+side*fillet,y-9+v*18,p.z]})
 mesh(shell,arc,mat(0xf8f6ee,{map:wrap,side:T.DoubleSide,metalness:.56,roughness:.39}))
 for(const k of [-1,1]){
 mesh(shell,surface(100,2,(u,v)=>{let pt=path.getPointAt(u);return [mix(pt.x+.83*side,side*27,v),y+9*k,pt.z]}),mat(0x24232a,{side:T.DoubleSide,roughness:.62}))
 }
 let facing=mat(0x253443,{metalness:.61,roughness:.23})
 box(shell,facing,side*10.88,y,z,.13,16.5,18)
 for(let v of [-7.8,-2.6,2.6,7.8]){
 box(shell,0x1c2b34,side*10.71,y+v,z,.26,.29,18)
 box(shell,light,side*10.56,y+v-.12,z,.04,.036,18)
 }
 for(let n=-6;n<=6;n++)mullions.push([side*10.67,y,z+n*1.48,.22,16.4,.092,0x142733])
 box(shell,glass,side*10.57,y,z,.05,16.52,18)
 for(let k=-5;k<=5;k++){
 box(shell,light,side*17.6,y-9.045,z+k*1.78,10.8,.06,.068)
 box(shell,0x15242e,side*17.6,y-9.04,z+k*1.78+.22,10.8,.06,.13)
 }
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

 box(roof,flat(0xfffaf0),0,38.16,0,55,.2,112)
 for(let j=-17;j<=17;j++)box(roof,0xa09e94,0,38,j*3.2,17,.11,.065)
 for(let x=-3;x<=3;x++)box(roof,0x7a7a77,x*2.12,37.99,0,.068,.12,110)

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
 const ceiling=texture(512,512,c=>{c.fillStyle='#f3f2ec';c.fillRect(0,0,512,512);for(let i=0;i<512;i+=8){c.fillStyle='#899098';c.fillRect(i,0,2,512)}});ceiling.repeat.set(1,4)
 for(let side of [-1,1]){
 box(roof,mat(0xf6f4ed,{map:ceiling}),side*15,37.91,0,13,.1,109)
 box(roof,flat(0xffffff),side*8.4,37.85,0,.16,.12,109)
 }
 let balcony=group(shell)

 const edge=u=>{let a=u*Math.PI;return [3.85-2.18*sin(a),7+2.18*cos(a)]}
 const deck=mat(0x454246,{side:T.DoubleSide})
 for(let y of [9.03,9.445])mesh(balcony,surface(48,1,(u,v)=>{let [x,z]=edge(u);return [mix(x,25,v),y,z]}),deck)
 let rail=Array.from({length:41},(_,i)=>edge(i/40))
 rail=[[25,9.18],[5,9.18],...rail,[5,4.82],[16.9,4.82]]
 box(balcony,deck,-21,9.21,7.25,8.6,.45,3.9)
 box(balcony,glass,-16.7,9.97,7.25,.055,1.06,3.9)
 box(balcony,glass,-21,9.97,9.2,8.6,1.06,.055)
 box(balcony,light,-16.65,9,7.25,.09,.08,3.9)
 box(balcony,light,-21,9,9.2,8.6,.08,.09)
 box(balcony,graphite,-16.7,10.5,7.25,.09,.08,3.9)
 box(balcony,graphite,-21,10.5,9.2,8.6,.08,.09)
 for(let [y,r,c] of [[9.02,.048,0xfff2d5],[9.46,.06,0x756e62],[10.52,.045,0xe4d9c7]]){
 line(balcony,rail.map(([x,z])=>[x,y,z]),c,r)
 }
 for(let j=1;j<rail.length;j++){
 let [x,z]=rail[j-1],[a,b]=rail[j]
 for(let [m,y,h] of [[deck,9.23,.43],[glass,9.99,1.04]]){
 let panel=box(balcony,m,(x+a)/2,y,(z+b)/2,Math.hypot(x-a,z-b),h,.045);panel.rotation.y=Math.atan2(z-b,a-x)
 }
 }
 for(let j=4;j<=24;j+=2)box(balcony,0x66717c,j,10,9.18,.04,1.04,.04)
 for(let x of [6,10,14,18,22])box(balcony,light,x,9.01,7,.055,.02,2.95)
 for(let side of [-1,1]){
 for(let z=-48;z<54;z+=12){
 for(let n of [-2.8,-1.4,0,1.4,2.8])box(shell,0x263239,side*23.93,2,z+n,.07,4,.061)
 box(shell,0x161c23,side*23.9,4.39,z,.05,.75,6.3)
 }
 }
 const portal=group(shell)
 box(portal,flat(0xffffff,{map:photo(33)}),23.75,2,-24,.04,4,6)
 for(let z of [-27,-21])box(portal,flat(cyan),23.71,2,z,.09,4,.12)
 box(portal,flat(cyan),23.71,4,-24,.09,.11,6)
 const above=group(shell),accents=group(shell)
 line(above,[[4,10,12],[0,1.68,26]],cyan,.035)
 line(above,[[4,10,12],[-10,17,37]],gold,.035)
 for(let z of [3,25])beam(accents,flat(cyan),[11,14,z],[26,14,z],.15)
 beam(accents,flat(cyan),[11,14,3],[11,14,25],.15)
 beam(accents,flat(cyan),[-11,14,21],[-11,14,43],.15)
 const reflections=group(g)
 const inversions=shell.clone()
 reflections.add(inversions);inversions.children[shell.children.indexOf(portal)].visible=false
 reflections.scale.y=-1
 const glow=put(shell,new T.PointLight(0xffdfbc,360,48),0,9,-10)
 put(shell,new T.PointLight(0xdfefff,900,80),0,31,0)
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
 let reveal=mesh(lamps,surface(128,1,(u,v)=>[k*(23.65+v*1.45),4.85+v*.15,110*(u-.5)]),flat(0xffe3ad,{side:T.DoubleSide}))
 box(lamps,flat(0xffedc8),k*23.71,4.79,0,.1,.27,109)
  }
 animate((i,t)=>{
 let lift=i===15?smooth((t-.06)/.76):i===14?1-smooth((t-.16)/.47):1
 rig.position.y=5+33*lift
 let explode=i===14?sin(pi*smooth((t-.59)/.41)):0
 parts.forEach((m,k)=>m.position.x=explode*(k%2?12:-12))
 let engineering=(i===14&&t>.14)||(i===15)
 rig.visible=engineering;reflections.visible=shell.visible=roof.visible=!engineering;stone.opacity=engineering?1:.86;posts.visible=engineering;crowd.visible=!engineering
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
paths[1]=[[-245,182,301],[-155,135,281],[-112,112,272],[0,22,0],54]
paths[25]=[[-112,112,272],[-161,68,214],[-200,44,145],[0,22,0],54]
paths[26]=[[-200,44,145],[-211,32,60],[[0,22,0],[-55,16,12]],54]
paths[27]=[[-485,185,115],[-888,291,137],[[-16,22,0],[0,101,0]],21]
paths[2]=[[-180,131,46],[-56,158,262],[104,162,260],[0,15,0],60]
paths[28]=[[104,162,260],[243,197,154],[55,14,0],60]
paths[3]=[[243,197,154],[179,103,213],[39,49,222],[[55,14,0],[56,16,23],[0,20,0]],60]
paths[4]=[[39,49,222],[-113,66,169],[-179,76,20],[-145,69,-65],[-97,61,-71],[[0,20,0],[-30,20,0],[-53,18,0],[-75,18,2],[-90,16,7]],40]
paths[5]=[[-97,61,-71],[-116,53,-8],[-107,38,67],[-63,19,91],[[-90,16,7],[-62,20,26],[-48,22,37],[-45,22,54]],40]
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
 if(active!==key){gl.shadowMap.needsUpdate=true;active=key}sky.userData.horizon.visible=sky.visible=key==='outside';scene.background=C(key==='hall'?0xeaf5ff:0x122236);scene.fog.density=sky.visible?.00115:key==='hall'?.003:0
 hemi.intensity=key==='hall'?1.68:1.58;sun.intensity=key==='hall'?.84:2.15;sun.color.set(0xfff3e7)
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
 if(i===4)fov=60-20*s
 if(i===5)fov=40+12*s
 let w=stageW(),h=innerHeight
 if(i===27&&w/h<1.5)fov=21*Math.min(2.8,1.48/(w/h))-Math.max(0,1.5-w/h)*30
 world.style.filter=key==='outside'&&i!==9?'saturate(1.12) contrast(1.095) brightness(1.045)':key==='hall'?'saturate(1.13) contrast(1.07) brightness(1.055)':i===9?'brightness('+(1+.78*Math.exp(-(((t-.70)*33)**2)))+')':'none' 
 camera.position.copy(pos);camera.up.set(0,1,0)
 camera.aspect=w/h;camera.fov=Math.min(110,fov+Math.max(0,1.5-w/h)*30)
 camera.lookAt(look);camera.rotateOnWorldAxis(V(0,1,0),dx);camera.rotateX(dy)
 let side=0; adjustView(i,t,key)
 camera.setViewOffset(w,h,i===1&&w>920?-w*.125:i===27?-w*.008:0,h*(i===7?.066:i===11?.015:i===14||i===15?.025:.064),w,h);camera.updateProjectionMatrix()
 if([5,6,8,16,17].includes(i)&&gl.extensions.has("EXT_color_buffer_float"))focusPass(i,pos.distanceTo(look))
 else gl.render(scene,camera)
 if(i===27)programLabels(t,w,h)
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
