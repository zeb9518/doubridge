const sides=[-1,1]
function blaze(t){
  at(0,-45,0,1,1+.04*sin(15*t),()=>{
    ink('M-104 16 Q-158 -8 -157 -141 L-137 -123 Q-144 -160 -119 -219 L-108 -191 Q-99 -240 -62 -270 L-54 -236 Q-11 -274 -19 -311 Q38 -298 51 -231 L79 -254 Q77 -221 89 -205 L111 -223 Q139 -194 133 -126 L153 -154 Q170 -31 112 13Z','#ff5b35',5)
    ink('M-96 5 Q-143 -63 -123 -119 L-107 -94 Q-117 -166 -78 -203 L-73 -163 Q-21 -207 -9 -259 Q29 -223 32 -182 L56 -212 Q49 -149 80 -148 L105 -176 Q101 -117 125 -101 L132 -119 Q147 -45 95 8Z','#ffb733',0)
  })
}
function eyes(p,d,t,dir,look,blink){
  const goofy=['bolt','work','stink','orbit','ufo','hole','fire','dizzy','wake','shock','chase'].includes(p)
  const narrow=['tea','phones','sleep','glare','ring'].includes(p)
  const shut=['steam','duet','horn','dodge','laugh','sneeze','sour','squish','slap'].includes(p)||p==='wink'&&d===dir
  at(d*(goofy?53:47),-193+(d===-1?0:2)+(goofy?d*6:0),d*.16+(goofy?d*.13:0),1,1,()=>{
    if(shut||blink){
      oval(0,3,39,20,white,5.2)
      if(['laugh','sneeze','sour'].includes(p)){
        at(0,3,0,d,1,()=>ink('M14 -10 L-12 0 L13 9',null,5))
      }else ink('M-24 0 Q0 10 24 1',null,5)
      return
    }
    const ry=narrow?26:p==='fire'?28:goofy?37:34
    oval(0,0,goofy?43:42,ry,white,5.6,K)
    let x=look.x,y=look.y
    if(p==='smug'){x-=d*3;y-=2}
    if(p==='fire'||p==='lift'){x=5*d;y=-15}
    if(p==='chase'){x=16;y=-8}
    if(p==='tongue'||p==='catch'){x=-14*d;y=9}
    if(p==='wink'){x=dir*10;y=1}
    if(p==='shrug'){x=12;y=-11}
    if(['dizzy','hole','orbit'].includes(p)){
      c.rotate(t*9*d)
      ink('M1 1 C-8 -3 1 -11 6 -5 C17 9 -9 18 -14 3 C-21 -17 6 -25 17 -11 Q25 -3 20 9',null,4)
    }else if(p==='sleep'||p==='tea'||p==='phones'){
      ink('M-30 -3 Q-2 8 30 -2',null,5)
    }else{
      if(narrow){x=-5*d;y=0}
      const r=p==='glare'?16:goofy?6:p==='smug'?10:9
      oval(x,y,r,r*.97,K,0)
      if(narrow){
        ink('M-40 -3 Q-37 -27 0 -26 Q34 -28 41 -4 Q0 2 -40 -3Z','#c2ca68',4.4)
        ink('M-27 25 Q-3 39 18 31',null,3.6)
      }
    }
    if(['wake','glare','fire'].includes(p)){
      at(0,-ry+2,0,d,1,()=>ink('M-33 11 Q-20 3 -9 -12',null,8))
    }
  })
}
function mouth(p,t,dx,dy){
  const dark='#66162a',lip='#fc7382'
  if(['laugh','fire','sneeze','wake','chase'].includes(p)){
    at(0,-136,0,1,.88+.15*sin(19*t),()=>{
      if(p==='wake'){
        ink('M-45 -13 Q0 -19 45 -10 L37 18 Q0 10 -40 16Z',white,5)
        ink('M-43 -11 L-30 12 L-18 -13 L-5 12 L7 -13 L20 13 L31 -11 L39 10',null,3.4)
      }else if(p==='fire'){
        ink('M-46 11 Q-45 -13 -3 -18 Q36 -19 46 11 Q44 21 -43 17Z',dark,5)
      }else{
        const m=ink('M -43 -10 Q-10 -4 40 -12 Q39 23 3 30 Q-36 27 -43 -10Z',dark,5)
        c.save();c.clip(m);oval(4,26,24,13,lip,3);c.restore()
      }
    })
  }else if(['long','tongue','catch'].includes(p)){
    const x=p==='long'?dx:p==='catch'?95:3
    const y=p==='long'?dy:p==='catch'?-92:33
    const f=p==='catch'?.16+.84*Math.pow(Math.max(0,sin(t*6)),.4):1
    const curve='M0 -140 Q'+(x*f*.35)+' '+(-132+y*f*.55)+' '+x*f+' '+(-140+y*f)
    ink(curve,null,31,K);ink(curve,null,22,lip)
    ink('M0 -140 l'+x*f*.26+' '+(y*f*.29+3),null,2.8)
    ink('M-29 -140 Q-4 -145 27 -140',null,5)
  }else if(['shock','dizzy','belly','lift','work','snow','hole','orbit','alien','duet','freeze','ufo','bomb','rock','bald'].includes(p)){
    oval(1,-140,16,p==='shock'?25:11+sin(t*12)*3,dark,5)
  }else if(['pout','balloon','glare'].includes(p)){
    ink('M-21 -128 Q-2 -168 20 -128',null,5.2)
  }else if(p==='sour'){
    ink('M-20 -150 Q18 -149 -3 -141 Q13 -127 -20 -131',null,5.3)
  }else if(['smug','wink','ring','phones','shave','tea','dodge'].includes(p)){
    ink(p==='wink'?'M-30 -148 Q-4 -126 29 -151 L19 -129 Q0 -113 -23 -134Z':'M-24 -147 Q-1 -116 22 -148',p==='wink'?white:null,5.5)
    if(p==='wink')ink('M-7 -137 L-5 -125 M7 -139 L6 -125',null,3)
  }else{
    ink(p==='slap'?'M-40 -138 L-19 -144 L-9 -139 L6 -143':'M-10 -139 L10 -140',null,5.4)
  }
}
function palm(x,y,a,skin){
  at(x,y,a,1,1,()=>{
    ink('M-12 8 Q-27 -4 -22 -9 Q-19 -13 -12 -7 Q-19 -22 -12 -23 Q-8 -25 -5 -14 Q-4 -29 2 -28 Q8 -27 6 -14 Q13 -26 18 -20 Q21 -17 13 -7 Q24 -11 23 -5 Q22 1 10 7',skin,4.2)
  })
}
function limb(path,skin,w=24){
  ink(path,null,w+10);ink(path,null,w,skin)
}
function arms(p,skin,t){
  if(['smug','glare','wink','pout'].includes(p)){
    // Both sleeves cross in front, with the inner ends disappearing into the fold.
    ink('M-84 -83 Q-102 -33 -50 -28 Q-7 -23 37 -60 Q48 -82 18 -90 Q-11 -100 -42 -72',skin,5.3)
    ink('M76 -85 Q96 -45 58 -20 Q21 1 -41 -35 Q-71 -52 -49 -74 Q-31 -94 25 -65',skin,5.3)
    ink('M-19 -25 Q3 -46 25 -65 Q45 -83 59 -68',null,5)
    return
  }
  for(const d of sides)at(0,0,0,d,1,()=>{
    const z=sin(10*t+2*d)
    if(['fire','wake','shock','lift','chase','ufo','hole','orbit','alien','steam','bald'].includes(p)){
      const h=-167+z*10
      limb('M90 -62 Q120 -92 139 '+h,skin,19)
      palm(139,h,.34+.16*z,skin)
    }else if(['ring','sneeze','laugh','sour','horn','duet','stink','suck','pepper','bomb'].includes(p)){
      const high=['ring','duet','horn'].includes(p),x=high?106:p==='sneeze'?18:54,y=high?-152:p==='sneeze'?-108:-66+z*6
      limb('M86 -77 Q117 '+(high?-78:-10)+' '+x+' '+y,skin,28)
      if(high)palm(x,y,-.2,skin)
    }else if(['shrug','dizzy','slap','stretch','long'].includes(p)){
      const h=-94+d*12+z*5
      limb('M91 -74 Q132 -20 143 '+h,skin,19)
      palm(143,h,d*.2,skin)
    }else if(p==='sleep'){
      limb('M89 -63 Q71 -20 20 -32',skin,32)
    }else{
      ink('M78 -85 Q90 -62 76 -22',null,5)
    }
  })
}
function frog(p,t,opts={}){
  const {dx=0,dy=0,side=1,look={x:0,y:0},blink=false,hot=0}=opts
  const skin=opts.master&&['smug','glare','tea','wink','pout','dodge'].includes(p)?'#edc558':p==='bolt'?'#474150':p==='alien'?'#a88dde':p==='pepper'||p==='steam'?'#ff956a':p==='freeze'?'#93d4d8':p==='fire'?'#f7ba49':p==='shock'||p==='wake'?'#e2c442':hot>=70?'#c7c560':'#c3cd70'
  const puff=['pout','balloon'].includes(p)
  if(p==='fire')blaze(t)
  if(p==='hole'||p==='orbit'){
    at(0,-127,t*2.1,1,1,()=>{
      oval(0,0,161,161,'#342549',6)
      oval(0,0,125,124,'#14111a',5)
      for(let i=0;i<4;i++){
        c.rotate(PI/2)
        ink('M-158 4 Q-149 -115 -24 -140 Q-78 -123 -108 -52',null,6,'#b59cff')
        star(116,90,.72,.3,white)
      }
    })
  }
  const pull=p==='stretch'?dx:0
  const left=Math.min(0,pull),right=Math.max(0,pull)
  const cheek=puff?20:0
  const edgeL=-122+left-cheek,edgeR=122+right+cheek
  const body='M-107 0 Q-105 -49 -93 -93 C'+(edgeL-16)+' -118 '+edgeL+' -185 -64 -196 Q-6 -216 66 -197 C'+edgeR+' -186 '+(edgeR+15)+' -123 94 -93 Q102 -62 109 0'
  const face=ink(body,skin,0)
  c.save();c.clip(face)
  for(const d of sides){
    const x=(98+cheek*.74)*d+(d===-1?left:right)*.69
    oval(x,-135,26+cheek*.3+Math.abs(pull)*.07,30,pink,5,K,d*.33)
    for(let n=-1;n<=1;n++)ink('M'+(x+n*8-2)+' -130 l4 -9',null,2.8,'#ec565e')
  }
  c.restore();ink(face,null,5.5)
  for(const d of sides)eyes(p,d,t,side,look,blink)
  if(['laugh','shock'].includes(p))for(const d of sides){
    at(d*68,-170,0,d,1,()=>ink('M-5 1 Q8 1 11 29 Q11 42 0 38 Q-7 36 -4 23Z','#88ddfb',3.3))
  }
  mouth(p,t,dx,dy);arms(p,skin,t)
  if(opts.master&&['smug','glare','pout','wink','tea'].includes(p)){
    for(let i=0;i<11;i++){
      const a=i*PI/10
      oval(cos(a)*86,-96+82*sin(a),10,10,'#9f6047',3.2)
    }
    star(0,-19,.95,.1)
  }
  extras(p,t,skin)
  if(p==='sleep'){
    for(let i=0;i<3;i++)at(90+16*i,-202-22*i+4*sin(3*t-i),.25,1,1,()=>label('Z',0,0,17+i*4))
  }else if(['glare','wake'].includes(p))anger(109,-220,1.2,.21*sin(6*t))
  else if(p==='catch'||p==='chase')prop(1,116+cos(7*t)*24,-229+sin(t*5)*30,.75,t*.35,t)
  else if(p==='laugh'||p==='sneeze')prop(0,116+8*sin(t*21),p==='sneeze'?-181:-83,1.42,-1.55+.36*sin(20*t))
  else if(p==='ring')prop(2,-117,-193+6*sin(34*t),1.23,sin(27*t)*.35)
  else if(p==='sour'||p==='shock')prop(3,6,-65,1.2,.16*sin(15*t))
  else if(p==='belly')for(let j=0;j<3;j++)at(-26+j*23,-64,0,1,1,()=>ink('M0 -15 L-5 -7 L2 1 L-4 9 L1 17',null,4))
}
function extras(p,t,skin){
  const z=sin(t*8),w=sin(t*22)
  const steam=()=>{
    for(let i=-1;i<=1;i++)at(i*31,-231+z*6,0,1,1,()=>{
      const curve='M0 0 Q-14 -10 0 -21 Q11 -30 0 -39'
      ink(curve,null,9,white);ink(curve,null,3,'#9b8c80')
    })
  }
  switch(p){
    case 'suck':case 'stink':
      at(0,-143,.83+z*.16,2.46,2.46,()=>prop(4,-11,-15,1,-.55))
      if(p==='stink')prop(5,75,-205,1.65,1+z*.14)
      break
    case 'sock':
      prop(5,-136,-115,1.6,-.4+z*.23)
      ink('M-43 -145 Q-18 -166 29 -151 Q52 -138 29 -112 Q-7 -96 -38 -119 Z','#585450',5)
      for(const d of sides){
        oval(d*34,-124,16,18,'#a9a2a0',4)
        for(let n=-1;n<=1;n++)oval(34*d+n*6,-124,1.7,7,K,0)
      }
      break
    case 'horn':case 'duet':
      prop(6,-138,-119,1.55,-.25+z*.1)
      if(p==='duet')prop(2,132,-138,1.45,.22*w)
      for(let i=0;i<3;i++)at(-96+i*17,-126-i*4,-.15,1,1,()=>ink('M0 -12 Q9 0 0 14',null,4,red))
      break
    case 'pepper':
      at(2,-140,1.37+z*.13,.37,.45,()=>blaze(t))
      oval(1,-139,28,17,'#7c202b',5)
      prop(7,18,-57,1.55,.4);break
    case 'shave':case 'bald':
      prop(8,97+10*z,-186,1.45,-.5)
      star(-15,-214,1.1+.22*z,.2);star(10,-237,.65)
      if(p==='bald')for(let d of sides)ink('M'+d*67+' -158 l'+d*13+' 55',null,10,'#70d5fc')
      break
    case 'bomb':
      at(0,-230+z*3,.035*w,1,1,()=>{
        ink('M-84 22 C-130 13 -114 -36 -79 -30 C-77 -69 -40 -61 -27 -48 C-19 -87 24 -70 28 -49 C49 -70 86 -47 75 -25 C124 -37 122 26 82 22 Q73 0 41 3 Q16 8 2 21 Q-45 -21 -84 22Z','#3b3131',5)
        ink('M-73 -14 Q-65 -33 -54 -26 M26 -32 Q36 -45 47 -34',null,6,'#71605a')
      });break
    case 'freeze':case 'snow':
      if(p==='freeze'){
        box(-130,-246,260,249,25,'#7adffd60',5,'#43728a')
        ink('M-111 -126 L-54 -218 M-108 -88 L-79 -136 M73 -34 L108 -91',null,10,'#ffffffc7')
      }else{
        ink('M-122 -45 Q-137 -86 -93 -81 Q-68 -95 -41 -75 Q-23 -111 0 -84 Q42 -105 61 -76 Q130 -92 122 -41Z','#f4ffff',4)
        ink('M-128 -52 Q-105 1 -66 4 L70 3 Q117 -10 130 -52Z','#9dddfb',5)
        prop(8,87+25*z,-220,1.4,2.1)
      }
      break
    case 'work':case 'quit':
      if(p==='work'){
        for(const d of sides)oval(d*48,-189,42,34,'#5aaac920',5)
        prop(11,0,-61,2.87,.07*z)
        for(const d of sides)limb('M'+d*85+' -69 L'+d*53+' -47',skin,24)
      }else{
        box(-96,-91,192,83,8,white,5);label('我 辞 职',0,-49,34,red)
        for(let i=0;i<9;i++)at(cos(i*4)*143,-215+(t*120+i*75)%203,i+t,1,1,()=>box(-6,-7,12,14,1,white,1.5))
      }
      break
    case 'ufo':case 'alien':
      if(p==='alien'){
        for(let d of sides){
          ink('M'+d*25+' -215 l'+d*13+' -38',null,5)
          oval(d*38,-253,9,9,pink,4)
        }
        oval(0,-166,13,15,white,4);oval(0,-163,6,8,K,0)
      }else{
        ink('M-35 -267 L-129 0 L126 0 L35 -267Z','#56e6ff42',0)
        prop(12,z*18,-268,2.24,z*.19)
      }
      break
    case 'bolt':
      prop(13,-18,-252,1.7,w*.11)
      if(w>-.3){
        oval(0,-144,56,34,K,4)
        for(const d of sides){
          oval(d*22,-149,13,13,white,0)
          ink('M'+d*47+' -72 L'+(-d*48)+' -30',null,15,white)
          for(let j=0;j<2;j++)for(let n of [-1,1])oval(d*48+n*5,j?-72:-30,8,8,white,0)
        }
        box(-22,-122,44,15,4,white,0);ink('M-8 -121 v14 M6 -121 v14',null,3)
      }
      break
    case 'hole':case 'orbit':
      if(p==='orbit')for(let i=0;i<3;i++){
        const a=i*2.094+3*t
        prop(15,cos(a)*160,-115+sin(a)*129,.89,a)
      }
      break
    case 'rock':
      ink('M-103 -211 Q-91 -279 0 -276 Q94 -280 103 -211Z',sun,5)
      box(-115,-220,230,16,8,sun,5);ink('M-15 -273 L-14 -218 M15 -273 L14 -218',null,5)
      prop(15,-26,-278-11*Math.abs(z),1.58,.35)
      break
    case 'phones':
      ink('M-105 -158 C-137 -302 140 -302 105 -158',null,19)
      ink('M-105 -158 C-137 -302 140 -302 105 -158',null,9,'#8a7cc6')
      for(const d of sides)box(105*d-19,-171,38,68,16,'#9883ee',5)
      break
    case 'tea':
      ink('M36 -86 C96 -108 82 -38 44 -49',null,13)
      box(-47,-97,94,69,20,white,5);oval(0,-95,47,11,'#a6be71',4)
      for(const d of sides)limb('M'+d*78+' -58 L'+d*47+' -59',skin)
      ink('M-9 -110 q-12 -10 1 -19 M8 -109 q12 -9 2 -20',null,4,'#907d69')
      break
    case 'dodge':
      for(let i=0;i<3;i++)ink('M-166 '+(-166+i*34)+' h'+(47-i*5),null,5)
      break
    case 'steam':steam();prop(10,-104,-77,1.5,z*.25);prop(7,93,-88,1.4,z*.3);break
    case 'chef':
      ink('M-66 -212 Q-116 -217 -88 -255 Q-71 -271 -38 -257 Q-12 -305 33 -260 Q78 -284 100 -250 Q118 -217 68 -211 L67 -193 L-67 -193Z',white,5)
      ink('M-46 -222 L-52 -241 M43 -223 L52 -242',null,4)
      ink('M-131 -61 Q-104 1 -63 3 L66 3 Q110 -2 131 -61Z','#59565c',5)
      oval(0,-63,129,19,red,5)
      prop(7,45,-80,1.1);prop(3,-47,-77,1.18,.32);break
  }
}
