const id=k=>document.getElementById(k),$=k=>document.querySelector(k),main=$('main'),dialog=$('dialog')
const pad=i=>String(i).padStart(2,'0'),img=i=>'assets/'+i+'.jpg'
const pathsUI={map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15',book:'M3 4h5q4 0 4 3 0-3 4-3h5v15h-5q-4 0-4 2 0-2-4-2H3zM12 7v14',menu:'M2 6h20M2 12h20M2 18h14',full:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',close:'M5 5l14 14M19 5 5 19',back:'M20 12H4m7-7-7 7 7 7'}
for(let el of document.querySelectorAll('[data-i]')){
 el.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+pathsUI[el.dataset.i]+'"/></svg>')
 el.setAttribute('aria-label',el.title)
}
let shot=0,step=0,substep=0,photoNo=0,drawerWidth=0,lastGroup='',zoom=1,offsetX=0,offsetY=0,progress=1,job=null,dirty=true,failed=false,drag=null,previous=null,stack=[],pin=null,frameTime=0
let tileX=0,tileY=0,pull=0,sample=-1,spin=[[0,0],[0,0],[0,0]],role=-1,zone=-1,lesson=-1,phase=0,local=0,pic=0,captionKey='',prevOpacity=0
const stageW=()=>innerWidth-(innerWidth>900?drawerWidth:0)
function state(){return {step,dx,dy,zoom,offsetX,offsetY,photoNo}}
function restore(s){
 job=previous=null;drag=null;progress=1
 ;({step,dx,dy,zoom,offsetX,offsetY,photoNo}=s)
 dirty=true;id('veil').style.opacity=0;refresh()
}
function back(){if(stack.length)restore(stack.pop())}
function refresh(){
 main.dataset.place=tour[step][0];main.dataset.stop=step
 id('back').hidden=!stack.length
 id('pins').replaceChildren();pin=null
 if(step<30){
 pin=document.createElement('button');pin.className='way';pin.disabled=true
 pin.innerHTML='<span>'+tour[step][4]+'</span><i aria-hidden="true"></i>'
 pin.onclick=forward;id('pins').append(pin)
 }
}
function start(n,save=true){
 if(n<0||n>30)return
 dialog.close()
 if(save&&step!==n)stack.push(state())
 let was=step
 if(gl&&!pic&&!failed){
 let c=id('veil');c.width=world.width;c.height=world.height;c.getContext('2d').drawImage(world,0,0)
 }
 previous={was,view:gl?camera.quaternion.clone():null,pos:gl?camera.position.clone():null,pic,zoom}
 let blend=!!job||route.indexOf(was)+1!==route.indexOf(n)||[4,5,10,12,13,15,21,22,23,25,27,28,30].includes(n)
 step=n;progress=0;zoom=1;dx=dy=offsetX=offsetY=photoNo=substep=0;drag=null
 job={len:failed?550:tour[n][1]*1000,begin:performance.now(),blend,was}
 refresh();dirty=true
}
function finish(){progress=1;job=null;previous=null;id('veil').style.opacity=0;dirty=true}
function forward(){if(step<30)start(route[route.indexOf(step)+1])}
function adjustView(i,t,key){
 if(step===1||step===2){
 const focus=V(0,22,0),delta=camera.position.clone().sub(focus),r=delta.length()/zoom
 let a=Math.atan2(delta.x,delta.z)-dx*1.42,b=T.MathUtils.clamp(Math.asin(delta.y/delta.length())+dy,.16,1.32)
 camera.position.set(sin(a)*cos(b)*r,22+sin(b)*r,cos(a)*cos(b)*r);camera.lookAt(focus)
 }else camera.fov/=zoom
 if(job&&!job.blend&&previous?.view&&!previous.pic){
 let left=1-smooth(progress*3.5)
 camera.quaternion.slerp(previous.view,left)
 camera.position.lerp(previous.pos,left)
 }
}
const phaseAt=(p,n)=>Math.min(n-1,Math.floor(p*n))
function chain(words,k){return '<div class="chain">'+words.map((a,j)=>'<b class="'+(j<=k?'on':'')+'">'+a+'</b>').join('')+'</div>'}
function frame(p){
 let [i,,title,desc]=tour[step],u=p,photoId=0,opacity=0,sub='',fact='',cut=0
 const imageLayer=(n,a=1)=>{photoId=n;opacity=clamp(a)}
 const textPhase=(text,k)=>{sub=text[k][0]}
 shot=step;phase=0;local=p;zone=role=sample=lesson=-1;substep=0;pull=0
 if(!step){imageLayer(2);sub='深圳科学技术馆建筑设计 Case Study'}
 if(step===1){fact='<div class="area">12.83 <small>万㎡</small></div><p>总建筑面积约　 /　科学传播 · 科技休闲 · 活动交流 · 创新培育 · 城市宣传</p>'}
 if(step===4)sub='建设阶段 · 楼层拆解示意'
 if(step===6)sub='光明大道　 /　光辉大道　 ·　区位示意'


 if(step===9||step===10)fact='<div class="area">95,888 <small>块</small></div><p>不锈钢面板　 /　接近百种曲率</p>'
 if(step===10){
 phase=p<.18?0:p<.33?1:p<.66?2:p<.85?3:4
 if(p<.33){i=6;u=p/.33;pull=2.5*smooth((p-.12)/.18)}
 else if(p<.66){
 i=7;u=(p-.33)/.33;sample=phaseAt(u,3)
 spin=spin.map((_,k)=>[.33+sin(u*6.28+k*.52)*.86,-.36+.34*cos(u*6.28)])
 fact=''
 }else if(p<.85){i=8;u=(p-.66)/.19;pull=2.5*(1-smooth(u))}
 else{i=5;u=1-.6*smooth((p-.85)/.15)}
 cut=Math.max(...[.33,.66,.85].map(q=>clamp(1-Math.abs(p-q)/.022)))
 sub=['面板分割','沿法向分离','平板、单曲板与双曲板','重新组合','像素渐变与带形窗'][phase]
 }
 
 if(step===12){u=p;imageLayer(10,smooth((p-.67)/.26))}
 if(step===13){
 phase=p<.2?0:p<.38?1:p<.55?2:p<.73?3:4
 zone=phase-1;u=clamp(p*1.64)
 if(p<.91)textPhase(zoneWords,phase)
 else zone=-1
 }
 if(step===15){shot=p<.54?14:15;u=shot===14?p/.54:(p-.54)/.46;imageLayer(10,1-smooth(p/.29))}

 if(step===16){
 phase=phaseAt(p,4);role=phase;local=clamp(p*4-phase)
 if(p<.96)textPhase(phaseWords,phase)
 
 if(p===1)role=-1
 }
 if(step===17)sub='青色 · 展厅　 /　琥珀色 · 上层　 /　白色 · 返回'
 if(step===19){shot=p<.72?18:19;u=shot===18?p/.72:(p-.72)/.28;sub='上层连廊　 /　跨层视线'}
 if(step===20){
 i=p<.44?14:15;u=p<.44?p/.44:(p-.44)/.56
 sub=p<.21?'剖开屋盖':p<.44?'分区拼装':p<.89?'整体提升':'桁架就位'
 }
 if(step===21){
 i=p<5/6?16:17;u=p<5/6?p*1.2:(p-5/6)*6
 phase=phaseAt(p,6);sub=p===1?'毫米级精度控制':digital[phase][0]
 fact=chain(['参数模型','结构分析','面板加工','RFID 追踪','机器人定位','三维扫描'],phase)
 }
 if(step===22){
 substep=phaseAt(p,4);local=p*4-substep
 u=p
 fact=chain(['至上主义影响','解构主义','流体建筑','参数化主义'],substep)
 sub=p===1?'理论主张 · 参数化主义　 /　工程方法 · 参数化设计':mind[substep][1]
 }
 if(step===25){
 i=11;shot=p<.61?24:25;u=shot===24?p/.61:(p-.61)/.39
 imageLayer(33,smooth((p-.68)/.31));sub='展陈实景　 /　数字与通信'
 }
 if(step===26){
 imageLayer(33);fact=chain(['好奇','互动','交流','记忆'],phaseAt(p,4))
 sub='数字与通信展区'
 }
 if(step===27){imageLayer(21);fact=review}
 if(step===28){
 imageLayer(10)
 fact='<div class="asks">'+questions.map(([a,b],j)=>'<div><b>'+a+'</b><span>'+b+'</span></div>').join('')+'</div>'
 }
 if(step===30){
 i=p<.37?23:24;u=i===23?p/.37:(p-.37)/.63
 cut=1-smooth(Math.abs(p-.37)/.068)
 imageLayer(1,smooth((p-.66)/.28))
 sub=p<.54?'打开边界之后，关系是否真正建立？':mainText.join('　 /　')
 }
 if(failed)imageLayer(gallery()[0])
 const copy=id('copy')
 if(captionKey!==step){
 captionKey=step
 copy.className=step===0||step===30?'intro':''
 copy.innerHTML='<small><span></span></small><h1>'+title+'</h1><p>'+desc+'</p>'
 if(step===0)copy.insertAdjacentHTML('beforeend','<div class="authors">许露丹<span>·</span>张岩</div>')
 if(step===30)copy.insertAdjacentHTML('beforeend','<div class="roles"><div><b>许露丹</b>收集资料、汇报展示制作</div><div><b>张岩</b>收集资料、汇报演讲</div></div>')
 }
 id('paper').classList.toggle('show',step===22&&substep===3||step===23)
 const cue=step===30?sub:pathInfo(step)+(sub?'　 /　'+sub:'')
 const label=copy.querySelector('small span')
 if(label.textContent!==cue)label.textContent=cue
 copy.classList.toggle('preclose',step===30&&p<.77)
 if(id('facts').innerHTML!==fact)id('facts').innerHTML=fact
 syncDrawer()
 let fading=job&&job.blend?1-smooth(p*job.len/440):0
 id('veil').style.opacity=previous?.pic?0:fading
 if(fading&&previous?.pic&&opacity===0){photoId=previous.pic;opacity=fading}
 if(gl&&!failed&&opacity<1)render(i,u)
 else marks.replaceChildren()
 pic=opacity>=.98?photoId:0
 if(photoId&&id('photo').dataset.n!==String(photoId)){
 id('photo').style.backgroundImage='url('+img(photoId)+')';id('photo').dataset.n=photoId
 }
 id('photo').style.opacity=opacity
 id('photo').style.transform='translate('+offsetX*100+'%,'+offsetY*100+'%) scale('+(1.025+.045*(1-p)+2*Math.abs(offsetX)+2*Math.abs(offsetY))+')'
 id('blink').style.opacity=cut*.92
 place()
 if(pin&&!job&&!pin.dataset.pending)showWhenReady(pin,pic)
}
const pageLoaded=document.readyState==='complete'?Promise.resolve():new Promise(resolve=>window.addEventListener('load',resolve,{once:true}))
async function showWhenReady(button,photoId){
 button.dataset.pending='1'
 await pageLoaded
 if(photoId){
 const photo=new Image()
 photo.src=img(photoId)
 await photo.decode().catch(()=>{})
 }
 await document.fonts.ready
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
 if(button!==pin||job)return
 button.classList.add('ready')
 setTimeout(()=>{if(button===pin&&!job)button.disabled=false},220)
 }))
}
// Each stop uses the same screen anchor throughout the shot, including the final hold.
const waypoints={
 0:[.59,.52],1:[.71,.53],2:[.69,.63],3:[.58,.49],4:[.81,.85],
 5:[.77,.59],6:[.67,.60],7:[.38,.59],8:[.66,.52],9:[.60,.57],
 10:[.59,.59],12:[.56,.59],13:[.84,.60],15:[.62,.58],16:[.74,.53],
 17:[.74,.61],19:[.58,.31],20:[.72,.59],21:[.69,.57],22:[.78,.53],
 23:[.56,.56],25:[.60,.57],26:[.75,.64],27:[.76,.56],28:[.74,.64]
}
function place(){
 let w=stageW(),h=innerHeight,occupied=[]
 if(pin){
 const [x,y]=waypoints[step],pw=pin.offsetWidth,ph=pin.offsetHeight
 const px=Math.round(Math.max(12,Math.min(w-pw-38,w*x-pw/2)))
 const py=Math.round(Math.max(58,Math.min(h-ph-70,h*y-ph+18)))
 pin.style.left=px+'px';pin.style.top=py+'px'
 occupied.push([px,py,px+pw,py+ph])
 }
 for(let el of marks.children){
 let a=el.offsetWidth/2,b=el.offsetHeight,x=parseFloat(el.style.left),y=parseFloat(el.style.top)
 for(let [l,t,r,d] of occupied)if(x+a>l-8&&x-a<r+8&&y>t-8&&y-b<d+8)y=t-b-12>h*.115?t-12:d+b+10
 el.style.top=y+'px';occupied.push([x-a,y-b,x+a,y])
 }
}
function tick(now){
 if(job&&!dialog.open){
 if(!job.started){job.started=now;job.clock=0}
 job.clock+=Math.min(180,Math.max(0,now-Math.max(frameTime,job.started)))
 progress=clamp(job.clock/job.len);dirty=true
 if(progress>=1)finish()
 }
 if(dirty){dirty=false;frame(progress)}
 frameTime=now;requestAnimationFrame(tick)
}

