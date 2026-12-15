// Third edition. Page numbers refer to the speaker's manuscript, independent of slide indices.
const order=[0,1,25,26,27,2,28,3,4,5,6,7,8,9,10,11,12,13,14,16,18,19,29,30,20,21,32,22,23,24]
const pages=[0,1,2,3,3,4,4,4,4,5,5,6,6,6,7,7,7,7,8,8,9,9,9,10,10,1,1,1,3,9,9,9,9]
const labels3=['城市上空','项目与 ZHA','关系与生态','光明站与城市道路','科学公园','曲面表皮','首层布局','无柱中庭','数字建造','意味与思潮','展厅与公共性','离馆与回望']
const starts=[0,1,2,28,4,5,9,11,14,18,29,23]
chapterStart[1]=28;chapterStart[7]=29
photos.push('公园侧 · 层叠界面','城市侧 · 步行尺度','中庭 · 吊挂空间','中庭 · 公共活动','中庭 · 仰望展厅','互动装置与展项','维特拉消防站 · 扎哈早期作品','盖达尔·阿利耶夫中心 · 连续曲面','施工现场 · 场地鸟瞰','项目建设团队','施工现场 · 构件作业','近人尺度与坡道','俯拍 · 光明站、连廊与馆体','城市界面与广场','公园侧坡道与退台','展厅 · 数字与通信','黄昏 · 光明科学城')
references.push(['深圳机关党建 · 光明站 C、D 口及二层连廊','https://szjgdj.sz.gov.cn/home/ztzl/mxq/jmlb/content/post_1578470.html'],['深圳市建筑工务署 · 实景与建造','https://szwb.sz.gov.cn/gwsxwzx/ngzdt/content/post_12156293.html'],['南方+ · 场地俯拍','https://static.nfnews.com/content/202504/28/c11238836.html?enterColumnId=17'],['深圳科技馆新馆建设现场 · 新浪转载','https://k.sina.com.cn/article_1893278624_70d923a0020010kus.html'])
const captions=n=>n<=17?'第四版课件':n<=22?'课程资料 · 建筑艺术 pre':n===23?'中国建筑':n===24?'Vitra Design Museum':n===25?'ArchDaily · Hufton+Crow':n<=28?'深圳科技馆建设报道 · 新浪转载':n<=30?'南方+':'深圳市建筑工务署'
const albums=[
 [34,2,31,1],[2,30,31,3],[32,19,21,2],[31,30,19,7],[32,4,18,29],[7,8,6,19],[8,7,12],[8,6,12],[6,8,31],[4,10,21],[9,30,10,32],[10,20,22,21],[21,10,20,14],[20,14,22,10],[26,28,27,11,10],[26,28,11],[28,8,11,12,27],[28,11,8],[3,24,25,13],[25,31,9,8],[33,15,16,23],[16,21,23,15],[21,19,10,8],[32,31,34],[1,34,2],[31,18,7],[32,29,6],[9,21,30],[30,26,31],[10,21,33,23],[33,16,15],[23,15,16],[31,10,26,21]]
