const id=s=>document.getElementById(s),$=s=>document.querySelector(s),main=$('main'),dialog=$('dialog')
const icons={map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15',book:'M3 4h5q4 0 4 3 0-3 4-3h5v15h-5q-4 0-4 2 0-2-4-2H3zM12 7v14',menu:'M2 6h20M2 12h20M2 18h14',full:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',hand:'M8 11V5a1.5 1.5 0 013 0v6-8a1.5 1.5 0 013 0v8-6a1.5 1.5 0 013 0v7-4a1.5 1.5 0 013 0v7q0 7-7 7-4 0-6-3L2 12q1-2 3-1l3 3z',close:'M5 5l14 14M19 5 5 19',back:'M20 12H4m7-7-7 7 7 7',plus:'M4 12h16M12 4v16'}
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
for(let b of document.querySelectorAll('[data-i]')){b.innerHTML=svg(b.dataset.i)+b.innerHTML;b.setAttribute('aria-label',b.title)}
const pad=i=>String(i).padStart(2,'0'),img=i=>'assets/'+i+'.jpg'
let index=0,t=1,job=null,dirty=true,drag=null,failed=false,substep=0,zone=-1,lesson=-1,sample=-1,spin=[[.26,-.21],[.39,-.32],[-.51,-.3]],tileX=0,tileY=0,pull=0,question=-1,chosen=false,prior=null,zoom=1,lastCamera,historyStack=[],anchors=[],picture=0,offsetX=0,offsetY=0,oldFrame=0,frame=0
const ray=new T.Raycaster()
try{init();resize()}catch(e){failed=true;console.warn(e)}
function actionAt(e){
 if(job||picture||!gl)return
 ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera)
 let hits=ray.intersectObjects(targets,true)
 for(let hit of hits){
 let o=hit.object,act
 while(o&&o.visible){act=act||o.userData.act;o=o.parent}
 if(o||!act)continue
 if(act==='skin')return [1,2].includes(index)?3:index===5?6:5
 if(act==='entrance')return 9
 if(act==='door')return 20
 if(act==='stairs')return 13
 if(act==='roof'||act==='rig')return index===14?15:index===15?16:14
 if(act.startsWith('tile:'))return index===16?'process':index===17?18:act
 if(act==='orb')return index===20?21:22
 return act
 }
}
function adjustView(i,u,key){
 if(job&&job.route&&prior&&prior.key===key&&![9,23].includes(i)&&!(i===14&&job.blend)){
 let f=smooth(job.p),dest=camera.position.clone(),a=prior.pos
 if(key==='outside'&&![9,24].includes(i)){
 let theta=Math.atan2(a.x,a.z),delta=Math.atan2(dest.x,dest.z)-theta
 if(delta>Math.PI)delta-=2*Math.PI;if(delta< -Math.PI)delta+=2*Math.PI
 let r=mix(Math.hypot(a.x,a.z),Math.hypot(dest.x,dest.z),f)
 camera.position.set(sin(theta+delta*f)*r,mix(a.y,dest.y,f),cos(theta+delta*f)*r)
 }else camera.position.lerp(a,1-smooth(job.p*(i===13?6:2.7)))
 camera.quaternion.slerp(prior.q,1-smooth(job.p*2.85))
 camera.fov=mix(prior.fov,camera.fov,smooth(job.p*2.6))
 }
 camera.fov/=zoom
}
function capture(){
 let c=id('veil');c.width=world.width;c.height=world.height
 if(!picture&&!failed)c.getContext('2d').drawImage(world,0,0)
 return !picture&&!failed
}
function go(n,save=true,instant=false){
 if(n<0||n>24)return
 dialog.close()
 let was=index,from=picture
 if(save&&was!==n)historyStack.push([was,substep,question])
 let key=n===9?'outside':sceneKeys[n]
 let blend=(!gl||active!==key||[0,7,9,14,23,24].includes(n)||[7,15].includes(was))&&capture()
 prior=lastCamera
 index=n;tileX=tileY=0;sample=zone=lesson=-1
 substep=0;chosen=false;drag=null
 dx=dy=offsetX=offsetY=0;zoom=1
 picture=failed?shots[n][5]:n===0?2:0
 if(picture)id('photo').style.backgroundImage='url('+img(picture)+')'
 let end=n===16?processSteps[0][2]:n===18?0:1
 let len=instant||failed?0:durations[n]*1000
 if(n===6||n===7)pull=0
 let oldPull=pull;if(n!==6&&n!==8)pull=0
 job={p:0,route:true,begin:performance.now(),len,blend,from,update(p){
 t=end*p
 if(n===8)pull=(oldPull||2.2)*(1-smooth(p*1.65))
 if(n===24&&p>.74){picture=1;id('photo').style.backgroundImage='url('+img(1)+')'}
 }}
 main.classList.add('moving');id('pins').replaceChildren();anchors=[]
 if(!len)finish()
 dirty=true
}
function finish(){
 job.update(1);job=null;prior=null
 main.classList.remove('moving');id('veil').style.opacity=0
 id('photo').style.opacity=picture?1:0
 compose();dirty=true
}
function tween(len,fn){job={begin:performance.now(),len,update:p=>fn(smooth(p)),p:0};dirty=true}
function act(a){
 if(job)return
 if(typeof a==='number'){if(a!==questions[question]?.[2])question=-1;go(a);return}
 if(a==='read')return readMore()
 if(a==='tile'||a.startsWith('tile:')){
 if(index!==6)return go(6)
 let [x,y]=a==='tile'?[tileX,tileY]:a.slice(5).split(',').map(Number)
 let old=pull,same=x===tileX&&y===tileY
 let start=()=>{tileX=x;tileY=y;tween(850,u=>pull=u)}
 if(old>.5){tween(620,u=>pull=1-u);if(!same)job.then=start}else start()
 return
 }
 if(/^s\d/.test(a)){sample=Number(a[1]);let k=sample,old=spin[k][0];tween(820,f=>spin[k][0]=old+f*1.22);return}
 if(/^z\d/.test(a)){zone=+a[1];compose();dirty=true;return}
 if(/^l\d/.test(a)){lesson=+a[1];let old=t;tween(1300,p=>t=old+p*.44);return}
 if(/^q\d/.test(a)){question=+a[1];go(questions[question][2]);return}
 if(a==='process'||a==='mind'||/^p\d/.test(a)){
 let step=a[0]==='p'&&a!=='process'?+a[1]:substep+1
 let vals=index===16?processSteps.map(v=>v[2]):[0,.35,.68,1]
 if(step>=vals.length)return go(index+1)
 substep=step;let before=t;tween(index===16?1800:1500,p=>t=mix(before,vals[step],p));return
 }
 if(a==='scan')go(17,false)
}
function compose(){
 let i=index,ch=shots[i][0];main.dataset.place=i;let [title,desc]=stops[i],sub=['光明科学城','城市与公园','材料与建构','空间组织','空间与身体','设计与建造','意味与思潮','公众与知识','再次回望建筑'][ch]+'　 /　'+['SITE','INTERFACES','ENVELOPE','PLAN','ATRIUM','ASSEMBLY','IDEAS','LEARNING','RETURN'][ch],opts=[],spots=links[i].map(x=>x.slice())
 const opt=(name,a,on=false)=>opts.push([name,a,on])
 if(!i){title=shots[0][3];sub='深圳 · 光明科学城　　 GUANGMING SCIENCE CITY'}
 if(i===24)sub='城市与公园　 /　空间与身体　 /　设计与建造　 /　公众与知识'
 if(i===6){if(pull>.5){title='构件与曲面';desc='选中的板块沿法向移出。选择其他板块继续观察，或比较三种曲率。';spots[0]=['板块复位','tile',tileX*1.8+.8*sin(tileX*.342),tileY*.91+.7*sin(tileY*.382),4.85]}opt('三种板型 ↗',7);opt('拼合表皮',8)}
 if(i===7){if(sample>=0){title=['平板','单曲板','双曲板'][sample];desc=['两个方向均为直线。','沿一个方向弯曲，另一个方向保持直线。','在两个方向都有曲率。'][sample]+'拖动面板旋转观察。'}opt('重新组合 ↗',8)}
 if(i===8)opt('前往入口 ↗',9)
 if(i===9)opt('首层分析',10)
 if(i===10){if(zone>=0)[title,desc]=regions[zone];opt('恢复中庭 ↗',11)}
 if(i===11)opt('首层分析',10)
 if(i===13)opt('展厅入口',20)
 if(i===15)opt('返回拼装位置',14)
 if(i===16){[title,desc]=processSteps[substep];sub='数字建造　 /　构件数据';spots[0]=[[ '分析网格','加工面板','读取编号','安装定位','扫描复核'][substep],'process',0,0,substep===2||substep===3?4.6:2];processSteps.forEach(([a],k)=>opt(a,'p'+k,k===substep))}
 if(i===18){[title,sub,desc]=mind[substep];mind.forEach(([a],k)=>opt(a,'p'+k,k===substep));spots[0][0]=mind[substep+1]?.[0]||'回到科技馆';opt('科技馆实践 ↗',19)}
 if(i===20||i===21){if(lesson>=0)[title,desc]=learning[lesson];if(i===21)opt('公共性四问',22)}
 if(i===22)questions.forEach(([a],k)=>opt(a,'q'+k))
 if(question>=0&&i===questions[question][2]){[title,desc]=questions[question];sub='公共性检验　 /　'+stops[i][0];opt('回到四问 ↗',22)}
 if(failed){spots=[['下一处',i===24?0:i+1,.5,.5]];sub='静态图览　 /　WebGL 不可用'}
 id('back').style.display=historyStack.length?'':'none'
 id('copy').className=i===0||i===24?'intro':''
 id('copy').innerHTML='<small>'+sub+'</small><h1>'+title+'</h1><p>'+desc+'</p>'+(i&&i!==24?'<button onclick="readMore()">'+svg('plus')+' 图文与讲稿</button>':'')
 id('choices').replaceChildren()
 opts.forEach(([label,a,on])=>{let el=document.createElement('button');el.textContent=label;el.onclick=()=>act(a);if(on)el.className='picked';id('choices').append(el)})
 id('pins').replaceChildren()
 anchors=spots.map(([name,a,x,y,z,type],k)=>{
 let el=document.createElement('button')
 el.className='pin '+(!k||[7,10].includes(i)?'guide ':'')+(type||'')
 el.innerHTML='<b class="dot" style="animation-delay:-'+k*.6+'s"></b><em>'+name+'</em>'
 el.setAttribute('aria-label',name)
 let pinDrag=null,moved=false
 if(i===7){
 el.onpointerdown=e=>{if(job)return;moved=false;pinDrag=[e.clientX,e.clientY,...spin[k]];el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{
 if(!pinDrag)return
 let [x0,y0,a0,b0]=pinDrag,x=e.clientX-x0,y=e.clientY-y0
 if(Math.hypot(x,y)<4&&!moved)return
 moved=true;sample=k;spin[k]=[a0+x*.012,b0+y*.012];dirty=true
 }
 el.onlostpointercapture=()=>{pinDrag=null;if(moved){compose();dirty=true}}
 }
 el.onclick=()=>{if(!moved)act(a)}
 id('pins').append(el)
 return {el,x,y,z,a}
 })
}
function place(){
 let w=innerWidth,h=innerHeight,rect=id('photo').getBoundingClientRect()
 let occ=[]
 for(let {el,x,y,z,a} of anchors){
 let px,py,visible=true
 if(picture){
 let ar=picture===2?1147/860:4/3,W=Math.max(w,h*ar),H=W/ar
 px=rect.left+(W*x-(W-w)*.5)*rect.width/w;py=rect.top+(H*y-(H-h)*.69)*rect.height/h
 }else{
 let vec=V(x,y,z).project(camera);visible=Math.abs(vec.z)<=1
 px=(vec.x+1)*w/2;py=(1-vec.y)*h/2
 }
 if(w<850&&visible&&!drag&&dx===0&&dy===0&&zoom===1){
 let clamped=Math.max(29,Math.min(w-29,px))
 if(Math.abs(px-clamped)>4){el.classList.add('edge');el.style.setProperty('--dir',px>w/2?'45deg':'-135deg')}else el.classList.remove('edge')
 px=clamped;py=Math.max(104,Math.min(h-108,py))
 for(let o of occ)if(Math.abs(px-o.px)<53&&Math.abs(py-o.py)<55)py=o.py+76
 }else el.classList.remove('edge')
 visible=visible&&px>17&&px<w-17&&py>66&&py<h-28
 el.style.display=visible?'':'none'
 el.style.left=px+'px';el.style.top=py+'px'
 let em=el.lastElementChild
 em.style.marginLeft=2*Math.max(0,85-px)-2*Math.max(0,px-w+85)+'px'
 if(visible)occ.push({px,py})
 el.classList.toggle('below',py<145);if(py<145){em.style.top='49px';em.style.bottom='auto'}else{em.style.top='';em.style.bottom=''}
 }
 id('reset').querySelector('svg').style.transform='rotate('+(-dx*57)+'deg)'
}
function tick(now){
 if(job){
 if(frame&&now-frame>110)job.begin+=Math.max(0,now-Math.max(job.begin,frame)-110)
 let j=job,p=j.p=j.len?clamp((now-j.begin)/j.len):1
 j.update(p)
 if(j.route){
 id('veil').style.opacity=j.blend?1-smooth(p*j.len/800):0
 id('photo').style.opacity=index===24?smooth((p-.74)/.26):picture?smooth(p*2):j.from?1-smooth(p*2.45):0
 }
 if(p>=1){finish();if(j.then)j.then()}
 dirty=true
 }
 if(dirty){
 dirty=false
 if(!failed&&index!==0&&!(picture&&index===24&&!job)){
 render(index,t)
 lastCamera={key:active,pos:camera.position.clone(),q:camera.quaternion.clone(),fov:camera.fov}
 }else marks.replaceChildren()
 let sc=picture?(1.033+Math.abs(offsetX)*2+Math.abs(offsetY)*2):1
 id('photo').style.transform='translate('+offsetX*100+'%,'+offsetY*100+'%) scale('+(sc*(job?.from&&!picture?1+job.p*.32:1))+')'
 place()
 }
 frame=now;requestAnimationFrame(tick)
}

function popup(title,content){$('dialog strong').textContent=title;$('section').innerHTML=content;if(!dialog.open)dialog.showModal();$('section').scrollTop=0}
function photoView(n){popup(photos[n],'<img onclick="this.classList.toggle(\'zoom\')" src="'+img(n)+'"><p>第四版原图 · 点击放大</p><button onclick="libraryView()">返回资料库</button>')}
function figure(n){return '<figure onclick="photoView('+n+')"><img src="'+img(n)+'" alt="'+photos[n]+'"><figcaption>'+photos[n]+'</figcaption></figure>'}
function readMore(){
 let [ch,p,name,h,b,n,data,src]=shots[index]
 popup('P.'+pad(p)+'　'+name,'<h2>'+h+'</h2><p>'+b+'</p><p>'+data.replaceAll(';','<br>').replaceAll('|','　·　')+'</p><img onclick="photoView('+n+')" src="'+img(n)+'"><p>'+photos[n]+'　 /　'+src+'</p><h3>演讲者备注</h3><p>'+source[p-1][1].join('<br>')+'</p>')
}
function libraryView(){
 popup('项目资料与参考文献','<p>第四版易读版 · 17 张原图与 11 页讲稿</p><div class="grid">'+photos.slice(1).map((_,i)=>figure(i+1)).join('')+'</div>'+source.map(([b,n],i)=>'<details><summary>'+pad(i+1)+'　'+b[0]+'</summary><p>'+b.join(' · ')+'</p><p>'+n.join('<br>')+'</p></details>').join('')+'<h3>项目与思潮参照</h3>'+references.concat(conceptRefs).map(([s,u])=>'<a rel="noopener" target="_blank" href="'+u+'">'+s+' ↗</a><br>').join('')+'<p>三维空间依据图片及平面作教学重建，构件编号、分析网格、互动展品与扫描数据均为示意。思潮作品用抽象几何作形式对照。</p>')
}
function directory(){popup('空间目录',chapters.map((s,i)=>'<button class="place" onclick="jump('+i+')"><i>'+pad(i+1)+'</i>'+s+'<small>'+shots[chapterStart[i]][2]+'</small></button>').join('')+'<button onclick="help()">操作与快捷键　↗</button>')}
function mapView(){
 let [x,y]=[[69,75],[89,50],[75,77],[42,50],[58,52],[59,51],[67,41],[49,31],[34,48]][shots[index][0]]
 popup('首层平面图 · '+stops[index][0],'<div class="map"><img src="'+img(9)+'" onclick="photoView(9)"><b style="left:'+x+'%;top:'+y+'%"></b></div><p>橙点示意本章观察区域，点击原图可放大。</p><button onclick="go(10)">查看空间组织　↗</button>')
}
function help(){popup('如何探索','<p>光点标示可以前往或操作的位置。悬停查看名称，点击光点或对应构件。按住 Shift 显示所有提示。<br>按住鼠标拖动环视，滚轮调整视距，双击或点击罗盘复位。<br>← 返回上一处　→ 前往推荐位置　1–9 跳转章节<br>F 全屏　M 平面图　N 讲稿　C 空间目录　Esc 关闭<br>分区、面板和思潮可反复选择。工程推演在操作后进行，到位即停。</p>')}
function jump(n){question=-1;go(chapterStart[n])}
function back(){let old=historyStack.pop();if(!old)return;question=old[2];go(old[0],false);if([16,18].includes(old[0])){let target=old[1];job&&(job.then=()=>act('p'+target))}}
function reset(){dx=dy=offsetX=offsetY=0;zoom=1;dirty=true}
function forward(){
 if(job){finish();return}
 let n=index===16&&substep<4?'process':index===18&&substep<3?'mind':index===6&&pull<.5?'tile':index===24?0:index+1
 act(n)
}
const controls={menu:directory,library:libraryView,map:mapView,home:()=>jump(0),reset,back,hint:help,full:()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen(),close:()=>dialog.close()}
for(let [k,fn] of Object.entries(controls))id(k).onclick=fn
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()}
window.onkeydown=e=>{
 if(dialog.open||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
 let k=e.key.toLowerCase()
 if(/^[1-9]$/.test(k))jump(Number(k)-1)
 else ({shift:()=>main.classList.add('reveal'),f:controls.full,m:mapView,n:readMore,c:directory,'?':help,arrowleft:back,arrowright:forward,escape:reset}[k])?.()
}
window.onkeyup=e=>{if(e.key==='Shift')main.classList.remove('reveal')}
window.onblur=()=>main.classList.remove('reveal')
world.onpointerdown=e=>{
 if(job)return
 world.setPointerCapture(e.pointerId)
 let act=actionAt(e)
 drag={x:e.clientX,y:e.clientY,a:act,dx,dy,offsetX,offsetY,spin:spin.map(o=>o.slice()),moved:false}
}
world.onpointermove=e=>{
 if(job)return
 if(!drag){
 let action=actionAt(e)
 world.style.cursor=action!=null?'pointer':'grab'
 for(let pin of anchors)pin.el.classList.toggle('near',pin.a===action)
 return}
 let x=e.clientX-drag.x,y=e.clientY-drag.y
 if(Math.hypot(x,y)<4&&!drag.moved)return
 drag.moved=true
 if(picture){offsetX=T.MathUtils.clamp(drag.offsetX+x/innerWidth,-.11,.11);offsetY=T.MathUtils.clamp(drag.offsetY+y/innerHeight,-.08,.08)}
 else if(index===7&&drag.a?.[0]==='s'){let k=+drag.a[1];sample=k;spin[k]=[drag.spin[k][0]+x*.012,drag.spin[k][1]+y*.012]}
 else{dx=drag.dx+x*.0029;dy=T.MathUtils.clamp(drag.dy+y*.0025,-1.07,1.07)}
 dirty=true
}
world.onpointerup=e=>{
 if(!drag)return
 let d=drag;drag=null
 if(d.moved){if(index===7)compose();dirty=true;return}
 if(picture&&!failed){let r=id('photo').getBoundingClientRect();let x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;if(x>.35&&x<.86&&y>.25&&y<.79)act(index===24?0:1)}
 else if(d.a!=null)act(d.a)
}
world.onpointerleave=()=>anchors.forEach(pin=>pin.el.classList.remove('near'))
world.onlostpointercapture=()=>drag=null;world.ondblclick=reset
world.onwheel=e=>{if(job||picture)return;zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.00068),.77,1.65);dirty=true}
window.onresize=()=>{resize();dirty=true}
go(0,false,true);requestAnimationFrame(tick)
