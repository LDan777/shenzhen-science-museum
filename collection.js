const photos=['','城市夜景','科学公园上空','扎哈·哈迪德','公园侧退台','双界面','退台细部','城市侧立面','金属幕墙','首层平面图','中央中庭','项目建设访谈','不锈钢电化学着色工艺改进研究','Parametricism','中庭悬挑展厅','互动展厅','科学装置','室内公共空间']
const references=[['深圳市建筑工务署 · 五大功能与七大功能分区（项目简介）','https://szwb.sz.gov.cn/gwsztzl/zdlyxxgk/sport/content/post_11537680.html'],['深圳市建筑工务署 · 项目建设访谈','https://szwb.sz.gov.cn/gkmlpt/content/12/12376/post_12376963.html?jump=true'],['Zaha Hadid Architects · 项目与图纸','https://www.theplan.it/award-2025-Culture/shenzhen-science-technology-museum-exploring-the-power-of-science-and-the-technology-zaha-hadid-architects'],['中国建筑 · 项目概况','https://english.cscec.com/CompanyNews/CorporateNews/202605/3943785.html']]

photos.push('公园侧 · 层叠界面','城市侧 · 步行尺度','中庭 · 吊挂空间','中庭 · 公共活动','中庭 · 仰望展厅','互动装置与展项','维特拉消防站 · 扎哈早期作品','盖达尔·阿利耶夫中心 · 连续曲面','施工现场 · 场地鸟瞰','项目建设团队','施工现场 · 构件作业','近人尺度与坡道','俯拍 · 光明站、连廊与馆体','城市界面与广场','公园侧坡道与退台','展厅 · 数字与通信','黄昏 · 光明科学城')
references.push(['深圳机关党建 · 光明站 C、D 口及二层连廊','https://szjgdj.sz.gov.cn/home/ztzl/mxq/jmlb/content/post_1578470.html'],['深圳市建筑工务署 · 实景与建造','https://szwb.sz.gov.cn/gwsxwzx/ngzdt/content/post_12156293.html'],['南方+ · 场地俯拍','https://static.nfnews.com/content/202504/28/c11238836.html?enterColumnId=17'],['深圳科技馆新馆建设现场 · 新浪转载','https://k.sina.com.cn/article_1893278624_70d923a0020010kus.html'])
const captions=n=>n<=17?'项目影像与文献':n<=22?'建筑实景':n===23?'中国建筑':n===24?'Vitra Design Museum':n===25?'ArchDaily · Hufton+Crow':n<=28?'深圳科技馆建设报道 · 新浪转载':n<=30?'南方+':'深圳市建筑工务署'
const albums=[
 [34,2,31,1],[2,30,31,3],[32,19,21,2],[31,30,19,7],[32,4,18,29],[7,8,6,19],[8,7,12],[8,6,12],[6,8,31],[4,10,21],[9,30,10,32],[10,20,22,21],[21,10,20,14],[20,14,22,10],[26,28,27,11,10],[26,28,11],[28,8,11,12,27],[28,11,8],[3,24,25,13],[25,31,9,8],[33,15,16,23],[16,21,23,15],[21,19,10,8],[32,31,34],[1,34,2],[31,18,7],[32,29,6],[9,21,30],[30,26,31],[10,21,33,23],[33,16,15],[23,15,16],[31,10,26,21]]
