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
 ray.setFromCamera(new T.Vector2(e.clientX/stageW()*2-1,1-e.clientY/innerHeight*2),camera)
 let hits=ray.intersectObjects(targets,true)
 for(let hit of hits){
 let o=hit.object,act
 while(o&&o.visible){act=act||o.userData.act;o=o.parent}
 if(o||!act)continue
 if(act==='skin')return [1,2].includes(index)?3:index===5?6:5
 if(act==='entrance')return 9
 if(act==='door')return 29
 if(act==='stairs')return 13
 if(act==='roof'||act==='rig')return index===14?16:14
 if(act.startsWith('tile:'))return index===16?18:index===17?18:act
 if(act==='orb')return index===20?21:22
 return act
 }
}
function adjustView(i,u,key){
 if(i===1||i===25){
 let target=V(0,22,0),a=camera.position.clone().sub(target),radius=a.length()/zoom
 let az=Math.atan2(a.x,a.z)-dx*1.42,alt=T.MathUtils.clamp(Math.asin(a.y/a.length())+dy,.15,1.31)
 camera.position.set(radius*sin(az)*cos(alt),22+radius*sin(alt),radius*cos(az)*cos(alt));camera.lookAt(target)
 if(i===1||!job||!job.route||!prior||prior.key!==key)return
 }
 if(job&&job.route&&prior&&prior.key===key&&![9,13,23].includes(i)&&!(i===14&&job.blend)){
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
 if(i!==1&&i!==25)camera.fov/=zoom
}
function capture(){
 let c=id('veil');c.width=world.width;c.height=world.height
 if(!picture&&!failed)c.getContext('2d').drawImage(world,0,0)
 return !picture&&!failed
}
function go(n,save=true,instant=false){
 if(n<0||n>=stops.length)return
 dialog.close()
 let was=index,from=picture
 if(save&&was!==n)historyStack.push(remember());photoNo=0;role=-1;question=-1;trussPhase=0
 let key=n===9?'outside':sceneKeys[n]
 let blend=(!gl||active!==key||[0,7,9,13,14,23,24,29,32].includes(n)||[7,15].includes(was))&&capture()
 prior=lastCamera
 index=n;tileX=tileY=0;sample=zone=lesson=-1
 substep=0;chosen=false;drag=null
 dx=dy=offsetX=offsetY=0;zoom=1
 picture=failed?shots[n][5]:n===0?2:0
 if(picture)id('photo').style.backgroundImage='url('+img(picture)+')'
 let end=n===18?0:1
 let len=instant||failed?0:durations[n]*1000
 if(n===6||n===7)pull=0
 let oldPull=pull;if(n!==6&&n!==8)pull=0
 job={p:0,route:true,begin:performance.now(),len,blend,from,update(p){
 t=end*p
 if(n===14){
 trussPhase=p<.21?0:p<.44?1:p<.863?2:3
 let label=['屋顶剖切 · 回到拼装位置','地面分区拼装','钢桁架整体提升','屋顶就位 · 38 m 无柱中庭'][trussPhase]
 if($('#copy h1'))$('#copy h1').textContent=label
 }
 if(n===16){
 let step=Math.min(5,Math.floor(p*6))
 if(step!==substep&&question<0){substep=step;$('#copy h1').textContent=digital[step][0];$('#copy p').textContent=digital[step][1];syncDrawer()}
 }
 if(n===9&&p>.67){picture=10;id('photo').style.backgroundImage='url('+img(10)+')'}
 if(n===30||n===31||n===32){picture=n===30?33:n===31?23:21;id('photo').style.backgroundImage='url('+img(picture)+')'}
 
 if(n===8)pull=(oldPull||2.2)*(1-smooth(p*1.65))
 if(n===24&&p>.74){picture=1;id('photo').style.backgroundImage='url('+img(1)+')'}
 }}
 compose();main.classList.add('moving');id('pins').replaceChildren();anchors=[]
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
 if(typeof a==='number'){go(a);return}
 if(a==='replay')return go(index,false)
 if(a==='aerial')return photoView(30)
 if(a==='returnQ')return back()
 if(/^role/.test(a)){role=Number(a.slice(4));compose();dirty=true;return}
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
 if(/^q\d/.test(a)){let k=+a[1];go(questions[k][2]);question=k;compose();return}
 if(a==='mind'||/^p\d/.test(a)){
 let step=a[0]==='p'&&a!=='process'?+a[1]:substep+1
 let vals=[0,.35,.68,1]
 if(step>=vals.length)return go(index+1)
 historyStack.push(remember());substep=step;photoNo=0;compose();let before=t;tween(1500,p=>t=mix(before,vals[step],p));return
 }
 if(a==='scan')go(17,false)
}
function compose(){
 let i=index,ch=shots[i][0];main.dataset.place=i;let [title,desc]=stops[i],sub=['光明科学城','城市与公园','材料与建构','空间组织','空间与身体','设计与建造','意味与思潮','公众与知识','再次回望建筑'][ch]+'　 /　'+['SITE','INTERFACES','ENVELOPE','PLAN','ATRIUM','ASSEMBLY','IDEAS','LEARNING','RETURN'][ch],opts=[],spots=links[i].map(x=>x.slice())
 const opt=(name,a,on=false)=>opts.push([name,a,on])
 if(!i){title=shots[0][3];sub='深圳 · 光明科学城　　 GUANGMING SCIENCE CITY'}
 if(i===24)sub='城市与公园　 /　空间与身体　 /　设计与建造　 /　公众与知识'
 if(i===6){if(pull>.5){title='构件与曲面';desc='选中的板块沿法向移出。选择其他板块继续观察，或比较三种曲率。';spots[0]=['板块复位','tile',tileX*1.8+.8*sin(tileX*.342),tileY*.91+.7*sin(tileY*.382),4.85]}if(pull>.5)spots.reverse();opt('三种板型 ↗',7);opt('拼合表皮',8)}
 if(i===7){if(sample>=0){title=['平板','单曲板','双曲板'][sample];desc=['两个方向均为直线。','沿一个方向弯曲，另一个方向保持直线。','在两个方向都有曲率。'][sample]+'拖动面板旋转观察。'}opt('重新组合 ↗',8)}
 if(i===8)opt('前往入口 ↗',9)
 if(i===9){sub='入口实景　 /　公共核心';opt('首层分析',10)}
 if(i===10){if(zone>=0)[title,desc]=regions[zone];opt('恢复中庭 ↗',11)}
 if(i===11){if(role>=0)[title,desc]=roles[role];roles.forEach(([name],k)=>opt(name,'role'+k,k===role))}
 if(i===1)sub='深圳 · 光明科学城　 /　2025.05.01 正式开放'
 if(i===28||i===3)sub='光明大道　 /　光辉大道　 ·　区位示意'
 if(i===25||i===26||i===27)sub='ZHA　 /　设计思想'
 if(i===2)sub='开放学习场域　 /　光明科学城'
 if(i===32)sub='形　 /　空间　 /　建构　 /　意味'
 if(i===29)sub='展厅入口　 /　空间示意'
 if(i===30||i===31)sub='展厅实景　 /　'+captions(i===30?33:23)
 if(i===13)opt('展厅入口',29)
 if(i===14){title=['屋顶结构与钢桁架','地面分区拼装','钢桁架整体提升','屋顶就位 · 38 m 无柱中庭'][trussPhase];desc='约 2,200 吨钢桁架跨越 33 米整体提升。大跨度结构释放中庭，保留跨层视线。';opt('↻ 重播提升','replay')}
 if(i===16&&question<0){[title,desc]=digital[substep];sub='全生命周期数字建造　 /　原理示意';opt('↻ 重播数字建造','replay')}
 if(i===18){[title,sub,desc]=mind[substep];mind.forEach(([a],k)=>opt(a,'p'+k,k===substep));spots[0][0]=mind[substep+1]?.[0]||'回到科技馆';opt('科技馆实践 ↗',19)}
 if(i===20||i===21){if(lesson>=0)[title,desc]=learning[lesson];if(i===21)opt('四维回顾',32)}
 if(i===22)questions.forEach(([a],k)=>opt(a,'q'+k))
 if(question>=0&&i===questions[question][2]){[title,desc]=questions[question];sub='公共性检验　 /　'+stops[i][0];opt('回到四问 ↗','returnQ')}
 if(failed){spots=[['下一处',order[order.indexOf(i)+1]??0,.5,.5]];sub='静态图览　 /　WebGL 不可用'}
 id('back').style.display=historyStack.length?'':'none'
 id('copy').className=i===0||i===24?'intro':''
 let markup='<small>'+sub+'</small><h1>'+title+'</h1><p>'+desc+'</p>'+(i&&i!==24?'<button onclick="readMore()">'+svg('plus')+' 图文与讲稿</button>':'')
 if(id('copy').innerHTML!==markup)id('copy').innerHTML=markup
 let stats=i===1?'<div class="area">12.83 <small>万㎡</small></div><p>总建筑面积约　 /　科技展示 · 科学传播 · 公众教育 · 城市展示</p>':i===5?'<div class="area">95,888 <small>块</small></div><p>不锈钢面板　 /　接近百种曲率</p>':i===32?review:''
 if(id('facts').innerHTML!==stats)id('facts').innerHTML=stats
 id('hint').lastChild.textContent=i===1?'拖动环绕　·　滚轮调距':'拖动环视　·　点击光点探索'
 syncDrawer()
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
 let w=stageW(),h=innerHeight,rect=id('photo').getBoundingClientRect()
 let occ=[]
 for(let {el,x,y,z,a} of anchors){
 let px,py,visible=true
 if(picture){
 let ar=picture===10?1.6:[23,33].includes(picture)?1.5:picture===2?1147/860:4/3,W=Math.max(w,h*ar),H=W/ar
 px=rect.left+(W*x-(W-w)*.5)*rect.width/w;py=rect.top+(H*y-(H-h)*.69)*rect.height/h
 }else{
 let vec=V(x,y,z).project(camera);visible=Math.abs(vec.z)<=1
 px=(vec.x+1)*w/2;py=(1-vec.y)*h/2
 }
 if(w<950&&visible&&!drag&&dx===0&&dy===0&&zoom===1){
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
 const taken=occ.map(({px,py})=>[px-75,py-82,px+75,py+23])
 for(let el of marks.children){
 let x=parseFloat(el.style.left),y=parseFloat(el.style.top),a=el.offsetWidth/2,b=el.offsetHeight
 for(let [X,Y,R,B] of taken)if(x+a>X&&x-a<R&&y-b<B&&y>Y)y=Y-8
 if(y-b<h*.106)y=Math.min(h*.7,parseFloat(el.style.top)+b+55)
 el.style.top=y+'px';taken.push([x-a,y-b,x+a,y])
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
 id('photo').style.opacity=index===9?smooth((p-.68)/.2):[30,31].includes(index)?smooth((p-.57)/.4):index===24?smooth((p-.74)/.26):picture?smooth(p*2):j.from?1-smooth(p*2.45):0
 }
 if(p>=1){finish();if(j.then)j.then()}
 dirty=true
 }
 if(dirty){
 dirty=false
 if(!failed&&index!==0&&(!picture||job)){
 let vi=index,vt=t
 if(index===14){vi=t<.44?14:15;vt=t<.44?t/.44:(t-.44)/.56}
 if(index===16){vi=t<5/6?16:17;vt=t<5/6?t*1.2:(t-5/6)*6}
 render(vi,vt)
 lastCamera={key:active,pos:camera.position.clone(),q:camera.quaternion.clone(),fov:camera.fov}
 }else marks.replaceChildren()
 let sc=picture?(1.033+Math.abs(offsetX)*2+Math.abs(offsetY)*2):1
 id('photo').style.transform='translate('+offsetX*100+'%,'+offsetY*100+'%) scale('+(sc*(job?.from&&!picture?1+job.p*.32:1))+')'
 place()
 }
 frame=now;requestAnimationFrame(tick)
}

function popup(title,content){$('dialog strong').textContent=title;$('section').innerHTML=content;if(!dialog.open)dialog.showModal();$('section').scrollTop=0}
function photoView(n){popup(photos[n],'<img onclick="this.classList.toggle(\'zoom\')" src="'+img(n)+'"><p>'+captions(n)+' · 点击放大</p><button onclick="libraryView()">返回资料库</button>')}
function figure(n){return '<figure onclick="photoView('+n+')"><img src="'+img(n)+'" alt="'+photos[n]+'"><figcaption>'+photos[n]+'</figcaption></figure>'}
function readMore(){
 let [ch,p,name,h,b,n,data,src]=shots[index]
 let block=speech[pages[index]]
 popup(block[0],'<h2>'+stops[index][0]+'</h2><p>'+block.slice(1).join('</p><p>')+'</p><details><summary>第四版课件 · 第 '+p+' 页</summary><p>'+source[p-1][0].join('　')+'</p><p>'+source[p-1][1].join('<br>')+'</p></details>')
}
function libraryView(){
 popup('项目资料与参考文献','<h3>新版演讲稿 V2</h3>'+speech.map(([a,...b])=>'<details><summary>'+a+'</summary><p>'+b.join('</p><p>')+'</p></details>').join('')+'<h3>实景与原图 · 第四版课件</h3><div class="grid">'+photos.slice(1).map((_,i)=>figure(i+1)).join('')+'</div>'+source.map(([b,n],i)=>'<details><summary>'+pad(i+1)+'　'+b[0]+'</summary><p>'+b.join(' · ')+'</p><p>'+n.join('<br>')+'</p></details>').join('')+'<h3>项目与思潮参照</h3>'+references.concat(conceptRefs).map(([s,u])=>'<a rel="noopener" target="_blank" href="'+u+'">'+s+' ↗</a><br>').join('')+'<p>三维空间依据图片及平面作教学重建，构件编号、分析网格、互动展品与扫描数据均为示意。思潮作品用抽象几何作形式对照。</p>')
}
function directory(){popup('空间目录 · 演讲稿 V2',starts.map((n,i)=>'<button class="place" onclick="go('+n+')"><i>'+pad(i+1)+'</i>'+labels3[i]+'<small>'+speech[pages[n]][0].split('｜')[0]+'</small></button>').join('')+'<button onclick="help()">操作与快捷键　↗</button>')}
function mapView(){
 let [x,y]=[[69,75],[89,50],[75,77],[42,50],[58,52],[59,51],[67,41],[49,31],[34,48]][shots[index][0]]
 popup('首层平面图 · '+stops[index][0],'<div class="map"><img src="'+img(9)+'" onclick="photoView(9)"><b style="left:'+x+'%;top:'+y+'%"></b></div><p>橙点示意本章观察区域，点击原图可放大。</p><button onclick="go(10)">查看空间组织　↗</button>')
}
function help(){popup('如何探索','<p>光点标示可以前往或操作的位置。悬停查看名称，点击光点或对应构件。按住 Shift 显示所有提示。<br>按住鼠标拖动环视，滚轮调整视距，双击或点击罗盘复位。<br>← 返回上一处　→ 前往推荐位置　1–9 跳转章节<br>F 全屏　G 实景抽屉　R 重播当前动作　M 平面图　N 新版讲稿　C 空间目录　Esc 关闭<br>分区、面板和思潮可反复选择。工程推演在操作后进行，到位即停。</p>')}
function jump(n){go(chapterStart[n])}
function back(){let old=historyStack.pop();if(old)recover(old)}
function reset(){dx=dy=offsetX=offsetY=0;zoom=1;dirty=true}
function forward(){
 if(job){finish();return}
 if(index===18&&substep<3)return act('mind')
 if(index===6&&pull<.5)return act('tile')
 if(index===31)return go(20)
 if(question>=0)return back()
 go(order[order.indexOf(index)+1]??0)
}
const controls={menu:directory,library:libraryView,map:mapView,home:()=>jump(0),reset,back,hint:help,full:()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen(),close:()=>dialog.close()}
for(let [k,fn] of Object.entries(controls))id(k).onclick=fn
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()}
window.onkeydown=e=>{
 if(dialog.open||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
 let k=e.key.toLowerCase()
 if(/^[1-9]$/.test(k))jump(Number(k)-1)
 else ({g:()=>widthDrawer(drawerWidth?0:innerWidth*.34),r:()=>go(index,false),shift:()=>main.classList.add('reveal'),f:controls.full,m:mapView,n:readMore,c:directory,'?':help,arrowleft:back,arrowright:forward,escape:reset}[k])?.()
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
 if(picture&&!failed){if([9,30,31,32].includes(index)){act(links[index][0][1]);return}let r=id('photo').getBoundingClientRect();let x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;if(x>.35&&x<.86&&y>.25&&y<.79)act(index===24?0:1)}
 else if(d.a!=null)act(d.a)
}
world.onpointerleave=()=>anchors.forEach(pin=>pin.el.classList.remove('near'))
world.onlostpointercapture=()=>drag=null;world.ondblclick=reset
world.onwheel=e=>{if(job||picture)return;zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.00068),.77,index===1?1.42:1.65);dirty=true}
window.onresize=()=>{widthDrawer(drawerWidth);resize();dirty=true}
function stageW(){return innerWidth-(innerWidth>=900?drawerWidth:0)}
mountDrawer();go(0,false,true);requestAnimationFrame(tick)