const addStop=(base,title,body,spots,key,path,len)=>{
 shots.push([...shots[base]]);stops.push([title,body]);links.push(spots);sceneKeys.push(key);paths.push(path);durations.push(len)
}
addStop(1,'动态空间','从城市正面绕向公园。随着人的移动，完整的体量逐渐展开，露出层叠的退台。',[['激活地面',26,-81,4,66]],'outside',[[73,103,295],[-90,63,265],[-191,41,160],[-8,21,0]],4.7)
addStop(1,'激活地面','人工地形承载坡道、路径与公共活动。广场把建筑入口延伸到公园里。',[['组织复杂性',27,-56,24,2]],'outside',[[-191,41,160],[-211,32,60],[-55,16,12]],3.1)
addStop(1,'组织复杂性','展厅、影院、公共活动与公园共享一个空间核心。多种功能在连续的路径上彼此连接。',[['从奇观到日常',2,-72,17,24]],'outside',[[-211,32,60],[-180,131,46],[-15,20,0]],3.1)
addStop(3,'从光明站出发','6 号线、6 号线支线在光明站交会。C、D 口经二层连廊通向科技馆，城市一侧承担辨识、到达与地标功能。',[['沿城市界面行走',3,121,8,37],['对照俯拍','aerial',15,48,0]],'outside',[[88,152,252],[243,197,154],[55,14,0],60],4.3)
addStop(20,'挑选展厅','在分流处选择一扇门。展厅入口是否容易发现，会直接影响一次自主探索。',[['数字与通信',30,-8,2,-12],['互动体验',31,8,2,-12]],'portals',[[0,1.68,16],[0,1.68,9],[0,2,-12],66],2.3)
addStop(20,'好奇 · 数字与通信','从高悬的装置看向展项，什么会让人停下脚步？',[['靠近互动装置',20,.53,.51],['另选展厅',29,.19,.61]],'portals',[[0,1.68,9],[-6,1.68,-5],[-8,1.68,-11],[-8,2,-15],66],3.6)
addStop(20,'好奇 · 互动体验','从展厅入口走向可操作的展品。参与让抽象的知识与日常经验发生联系。',[['体验互动',20,.61,.51],['另选展厅',29,.22,.62]],'portals',[[0,1.68,9],[6,1.68,-5],[8,1.68,-11],[8,2,-15],66],3.6)
addStop(22,'四个维度，回到使用者','把建筑看成一串可以亲身体验的关系，再从长期使用中检验它的公共价值。',[['公共性四问',22,.65,.45]],'exhibit',paths[22],1.3)
stops[1]=['项目概况与思想起点','扎哈·哈迪德建筑事务所（ZHA）与北京建院、华阳国际等团队联合设计。项目在扎哈逝世后完成。']
stops[2]=['从未来奇观到关系与生态之场','地标要易于辨认，也要开放包容。让前沿技术可感、可达，让人愿意停留、试错和讨论。']
stops[3]=['一个建筑，两种界面','从站厅连廊到城市侧入口，完整的金属体量成为视觉锚点。沿街绕行，另一侧将逐渐降低。']
stops[4]=['向科学公园敞开','公园侧的曲面化为层叠退台，连接绿地、广场和入口。地标清晰可见，这里是否也让人愿意停留？']
stops[5]=['远观连续，近观精密','曲面从景观坡道抬起又回落，弱化地面、墙面与屋面的分段。水平带形窗嵌入星云蓝与幻影灰的渐变中。']
stops[6]=['接近百种曲率','选择一块不锈钢面板，观察沿法向移出的构件和编号。再次选择即可复位。']
stops[8]=['连续性来自精密分割','近十万块差异化构件重新拼合。视觉连续性、加工成本与施工精度需要怎样平衡？']
stops[10][1]='展厅、影院、剧场和服务空间围绕中庭组织。U 形开口朝向科学公园，让室内公共核心与绿地保持联系。'
stops[11]=['中庭的四重角色','交通枢纽串联展厅，跨层视线帮助定位。集合、休息与展示在这里发生，悬浮展厅也构成了建筑的室内形象。']
stops[12][1]='青色通向展厅，琥珀色沿扶梯上升。中庭提供可以反复返回的方向参照，多个入口保留选择。'
stops[13][1]='从上层回望公共核心。当尺度变大、入口增多，标识不够清楚会不会反而增加选择压力？'
stops[19]=['从流体语言到工程实践','连续曲面打破分段，U 形与中庭稳定秩序，参数化设计把曲面拆成可制造的构件。项目证明了方法的有效性，不能据此推定理论普遍成立。']
stops[20]=['互动 · 动手试错','点击操作台，观察光线与装置如何回应。非正式学习也调动好奇、兴趣与愉悦。']
stops[21]=['交流与记忆','与同伴交换观察，把操作和感受转为记忆。认知理解和情感兴趣共同构成学习体验。']
stops[22][1]='复杂转折可能增加认知负荷，通透视线和清晰节点有助于导航。“看起来流动”是否真的好走，仍要看长期使用。'
mind[0][2]='扎哈早期受俄国至上主义影响。以《黑方块》为参照，观察抽象平面、方向与留白。'
mind[1][2]='扎哈以错动墙体和斜向屋面打破现代主义方盒子的边界。几何从画布立起，引导视线向不同方向延伸。'
mind[3][2]='舒马赫提出参数化主义，试图建立普遍的设计范式。参数化设计则是协调形态、结构与制造的工程方法。'
links[1]=[['动态空间',25,54,31,53],['走向公园',4,-68,17,43]]
links[2]=[['寻找光明站',28,134,15,22],['科学公园',4,-93,5,24]]
links[3][0]=['绕向科学公园',4,-65,4,82,'walk']
links[13][0][0]='屋顶结构与整体提升'
links[14]=[['全生命周期数字建造',16,0,39,14],['恢复中庭',11,0,3,34,'walk']]
links[16]=[['意味与思潮',18,2,1,2]]
links[19][0]=['挑选展厅',29,-49,6,0]
for(let j of [9,12,13])for(let a of links[j])if(a[1]===20)a[1]=29
links[20][0][0]='交流与记忆'
links[21][0]=['四维回顾',32,0,4,-6]
paths[2]=[[-180,131,46],[-56,158,262],[104,162,260],[0,15,0],60]
paths[3]=[[243,197,154],[179,103,213],[39,49,222],[[55,14,0],[56,16,23],[0,20,0]],60]
paths[13]=[[4,3.4,14],[5,11,7],[[3,7,-9],[0,18,52]],79]
durations[13]=2.55;durations[14]=11.5;durations[16]=14.6
const roles=[['交通枢纽','扶梯、楼梯与展厅入口把多条参观路线接入中庭。'],['视觉定位','跨层视线让人移动到上层后，还能重新找到中庭。'],['公共活动','集合、休息、交流与临时展示共享开敞的地面。'],['建筑形象','连续的金属曲面与悬浮展厅把室外的流动语言带进室内。']]
const digital=[['参数模型','用同一组曲面参数确定构件位置与分割边界。'],['结构分析','网格表达构件联系。颜色为分析分区示意，不代表实际应力值。'],['面板加工','沿板边加工不同曲率的构件，保留每块板的几何信息。'],['RFID 追踪','示意编号 SZ–0427 串联下单、加工、运输、收料、安装与验收。'],['放线机器人定位','将数字坐标落实到现场，核对每块面板的安装位置。'],['三维扫描与验收','实测点云与设计模型比对，将复杂曲面的安装误差控制在毫米级。']]
const review='<dl class="summary"><div><dt>形</dt><dd>双界面与渐变表皮，拉近巨构与日常的距离</dd></div><div><dt>空间</dt><dd>U 形骨架与中庭，统一秩序与自由</dd></div><div><dt>建构</dt><dd>大跨度桁架与数字协同，让曲面落地</dd></div><div><dt>意味</dt><dd>务实的参数化实践，服务公共科普</dd></div></dl>'
let role=-1,photoNo=0,trussPhase=0,drawerWidth=0,lastGroup='',levelCut=0
function remember(){
 return {index,t,substep,zone,lesson,sample,spin:spin.map(v=>v.slice()),tileX,tileY,pull,question,dx,dy,zoom,picture,offsetX,offsetY,photoNo,role,trussPhase}
}
function recover(s){
 job=prior=drag=null;main.classList.remove('moving')
 ;({index,t,substep,zone,lesson,sample,spin,tileX,tileY,pull,question,dx,dy,zoom,picture,offsetX,offsetY,photoNo,role,trussPhase}=s)
 id('veil').style.opacity=0;id('photo').style.opacity=picture?1:0
 if(picture)id('photo').style.backgroundImage='url('+img(picture)+')'
 world.style.filter='none';compose();dirty=true
}
function gallery(){
 let deck=albums[index]
 if(index===18)deck=[[3,24,25,13],[24,3,25],[25,24,31],[13,8,9]][substep]
 return deck
}
function syncDrawer(){
 let deck=gallery();photoNo=(photoNo+deck.length)%deck.length
 let n=deck[photoNo],key=[index,n].join(':')
 if(key===lastGroup)return
 lastGroup=key
 id('drawerTitle').textContent=index===18?mind[substep][0]:stops[index][0]
 id('realShot').src=img(n);id('realShot').alt=photos[n]
 id('credit').textContent=photos[n]+'　/　'+captions(n)
 id('count').textContent=pad(photoNo+1)+'   /   '+pad(deck.length)
 id('thumbs').innerHTML=deck.map((a,j)=>'<button title="'+photos[a]+'" class="'+(a===n?'sel':'')+'" onclick="photoNo='+j+';syncDrawer()"><img src="'+img(a)+'" alt="'+photos[a]+'"></button>').join('')
}
function widthDrawer(value){
 drawerWidth=value?Math.max(Math.min(280,innerWidth*.74),Math.min(value,innerWidth*(innerWidth<780?.89:.54))):0
 document.body.style.setProperty('--dw',drawerWidth+'px')
 id('drawer').classList.toggle('unfold',!!value)
 id('grip').setAttribute('aria-expanded',!!value)
 id('drawerBody').inert=!value
 if(gl)resize();dirty=true
}
function mountDrawer(){
 document.body.insertAdjacentHTML('beforeend','<aside id="drawer"><button id="grip" aria-label="实景照片抽屉" title="点击或向左拉出实景照片"><span>‹</span></button><div id="drawerBody"><div class="drawerTop">实景与图纸 <button onclick="widthDrawer(0)" aria-label="收起照片">×</button></div><h2 id="drawerTitle"></h2><button class="heroImage" onclick="photoView(gallery()[photoNo])"><img id="realShot"></button><p id="credit"></p><div class="dnav"><button onclick="photoNo--;syncDrawer()" aria-label="上一张">←</button><span id="count"></span><button onclick="photoNo++;syncDrawer()" aria-label="下一张">→</button></div><div id="thumbs"></div></div></aside>')
 let grip=id('grip'),start
 grip.onpointerdown=e=>{start=[e.clientX,drawerWidth];grip.setPointerCapture(e.pointerId)}
 grip.onpointermove=e=>{if(start&&Math.abs(start[0]-e.clientX)>4){let d=start[1]+start[0]-e.clientX;widthDrawer(d<75?0:d)}}
 grip.onpointerup=e=>{if(start&&Math.abs(e.clientX-start[0])<5)widthDrawer(start[1]?0:innerWidth*.34);start=null}
 grip.onlostpointercapture=()=>start=null
 grip.onclick=e=>{if(!e.detail)widthDrawer(drawerWidth?0:innerWidth*.34)}
 widthDrawer(0)
}


// Match the aerial opening, then move from the south-facing volume to the terraces.
paths[1]=[[-245,182,301],[-155,135,281],[-85,107,264],[0,22,0],54]
paths[25]=[[-85,107,264],[-161,68,214],[-200,44,145],[-8,21,0]]
links[1]=[['动态空间',25,27,26,59],['科学公园',4,-88,18,32]]
links[9]=[['透视首层布局',10,.50,.62],['仰望中庭',11,.31,.32],['挑选展厅',29,.79,.52]]

