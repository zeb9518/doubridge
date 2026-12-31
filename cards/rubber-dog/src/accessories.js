function pill(x,y,w,h,fill,stroke=2.4){
  const a=w/2,b=h/2
  group(x,y)
  ctx.beginPath()
  ctx.arc(-a+b,0,b,Math.PI/2,Math.PI*1.5)
  ctx.arc(a-b,0,b,-Math.PI/2,Math.PI/2)
  ctx.closePath()
  finish(fill,stroke)
  done()
}
function prizeStar(x,y,s,ang=0){
  group(x,y,s,ang)
  path('#ffd343',2.6,[0,-22],[3,-23,8,-8],[26,-9,21,-3,14,4],[20,23,13,20,0,14],[-16,23,-18,20,-14,4],[-29,-6,-23,-10,-8,-8],[-3,-23,0,-22],[])
  oval(-5,1,1.65,2.6,ink);oval(5,1,1.65,2.6,ink)
  line(ink,1.8,[-2,5],[0,8,2,5])
  line('#fff8ca',3,[-3,-10],[0,-16])
  done()
}
function bubbleArt(x,y,r,shade){
  group(x,y,r/23)
  oval(0,0,22,22,['#b5ecfb99','#ffcadc99','#c7c2ff99'][shade],2.1,0,['#489dbe','#d67898','#9380cb'][shade])
  line('#fff',4.4,[-16,-5],[-14,-13,-6,-15])
  line('#fffcbb',2.9,[6,17],[14,15,16,9])
  oval(0,-16,2.2,2.2,'white')
  done()
}
function propArt(j,x,y,k,angle=0,t=0){
  group(x,y,k,angle)
  if(j===0){
    oval(0,0,22,22,'#ff795e',2.8)
    line('#ffe78c',6,[-20,-4],[-9,-3,0,-10,2,-20],[1,20,1],[4,9,13,3,20,5])
    oval(-7,-13,5,2.5,'#fff7d3',0,-.55)
    oval(0,0,22,22,null,2.8)
  }
  if(j===1){
    group(0,2,1,-.53)
    pill(0,11,9,32,'#ff979b')
    oval(0,-9,13,14,'#84e2e7',2.4)
    oval(0,-9,7.5,8.5,'#fff9eb',2)
    done()
    bubbleArt(11,-18,8,0);bubbleArt(20,-6,5,1)
  }
  if(j===2){
    group(0,0,1,-.67)
    path('#ff96b4',2.7,[0,18],[-18,11,-12,-13,0,-26],[5,-23,13,-13,12,-6],[6,1],[12,-1],[14,13,0,18],[])
    line(ink,2.7,[0,-11],[0,25],[-6,2,1],[0,8])
    done()
  }
  if(j===3){
    const shift=Math.sin(t)*4
    line(ink,4.2,[0,-6],[0,-19+shift])
    pill(0,-18+shift,27,7,'#ffab72')
    path('#8adabe',2.6,[-11,-8],[11,-8],[11,18],[-11,18],[])
    line('#edfff5',3,[-6,-3],[-6,9])
    pill(0,19,34,7,'#ffe792')
    line(ink,3,[11,10],[21,13,25,7,19,-1])
  }
  if(j===4)prizeStar(0,0,1,.13)
  done()
}
function badge(j,x,y,k){
  group(x,y,k)
  if(j===0){
    group(-10,-88,1,-.15)
    path('#ff7859',8,[-75,17],[-75,-65,48,-69,61,8],[27,17,-42,20,-75,17],[])
    path('#ffb65f',7,[-75,15],[-40,-2,17,-4,56,4],[107,11,121,32,63,26],[-26,14,-75,15],[])
    oval(-12,-18,12,12,paper,4)
    done()
  }
  if(j===1){
    group(63,-78,1,.4)
    for(let i=0;i<6;i++){
      group(0,0,1,i*Math.PI/3)
      oval(0,-26,15,21,'#fffef9',5)
      done()
    }
    oval(0,0,18,18,yellow,5)
    done()
  }
  if(j===2){
    group(-53,-88,1,-.37)
    path('#ff7287',7,[0,0],[-63,-68,-61,54,-5,15],[62,56,65,-66,0,0],[])
    oval(0,4,14,16,'#ffbcba',6)
    done()
  }
  if(j===3){
    group(0,-37,1,-.04)
    line(ink,9,[-90,-11],[88,-11])
    for(const side of [-1,1]){
      group(38*side,0,1)
      path('#333343',6,[-32,-10],[32,-10],[36,39,-34,39,-32,-10],[])
      line('#b7edf2',5,[-12,9],[0,-3],[0,11,1],[10,1])
      done()
    }
    done()
  }
  if(j===4){
    group(2,-89,1,.1)
    path(yellow,7,[-47,16],[-58,-45],[-24,-20],[0,-61],[24,-20],[58,-45],[47,16],[])
    oval(0,-6,9,12,rose,4)
    line(ink,5,[-46,5],[45,5])
    done()
  }
  done()
}
function tinyBook(x,y,k){
  group(x,y,k,-.13)
  path('#ff9987',2.3,[-11,-14],[9,-14],[11,-14,11,-10],[11,12],[-8,12],[-12,12,-12,8],[])
  line(ink,2,[-7,-13],[-7,11])
  line(paper,2,[-6,9],[8,9])
  star(2,-2,11)
  done()
}
function chest(x,y,k){
  group(x,y,k,.06)
  oval(-5,-7,7,7,rose,2)
  oval(5,-7,7,7,'#85dbcb',2)
  path('#ffa04c',2,[-14,-5],[14,-5],[12,11],[-12,11],[])
  pill(0,-4,32,6,yellow,2)
  heart(0,4,9,0,paper)
  done()
}
function drawPlayControls(room){
  const {mid,s,foot,row,gap,id,touch}=room.a
  group(mid,foot-31*s,s)
  pill(-125,2,101,36,ink)
  pill(-125,0,101,36,'#fffefa')
  tinyBook(-157,0,.86)
  label('贴纸 '+room.total,-114,1,14)
  pill(125,2,101,36,ink)
  pill(125,0,101,36,room.open?'#bfe9d6':yellow)
  if(room.open)avatar(id,94,0,.47,false)
  else chest(94,0,.81)
  label(room.open?'换狗狗':'玩具盒',139,1,15.5)
  if(room.open){
    const j=room.tool
    label(toys[j][0],0,-7,20)
    const progress=room.count[id*5+j],num=toys[j][2]
    if(progress===num)label(room.chain>num?'× '+room.chain:'已收集',0,13,12,'#866137')
    else for(let i=0;i<num;i++)oval((i-(num-1)/2)*11,12,3.65,3.65,i<progress?rose:'#f4e8d1',1,0,'#916e4d')
  }else{
    const name=dogs[id].name
    label(name,0,0,21)
    for(const dir of [-1,1]){
      group(dir*(name.length*10.5+8),0,dir,0,1)
      line(ink,2.7,[0,-4],[7,-8],[1,4,1],[8,6])
      done()
    }
  }
  done()
  for(let i=0;i<5;i++){
    const x=mid+gap*(i-2)
    if(!room.open){
      avatar(i,x,row+(i===id?-4:0)*s,s*(touch?.i===i ? .93 : 1),id===i)
      continue
    }
    const active=room.tool===i
    group(x,row-(active?5:0)*s,s*(touch?.key==='tool'+i ? .94 : 1))
    if(active)oval(0,3,30,30,ink)
    oval(0,0,active?30:27,active?30:27,active?toys[i][4]:'#fffefa',active?2.7:1.9,0,active?ink:'#bc9969')
    propArt(i,0,0,.8)
    if(room.has(id,i))star(20,-21,15)
    done()
  }
}
function drawRainbow(room){
  const pts=room.rainbow,s=room.a.s
  if(pts.length<2)return
  for(let k=0;k<5;k++){
    for(let i=1;i<pts.length;i++){
      const p=pts[i-1],q=pts[i],y=(k-2)*8*s
      ctx.globalAlpha=Math.min(1,q.t*2)
      line(colors[k],9*s,[p.x,p.y+y],[q.x,q.y+y])
    }
  }
  ctx.globalAlpha=1
}
function drawProps(room){
  const {a,tool:j,prop:q,timer:t}=room
  const s=a.s
  if(j===0)propArt(0,q.x,q.y,1.16*s,q.angle)
  if(j===1){
    for(const b of room.bubbles)bubbleArt(b.x,b.y,b.r*(1+Math.sin(b.t*3)*.04),b.shade)
    propArt(1,q.x,q.y,s*1.2,.11*Math.sin(t*4))
  }
  if(j===2)propArt(2,q.x,q.y,s*1.48,(a.touch?.type==='feather' ? .55 : .18)*Math.sin(t*15))
  if(j===3){
    group(q.x,q.y,s)
    propArt(j,0,0,1.28,0,a.touch?.type==='pump'?t*28:0)
    pill(0,40,52,9,paper,1.8)
    if(room.air>.02)line('#4bb08f',5,[-21,40],[-21+42*room.air,40])
    done()
  }
  if(j===4){
    propArt(4,q.x,q.y,s*(1.03+Math.sin(5*t)*.08),Math.sin(t*2)*.23)
    star(q.x+23*s,q.y-18*s,11*s)
  }
  for(const p of room.fx){
    group(p.x,p.y,s*Math.min(1,p.life*4),p.life*13)
    oval(0,0,3,6,p.c,1)
    done()
  }
}
function drawAlbum(room){
  const {a}=room,{s,mid,top,H}=a
  group(mid,top+H/2,s)
  const ty=Math.max(-365,-H/(2*s)+54)
  oval(-151,ty,21,21,'#fff',2.5)
  line(ink,3,[-145,ty-9],[-155,ty],[-145,ty+9])
  line('#ffdd75',12,[-74,ty+14],[0,ty+10,74,ty+14])
  label('狗狗贴纸册',0,ty,28)
  tinyBook(105,ty,1.24)
  label(room.total===25?'全部收集啦！':'已收集  '+room.total+' / 25',0,Math.min(ty+45,-283),17,'#875b35')
  for(let j=0;j<5;j++){
    const x=(j-2)*66
    propArt(j,x,-216,.78)
    label(toys[j][3],x,-182,13)
  }
  for(let id=0;id<5;id++)for(let j=0;j<5;j++){
    const y=(id-2)*78+13,x=(j-2)*66,got=room.has(id,j),selected=room.wear[id]===j
    group(x,y,1)
    oval(0,2,28.5,28.5,selected?ink:'#e1d3b7')
    oval(0,0,28.5,28.5,got?toys[j][4]:'#fffef9',selected?2.6:1.5,0,got?ink:'#d4c3a4')
    if(!got)ctx.globalAlpha=.42
    group(0,3,.182)
    oval(0,0,95,88,dogs[id].coat,11)
    face(id,0,0,0,false,true)
    if(got)badge(j,0,0,1.14)
    done()
    ctx.globalAlpha=1
    if(selected)star(20,-23,16)
    if(!got){
      pill(0,24,33,15,'#f9ebd5',0)
      label(room.count[id*5+j]+'/'+toys[j][2],0,24,11,'#755332')
    }
    done()
  }
  label('每只狗集齐一排，就有彩虹拖尾',0,-258,14,'#865732',600)
  label('点灰色贴纸去收集，点彩色贴纸穿戴或摘下',0,240,14,'#714c32',600)
  pill(0,303,168,48,ink)
  pill(0,300,168,48,yellow,2.7)
  label('继续捏捏',0,300,20)
  done()
}
