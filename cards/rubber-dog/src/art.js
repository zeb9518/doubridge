const ink='#201916', yellow='#ffcd47', rose='#ff8679', paper='#fffaf0'
let ctx
function group(x,y,scale=1,angle=0,sy=scale){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,sy)
}
function done(){ctx.restore()}
function finish(fill,weight,color=ink){
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(weight){ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke()}
}
function oval(x,y,w,h,fill,weight=0,angle=0,color=ink){
  ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,Math.PI*2);finish(fill,weight,color)
}
function path(fill,weight,...parts){
  ctx.beginPath()
  for(const p of parts){
    if(p.length===0)ctx.closePath()
    if(p.length===2)ctx.lineTo(p[0],p[1])
    if(p.length===3)ctx.moveTo(p[0],p[1])
    if(p.length===4)ctx.quadraticCurveTo(...p)
    if(p.length===6)ctx.bezierCurveTo(...p)
  }
  finish(fill,weight)
}
function line(color,w,...parts){
  ctx.beginPath()
  for(const p of parts){
    if(p.length===2)ctx.lineTo(...p)
    if(p.length===3)ctx.moveTo(p[0],p[1])
    if(p.length===4)ctx.quadraticCurveTo(...p)
    if(p.length===6)ctx.bezierCurveTo(...p)
  }
  finish(null,w,color)
}
function label(str,x,y,size,color=ink,weight=700){
  ctx.font=weight+' '+size+'px "PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif'
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(str,x,y)
}
function heart(x,y,s,a,fill=rose,w=0){
  group(x,y,s/20,a)
  path(fill,w,[0,10],[-23,-6,-7,-17,0,-6],[8,-17,22,-6,0,10],[])
  done()
}
function star(x,y,size,angle=0){
  group(x,y,size/20,angle)
  path(yellow,2.2,[0,-12],[2,0,10,0],[2,2,0,12],[-1,3,-10,0],[-2,-2,0,-12],[])
  done()
}
function rays(x,y,k,angle){
  group(x,y,k,angle)
  line(ink,3,[-8,-7],[-15,-14],[-12,2,1],[-24,2],[-8,10,1],[-14,15])
  done()
}
// Hand-lettered title. Each glyph has its own baseline and slant.
function title(x,y,s){
  group(x,y,s)
  line('#ffdc70',13,[-78,23],[-18,16,47,23,81,17])
  group(-64,0,.56,-.105)
  const b=(...strokes)=>line(ink,9,...strokes)
  b([-44,-18],[-18,-19],[-30,-42,1],[-31,42],[-32,-14,1],[-36,2,-46,14],[-30,-8,1],[-20,3])
  b([4,-43],[-5,-29,-17,-22],[0,-36,1],[24,-37],[12,-23])
  b([-12,-19],[35,-22],[35,-6],[-12,-4],[-12,-19],[11,-18,1],[10,-7])
  b([9,-4],[-1,5,-15,9],[6,2,1],[24,16,19,49,3,37],[-14,23,1],[7,12],[-12,38,1],[13,22],[37,1,1],[20,14],[42,33])
  done()
  group(-2,1,.56,.052)
  b([-44,35],[-30,19,-31,-15,-32,-24],[37,-28],[31,-15],[1,-43,1],[1,-5])
  b([-30,-2],[26,-6],[16,26,-23,39],[-17,6,1],[-5,24,22,34,43,38])
  done()
  group(61,-1,.56,-.074)
  b([-40,-36],[-24,-25,-16,0,-21,32],[-23,44,-35,37],[-17,-40,1],[-25,-25,-44,-12],[-23,-8,1],[-30,4,-43,15])
  b([6,-43],[-1,-22,-11,-15],[1,-29,1],[39,-30],[41,6,40,51,18,37])
  b([-5,-7],[17,-9],[17,14],[-5,15],[-5,-7])
  done()
  group(-96,-16,1,.18)
  line(ink,3.6,[-4,1],[-15,-4],[2,-6,1],[-4,-17])
  done()
  group(97,-24,.95,.49)
  oval(0,4,8,6,ink);oval(-8,-3,2.9,4,ink,0,-.38);oval(0,-7,3,4.3,ink);oval(8,-3,2.9,4,ink,0,.36)
  done()
  done()
}
function tie(d,x,y,s,a,flip){
  group(x,y,s,a,s*flip)
  path(d.coat,11,[-21,-4],[-68,-43,-32,-59,-17,-44],[-12,-67,18,-64,17,-42],[43,-59,64,-35,21,-5],[])
  line(ink,9,[-8,-8],[-15,-25],[11,-9,1],[16,-20])
  path('#f6f3e8',9,[-28,-9],[-23,-18,23,-16,28,-10],[36,5,12,6,0,5],[-12,6,-34,5,-28,-9],[])
  done()
}
function face(id,t,emotion,flap,blink,icon=false){
  const d=dogs[id],pointy=id===2||id===3
  if(pointy){
    for(const side of [-1,1]){
      group(0,0,side,0,1)
      group(61,-64,1,flap*side*.28)
      path(d.ear,0,[-40,-3],[-15,-80,28,-76,25,7],[-37,15],[])
      line(ink,11,[-40,-7],[-14,-79,29,-75,25,8])
      done()
      if(!icon)line(ink,7,[95,-43],[102,-46],[98,-30,1],[105,-30])
      done()
    }
  }
  if(id===0){
    path(d.muzzle,0,[-90,3],[-84,-28,-41,-20,-24,-22],[11,-17,72,-38,87,2],[100,61,55,73,0,73],[-70,73,-99,40,-90,3],[])
  }
  if(id===3){
    path('#fffefa',0,[-91,16],[-86,-13,-67,-9,-53,-18],[-41,-52,-24,-49,0,-37],[35,-51,52,-40,58,-19],[86,-12,98,-4,89,29],[81,74,28,85,0,85],[-68,84,-95,67,-91,16],[])
    oval(-10,-59,6,9,'#fffefa',0,-.6); oval(10,-56,5,7,'#fffefa',0,.6)
  }
  if(!pointy){
    for(const side of [-1,1]){
      group(0,0,side,0,1)
      group(65,-57,1,-.12+flap*side*.33-emotion*.09)
      if(id===0){
        path(d.ear,10,[1,-6],[35,-9,58,60,19,76],[-2,84,-10,59,1,26])
      }else if(id===1){
        path('#171412',8,[-13,-19],[1,-23,55,-18,44,4],[38,25,6,24,-13,-19],[])
      }else{
        path(d.ear,10,[-13,-17],[26,-24,66,-9,36,15],[13,34,-12,36,-8,10])
      }
      done();done()
    }
  }
  const eyeY=id===1?-51:id===0?-43:-35
  if(blink){
    for(const q of [-1,1])line(ink,5,[q*7,eyeY],[q*13,eyeY-6,q*19,eyeY])
  }else{
    oval(-13,eyeY,3.9,4.2,ink);oval(12,eyeY+1,3.3,3.5,ink)
  }
  if(id===3 || emotion>.15){
    oval(-67,14,13,10,'#ffa699',0,.12)
    oval(68,13,13,10,'#ffa699',0,-.11)
  }
  if(id===1){
    line(ink,11,[-61,34],[-57,-47,48,-51,58,35])
    line(ink,7,[-8,39],[0,29,0,15],[2,30,9,39])
  }
  const radius=[50,41,69,59,60][id], deep=[35,19,27,27,29][id]
  group(0,id===1?-23:1,radius/55,Math.sin(t*2)*.012,deep/34)
  path('#110f0e',0,[-55,3],[-56,-25,-29,-35,-4,-34],[34,-35,56,-23,55,2],[56,27,29,34,0,34],[-32,34,-55,27,-55,3],[])
  oval(-25,-17,8,3.6,'#483f39',0,-.36)
  done()
  if(id===3||id===4||emotion>.1){
    const y=id===1?40:43
    group(id===1?0:12,y,.9+emotion*.1,.01)
    path('#ff887e',7,[6,4],[0,38+emotion*9,57,33+emotion*10,40,-4],[])
    line(ink,4,[23,2],[26,13+emotion*4])
    line(ink,8,[-21,3],[11,5,49,-6])
    done()
  }else if(id!==1)oval(1,50,4.8,5.2,ink)
}
function avatar(id,x,y,s,active){
  group(x,y,s)
  if(active){
    oval(0,3,30,30,ink)
    oval(0,0,30,30,yellow,2.7)
  }else oval(0,1,27.5,27.5,'#fffdf7',1.8,0,'#d2bd94')
  group(0,1,active ? .206 : .18)
  oval(0,0,95,88,dogs[id].coat,11)
  face(id,0,0,0,false,true)
  done()
  done()
}
function bone(x,y,s,a){
  group(x,y,s,a)
  path('#eba248',3.3,[-17,-8],[-23,-27,-42,-12,-31,0],[-43,12,-23,26,-17,10],[17,10],[24,27,43,10,31,0],[43,-11,23,-25,17,-8],[])
  path('#ffce77',2.8,[-17,-11],[-23,-28,-42,-15,-31,-3],[-43,8,-23,22,-17,6],[17,6],[24,22,43,7,31,-3],[43,-15,23,-29,17,-11],[])
  for(const k of [-10,0,10])oval(k,-2,1.9,2.1,'#a36131')
  line('#fff0bc',2.7,[-29,-11],[-27,-16,-24,-13])
  done()
}
// Trace both edges along the moving spine. Round caps and interior discs
// keep a deep fold filled when the two edges cross.
function tube(nodes,from,to,radius,color){
  const points=[]
  for(let i=from;i<=to;i++){
    const n=nodes[i],a=nodes[Math.max(from,i-1)],b=nodes[Math.min(to,i+1)]
    const len=Math.hypot(b.x-a.x,b.y-a.y)||1
    const r=radius(i),dx=(b.y-a.y)/len*r,dy=(a.x-b.x)/len*r
    points.push({x:n.x+dx,y:n.y+dy},{x:n.x-dx,y:n.y-dy})
  }
  ctx.fillStyle=color
  ctx.beginPath()
  for(let j=0;j<points.length;j+=2)ctx.lineTo(points[j].x,points[j].y)
  for(let j=points.length-1;j>0;j-=2)ctx.lineTo(points[j].x,points[j].y)
  ctx.closePath();ctx.fill()
  ctx.beginPath()
  for(let i=from;i<=to;i++){
    const n=nodes[i],r=radius(i)
    ctx.moveTo(n.x+r,n.y);ctx.arc(n.x,n.y,r,0,Math.PI*2)
  }
  ctx.fill()
}
function drawDog(pet){
  const {nodes:rings,id,d,r,time:t,stretch,grip,wobble,love,tongue}=pet
  const h=rings[0], tail=rings[N]
  const compress=Math.max(0,1-stretch)
  const pinch=grip?.i
  const wide=Math.pow(stretch,-.48)
  const angle=clamp((rings[3].x-h.x)/r*.64,-.62,.62)+wobble*.13
  const endAngle=clamp((tail.x-rings[N-3].x)/r*.65,-.64,.64)-wobble*.16
  const squish=pet.squish*1.8
  function radius(i){
    const f=Math.sin(i/N*Math.PI)
    const nip=grip && grip.travel>3 ? .115 : .064
    const press=grip?nip*Math.exp(-Math.pow((i-pinch)/2.9,2)):0
    return r*(.96+.028*f+.012*Math.sin(i*.76+t*.5)+(wide-1)*(.52+.6*f)+squish*.1-press+(pet.air||0)*(.14+.73*f*f))
  }
  const hr=radius(0),tr=radius(N)
  const lineWidth=r*.098
  tie(d,h.x+Math.sin(angle)*hr*1.115,h.y-Math.cos(angle)*hr*1.115,hr*.0101,angle+wobble*.32,1)
  tie(d,tail.x-Math.sin(endAngle)*tr*1.113,tail.y+Math.cos(endAngle)*tr*1.113,tr*.0105,endAngle,-1)
  tube(rings,0,N,i=>radius(i)+lineWidth,ink)
  tube(rings,0,N,radius,d.coat)
  if(id===0){
    const start=rings.findIndex(n=>dist(n,h)>hr*1.65)
    if(start>0&&start<N){
      tube(rings,start,N,i=>radius(i)*(.68+.024*Math.sin(i/N*Math.PI)),d.belly)
    }
  }else if(id===2||id===3){
    const start=id===2?2:1
    tube(rings,start,N,i=>radius(i)*(id===2?.80:.73),d.belly)
    if(id===2)oval(tail.x,tail.y,tr*.973,tr*.97,d.belly)
  }
  const smile=clamp(tongue*4,0,1)
  group(h.x,h.y,hr/96,angle,hr/96*(1-.36*compress-.13*squish))
  // The head stays legible even when the rest of the dog folds over it.
  if(dist(tail,h)<hr*1.55 || stretch<.89)oval(0,0,96,93,d.coat)
  face(id,t,smile,wobble+Math.sin(t*2.2)*.06,t%3.85>3.7||pet.squish>.21||stretch>1.46)
  if(pet.wear>=0)badge(pet.wear,0,0,1)
  done()
  if(love>0){
    for(let i=0;i<3;i++){
      const f=1-love
      ctx.globalAlpha=clamp(love*3,0,1)
      heart(h.x+(i-1)*hr*(.85+f*.6),h.y-hr*(.65+(i%2)*.44+f*1.08),hr*(.22+.17*Math.sin(Math.PI*f)),(i-1)*.38,rose,1.6)
    }
    ctx.globalAlpha=1
  }
}
function speaker(x,y,s,on){
  group(x,y,s)
  oval(0,0,18,18,'#fffef9',2.2)
  path(ink,2,[-10,-3],[-6,-3],[0,-8],[0,8],[-6,3],[-10,3],[])
  if(on){
    line(ink,2,[4,-4],[8,0,4,4],[7,-7,1],[14,0,7,7])
  }else line(ink,2.5,[5,-3],[11,3],[5,3,1],[11,-3])
  done()
}
function backdrop(w,h,mid,s,foot){
  ctx.fillStyle=paper;ctx.fillRect(0,0,w,h)
  group(mid,foot,s)
  const width=w/s, height=(h-foot)/s
  ctx.beginPath()
  const left=-Math.ceil(width/48)*24
  ctx.moveTo(left,height)
  ctx.lineTo(left,0)
  for(let x=left;x<width/2;x+=24)ctx.quadraticCurveTo(x+12,-13,x+24,0)
  ctx.lineTo(width/2+30,height);ctx.closePath()
  ctx.fillStyle='#fff0c5';ctx.fill();ctx.clip()
  ctx.fillStyle='rgba(251,192,70,.19)'
  for(let x=left;x<width/2;x+=28)ctx.fillRect(x,-15,14,height+16)
  for(let y=0;y<height;y+=28)ctx.fillRect(left,y,width+60,14)
  done()
}
