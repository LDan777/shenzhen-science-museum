function campus(g){
 const station=group(g),rails=[],glass=mat(0x406779,{metalness:.72,roughness:.22}),steel=mat(0xced6dd,{metalness:.41}),beacon=flat(0x7affdb)
 for(let x of [138,149]){
 box(station,steel,x,11,0,10,1.55,1030)
 for(let j of [-3.7,3.7])box(station,0x617384,x+j,12,0,.38,.65,1030)
 for(let k=-16;k<17;k++)rails.push([x,5.1,k*31,2.6,10.3,3.3,0xb9c8d0])
 }
 for(let z=-360;z<360;z+=9){
 for(let x of [135,143,151])rails.push([x,.12,z,.23,.04,4,0xffffff])
 }
 box(station,glass,143,13,0,23,12,117)
 box(station,steel,143,8,0,25,1,119)
 box(station,beacon,143,11,0,23.35,.48,117.3)
 for(let z=-58;z<=58;z+=3)rails.push([143,15,z,23.35,8,.16,0xdce8eb])
 mesh(station,surface(44,22,(u,v)=>[143+(u-.5)*26,19+2.9*sin(pi*u),122*(v-.5)]),mat(0xcad5dd,{side:T.DoubleSide}))
 for(let x of [136,150])box(station,glass,x,21,0,3,.5,104)
 for(let z of [-36,36]){
 box(station,steel,106,7,z,56,1.35,8.2)
 box(station,glass,106,9,z,56,3,7.6)
 box(station,steel,106,10.9,z,57,.6,8.5)
 for(let x=87;x<=129;x+=6)rails.push([x,8.7,z,.27,4.1,8,0xd0d8db])
 for(let x of [97,120])rails.push([x,3.45,z,1.5,6.9,4,0xaab4bd])
 }
 batch(station,cube,rails)
 let ring=group(g),rim=mesh(ring,new T.TorusGeometry(1,.026,8,100),flat(0xffcb59),143,24,0)
 rim.rotation.x=pi/2;rim.scale.set(22,69,30)
 let trip=group(g),track=line(trip,[[143,13,32],[131,12,36],[109,12,36],[93,12,36],[81,12,36]],gold,.86)
 let trail=line(trip,[[115,.27,38],[112,.27,68],[92,.27,87],[61,.27,94],[21,.27,96],[-24,.27,97],[-71,.27,97],[-104,.27,71],[-119,.27,38],[-112,.27,2],[-50,.27,0]],cyan,.79)
 let glow=group(g)
 let green=line(glow,[[-139,.48,6],[-116,.5,23],[-109,1,58],[-91,2,74],[-55,3,81],[5,1,80]],0x8cf2c6,1.15)
 let network=group(g),arcs=[]
 for(let [x,y,z] of [[-80,28,-41],[-70,24,42],[13,49,49],[32,51,-44]])arcs.push(line(network,[[-48,27,0],[-30,71,z*.7],[x,y,z]],cyan,.55))
 animate((i,t)=>{
 ring.visible=i===28||i===3;trip.visible=ring.visible;glow.visible=i===26||i===4;network.visible=i===27
 if(ring.visible){
 tag('光明站  ·  6 号线及支线',143,34,-45)
 tag('光明大道',144,1,89)
 if(i===28){tag('科学公园',-125,2,8);tag('C 口',100,17,-30)}
 if(i===3)tag('光辉大道',-17,1,122)
 track.reveal(i===28?0:t*2.9);trail.reveal(i===28?0:(t-.31)*1.48)
 }
 if(glow.visible)green.reveal(t*1.4)
 if(i===26){tag('景观坡道',-97,8,59);tag('公共广场',-85,2,-6)}
 if(i===27){arcs.forEach((a,k)=>a.reveal(t*2-k*.18));tag('展陈',-40,52,39);tag('公共核心',-64,35,0);tag('影院',-48,50,-46)}
 if(i===2){tag('城市 · 地标辨识',114,21,-10);tag('公园 · 开放包容',-106,5,30)}
 })
}
function portals(g){
 paving(g,66,'#596071')
 let trim=mat(0xb9c8d5,{metalness:.7,roughness:.24})
 box(g,0x0b1628,0,9,-14,46,4,1)
 for(let x of [-18,0,18])box(g,0x11233a,x,3.5,-13,x?8:4,7.5,1)
 for(let k of [-1,1]){
 let x=k*8,tone=k<0?0x53d4fa:0xffc06d
 let url=photo(k<0?33:23)
 box(g,flat(0xffffff,{map:url}),x,3.52,-15,12,7,.16)
 for(let j of [-1,1]){
 box(g,trim,x+j*6,3.6,-12,.49,7.5,5.9)
 box(g,flat(tone),x+j*5.84,3.6,-9,.15,7.5,.18)
 }
 box(g,flat(tone),x,7.33,-9,12.1,.16,.16)
 box(g,trim,x,7.68,-12,12.7,.51,6)
 let p=line(g,[[0,.05,8],[x*.65,.05,1],[x,.05,-10]],tone,.065)
 animate((i,t)=>p.reveal(i===29?t*1.4:1))
 put(g,new T.PointLight(tone,78,14),x,2,-8)
 }
 for(let j=0;j<24;j++)box(g,trim,0,9,-13+j,44,.28,.24)
 people(g,8,24,6,-4)
 animate(()=>{hemi.intensity=.68;sun.intensity=.4})
}