function popup(title,body){
 $('dialog strong').textContent=title;$('section').innerHTML=body
 if(!dialog.open)dialog.showModal()
 $('section').scrollTop=0
}
function photoView(n){popup(photos[n],'<img onclick="this.classList.toggle(\'zoom\')" src="'+img(n)+'" alt="'+photos[n]+'"><p>'+captions(n)+'</p>')}
function library(){
 const books=['楼层说明依据　深圳市建筑工务署文体和水务工程管理中心、中建二局华南分公司、重庆赛迪工程咨询有限公司，深圳科技馆（新馆）建筑工程 BIM 申报材料，第 4 页。拆解动画为课程自绘，展示建设阶段的主要用途，不作现行参观导览。','Hadid, Z. (2004). Pritzker Architecture Prize Acceptance Speech.','Tzortzi, K. (2015). The museum and the city. City, Culture and Society, 6(4), 109–115.','Choi, Y. K. (1999). Environment and Planning B, 26(2), 241–250.','Peponis, J. et al. (2004). Environment and Planning B, 31(3), 453–473.','Wortmann, T. & Tunçer, B. (2017). Design Studies, 52, 173–197.','Schumacher, P. (2009). Parametricism. Architectural Design, 79(4), 14–23.','Mortensen, M. F. (2011). International Journal of Science Education, 33(4), 517–545.','Mohd Nawi, N. F. et al. (2016). Procedia – Social and Behavioral Sciences, 222, 235–243.']
 popup('实景、图纸与文献','<div class="grid">'+photos.slice(1).map((x,j)=>'<figure onclick="photoView('+(j+1)+')"><img src="'+img(j+1)+'" alt="'+x+'"><figcaption>'+x+'</figcaption></figure>').join('')+'</div><h3>项目与作品</h3>'+references.concat(conceptRefs).map(([name,url])=>'<a href="'+url+'" target="_blank" rel="noopener">'+name+' ↗</a><br>').join('')+'<h3>参考文献</h3>'+books.map(x=>'<p>'+x+'</p>').join('')+'<p>模型、动线、分析色彩与点云为教学示意。施工照片记录建设现场，提升过程以三维动画演示。</p>')
}
function directory(){
 popup('空间目录',starts.map((n,k)=>'<details '+(pathInfo(step)===chapters4[k]?'open':'')+'><summary>'+pad(k+1)+'　'+chapters4[k]+'</summary>'+route.filter(v=>v>=n&&v<(starts[k+1]??31)).map(v=>'<button class="place" onclick="start('+v+')"><i>'+pad(route.indexOf(v))+'</i>'+tour[v][2]+'</button>').join('')+'</details>').join(''))
}
function reset(){dx=dy=offsetX=offsetY=0;zoom=1;dirty=true}
const controls={menu:directory,library,map:()=>photoView(9),full:()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen(),close:()=>dialog.close(),back}
for(let [k,fn] of Object.entries(controls))id(k).onclick=fn
window.onkeydown=e=>{
 if(dialog.open||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
 let k=e.key.toLowerCase(),fn={arrowright:forward,arrowleft:back,escape:reset,r:()=>{if(step)start(step,false)},c:directory,m:controls.map,f:controls.full,g:()=>widthDrawer(drawerWidth?0:innerWidth*.34)}[k]
 if(fn){e.preventDefault();fn()}
}
world.onpointerdown=e=>{if(!job){world.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,dx,dy,offsetX,offsetY]}}
world.onpointermove=e=>{
 if(!drag)return
 let x=e.clientX-drag[0],y=e.clientY-drag[1]
 if(pic){offsetX=T.MathUtils.clamp(drag[4]+x/stageW(),-.105,.105);offsetY=T.MathUtils.clamp(drag[5]+y/innerHeight,-.09,.09)}
 else{dx=drag[2]+x*.0031;dy=T.MathUtils.clamp(drag[3]+y*.0025,-1.1,1.1)}
 dirty=true
}
world.onlostpointercapture=()=>drag=null
world.ondblclick=reset
world.onwheel=e=>{if(job||pic)return;zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.0007),.82,1.42);dirty=true}
window.onresize=()=>{widthDrawer(drawerWidth);dirty=true}
try{init();resize()}catch(e){failed=true;console.warn(e)}
mountDrawer();refresh();requestAnimationFrame(tick)