const roles=[['交通枢纽','扶梯、楼梯与展厅入口把多条参观路线接入中庭。'],['视觉定位','跨层视线让人移动到上层后，还能重新找到中庭。'],['公共活动','集合、休息、交流与临时展示共享开敞的地面。'],['建筑形象','连续的金属曲面与悬浮展厅把室外的流动语言带进室内。']]
const digital=[['参数模型','用同一组曲面参数确定构件位置与分割边界。'],['结构分析','网格表达构件联系。颜色为分析分区示意，不代表实际应力值。'],['面板加工','沿板边加工不同曲率的构件，保留每块板的几何信息。'],['RFID 追踪','示意编号 SZ–0427 串联下单、加工、运输、收料、安装与验收。'],['放线机器人定位','将数字坐标落实到现场，核对每块面板的安装位置。'],['三维扫描与验收','实测点云与设计模型比对，将复杂曲面的安装误差控制在毫米级。']]
const review='<dl class="summary"><div><dt>形</dt><dd>双界面与渐变表皮，拉近巨构与日常的距离</dd></div><div><dt>空间</dt><dd>U 形骨架与中庭，统一秩序与自由</dd></div><div><dt>建构</dt><dd>大跨度桁架与数字协同，让曲面落地</dd></div><div><dt>意味</dt><dd>务实的参数化实践，服务公共科普</dd></div></dl>'
const mind=[
['至上主义影响','马列维奇《黑方块》','从黑色方形出发，考察平面、方向与留白。扎哈早期受到俄国至上主义的影响。'],
['解构主义','维特拉消防站','平面从画布上立起，错动的墙与倾斜的屋面让视线沿不同方向延伸。'],
['流体建筑','盖达尔·阿利耶夫中心','地面抬升，墙面与屋面相接。广场和室内的连续关系，在科技馆的公园侧也能看到。'],
['参数化主义','舒马赫 · Parametricism, 2009','网格随曲面改变。参数化主义是一种理论主张，参数化设计则是协调形态、结构与制造的方法。']
]
const regions=[['中央中庭','公共核心为来访者提供共同的方向参照。'],['展厅与服务','展陈和服务围绕公共核心紧凑组织。'],['影院与剧场','影院、剧场与共享空间相邻，组织不同功能的人流。'],['公园方向','U 形开口向西，室内与公园保持视觉联系。']]
const learning=[['好奇','远处的数字影像吸引目光，引导人靠近。'],['互动','尝试操作，观察装置的光线与形态如何回应。'],['交流','和同伴交换观察，个人的试错成为共同经验。'],['记忆','离开装置之后，认知、兴趣和愉悦仍可能留在记忆里。']]
const questions=[['可达','从道路到入口，步行路径是否连贯？',4],['可理解','回到中庭，能否判断下一处目的地？',12],['可停留','展品旁是否留有休息和交流的空间？',21],['可维护','差异化面板在长期使用中如何定位和更换？',16]]
const conceptRefs=[['古根海姆博物馆 · 马列维奇与至上主义','https://www.guggenheim.org/exhibition/kazimir-malevich-suprematism-2'],['Vitra Design Museum · 消防站','https://www.design-museum.de/en/information/vitra-campus.html'],['ArchDaily · 盖达尔·阿利耶夫中心','https://www.archdaily.com/448774/heydar-aliyev-center-zaha-hadid-architects']]
mind[0][2]='扎哈早期受俄国至上主义影响。以《黑方块》为参照，观察抽象平面、方向与留白。'
mind[1][2]='扎哈以错动墙体和斜向屋面打破现代主义方盒子的边界。几何从画布立起，引导视线向不同方向延伸。'
mind[3][2]='舒马赫提出参数化主义，试图建立普遍的设计范式。参数化设计则是协调形态、结构与制造的工程方法。'
function syncDrawer(){
 let deck=gallery();photoNo=(photoNo+deck.length)%deck.length
 let n=deck[photoNo],key=[step,n,substep].join(':')
 if(key===lastGroup)return
 lastGroup=key
 id('drawerTitle').textContent=tour[step][2]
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


function gallery(){
 if(step===4)return [9,10,33,4]
 if(step===22)return [[3,24,25,13],[24,3,25],[25,24,31],[13,8,9]][substep]
 if(step>=24&&step<=26)return [33,15,16,21]
 if(step===10)return [8,7,6,12]
 if(step===11)return [4,18,32]
 if(step===12)return [10,20,22,21]
 return albums[tour[step][0]]
}