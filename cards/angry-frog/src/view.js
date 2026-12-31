function topBar(g){
  const {logo,meter:y}=g.l
  title(42,logo)
  for(const [x,icon] of [[289,bookIcon],[344,()=>volume(g.muted)]]){
    oval(x,logo+2,21,21,K,2.6)
    oval(x,logo,21,21,white,2.6)
    at(x,logo,0,1,1,icon)
  }
  if(g.newItem)oval(305,logo-16,5.8,5.8,red,1.7)
  if(g.master){
    box(21,y-15,89,30,13,sun,2.4);label('‹  禅师蛙',65,y+1,15)
  }else{
    flame(35,y,.9+.04*sin(3*g.t))
    label('怒气值',81,y+1,16.5)
  }
  box(119,y-9,192,19,9.5,white,2.7)
  c.save();c.clip(box(122,y-6,186,13,6.5,'#f4e8d1',0))
  const w=186*g.bar/100
  box(122,y-6,w,13,Math.min(w/2,6),red,0)
  c.save();c.beginPath();c.rect(122,y-6,w,13);c.clip()
  for(let i=0;i<17;i++)ink('M'+(118+i*12)+' '+(y+7)+'l9 -14',null,4,'#ff9a61')
  c.restore()
  const blocks=g.master?8:4
  for(let i=1;i<blocks;i++)ink('M'+(122+186/blocks*i)+' '+(y-7)+'v14',null,1.7,'#44352766')
  c.restore()
  label(g.master?g.combos.size+'/8':Math.round(g.rage)+'%',343,y+1,18,g.rage>=70?red:K,.045)
}
function bubble(g){
  const text=g.msg
  const w=Math.max(126,Math.min(322,21*text.length+46)),t=g.t
  const pop=1+.056*g.flash*sin(g.since*24)
  at(195,g.l.bubble+2*sin(2*t),-.025,pop,pop,()=>{
    const x=w/2
    const shape='M'+(-x+30)+' -30 Q-3 -34 '+(x-27)+' -31 Q'+(x+3)+' -30 '+x+' 1 Q'+x+' 30 '+(x-29)+' 30 L17 30 Q11 39 -5 47 L-4 30 Q-64 31 '+(-x+26)+' 29 Q'+(-x-2)+' 27 '+(-x)+' -2 Q'+(-x+2)+' -31 '+(-x+30)+' -30Z'
    at(2,3,0,1,1,()=>ink(shape,'#ebdcbf',2,'#ebdcbf'))
    ink(shape,white,3)
    label(text,1,1,21,g.win?'#e64631':K,.046,'center',w-25)
    if(g.pose==='smug'&&!g.count)ink('M'+(x-1)+' -35 l7 -12 M'+(x+7)+' -29 l13 -5',null,4)
  })
}
function toolsRow(g){
  const y=g.l.tools+(g.win?13:0)
  if(g.win){
    for(let i=0;i<2;i++){
      const x=105+180*i
      box(x-80,y-26,160,62,24,K,3)
      box(x-80,y-31,160,62,24,i?sun:white,3)
      label(i?(g.master?'再战禅师':'挑战禅师蛙'):'再惹一次',x,y,21)
    }
    label('禅师蛙只吃连招，要用八种不同的组合',195,y+63,14,K,.02)
    return
  }
  for(let i=0;i<4;i++){
    const id=g.shelf*4+i
    const x=60+i*90,pressed=g.grab?.kind==='tool'&&g.grab.tool===id
    if(i===g.shelf){
      at(x,g.l.tabs,-.06,1,1,()=>ink('M-25 1 L24 1',null,19,'#ffdb60'))
    }
    label(shelves[i],x,g.l.tabs,15,i===g.shelf?K:'#766652',.045)

    at(x,y,[-.05,.024,-.023,.052][i],1,1,()=>{
      box(-39,-42,78,94,18,K,3)
      if(pressed)c.translate(0,5)
      box(-39,-47,78,94,18,['#ffdc68','#a9def4','#ffaaa8','#c7e993'][i],3)
      ink('M-31 -28 Q-31 -39 -20 -39',null,3.5,'#ffffffa6')
      prop(id,0,-12,.99,[-.08,.16,-.19,.12][i],g.t)
      label(tools[id],0,25,16.5)
      if(chains[g.pose]?.[0]===toolMoves[id]&&(!g.master||!g.combos.has(chains[g.pose][1])))star(31,-41,.92,.1)
    })
  }
}
function scene(g){
  const {floor,scale:s,bubble:by}=g.l,t=g.t
  const grab=g.grab?.kind==='body'&&g.grab.zone?g.grab:null
  const p=grab?.move||g.pose
  const spring=Math.exp(-g.since*5)*cos(g.since*17)
  const x=grab?(grab.pos.x-grab.start.x)/s:(g.release?.dx||0)*spring
  const y=grab?(grab.pos.y-grab.start.y)/s:(g.release?.dy||0)*spring
  const f=g.flash,v=g.since,shiver=sin(t*48)
  let sx=1,sy=1+.014*sin(t*3),a=0,tx=0,ty=0
  const j=sin(PI*Math.min(1,v*2.9))
  if(grab&&!grab.move){sx=1.035;sy=.956}
  if(!grab){sy-=f*.12*cos(v*24);sx+=f*.11*cos(v*24)}
  if(p==='sleep'){sy=.69+.025*sin(4*t);sx=1.13}
  if(p==='squish')sy=.61+.11*(1+cos(v*13))
  if(p==='dizzy'){a=sin(t*11)*.22;tx=sin(t*10)*13}
  if(p==='slap')a=grab?clamp(x/300,-.3,.3):-.35*g.side*Math.exp(-v*2)*sin(17*v)
  if(p==='balloon'){sx=1.11+.024*shiver;sy=1.06}
  if(p==='lift'){ty=grab?clamp(y*.45,-47,0):-45*j;sy=1.06;tx=clamp(x,-35,35)}
  if(p==='stretch')tx=clamp(x*.12,-12,12)
  if(['fire','ring','shock','wake','belly'].includes(p)){tx=4*shiver;ty=-5*Math.abs(cos(t*23))}
  if(['laugh','sneeze','chase'].includes(p)){a=.046*sin(t*20);sy+=.05*sin(t*20);ty=-14*j}
  if(p==='wink'||p==='shrug')a=.084*g.side
  if(p==='dodge'){a=-.26*g.side;tx=-18*g.side;sy=.85}
  if(['steam','freeze','duet','horn','bolt','bald'].includes(p))tx+=4*shiver
  if(['work','quit','phones','bomb','alien','chef','bald','snow','bolt','steam'].includes(p))sy=.91+.018*sin(5*t)
  if(p==='rock')sy=.82+.028*sin(16*t)
  if(p==='ufo'){sy=.76;ty=-23+9*sin(6*t);tx=11*sin(4*t)}
  if(p==='hole'||p==='orbit'){sx=.83+.09*sin(6*t);sy=.80;ty=-33;a=.24*sin(t*6);tx=-sin(t*6)*29}
  if(p==='fire'){ty-=9*Math.abs(sin(t*7));sy=.74+.041*cos(t*14)}
  const high={ufo:315,fire:372,rock:330,bomb:301,bolt:310,chef:287,steam:276,lift:236,wake:241,freeze:249,alien:277,phones:279,orbit:271}
  if(high[p])sy=Math.min(sy,(floor+ty-by-54)/(s*high[p]))
  if(p==='hole'||p==='orbit')sy=Math.min(sy,(floor+ty-by-54)/(s*295))
  const look=g.look.x?{x:clamp((g.look.x-195)*.078,-13,13),y:clamp((g.look.y-floor+190*s)*.048,-10,9)}:{x:3*sin(t*1.8),y:-2}
  const blink=t%4.7>4.56&&['smug','glare','shrug'].includes(p)
  const args={side:g.side,dx:clamp(x,-66,66),dy:clamp(y,-89,123),look,blink,hot:g.rage,master:g.master}
  if(p==='long'&&!grab){
    args.dx-=42*(1-spring);args.dy+=65*(1-spring)
  }
  oval(195,floor+3,135*s,10*s,'#ddc99980',0)
  if(!g.win&&['smug','wink','pout','glare','tongue','lift','belly','balloon'].includes(p)){
    star(195-145*s,floor-194*s,.92+.11*sin(4*t),-.18)
    star(195-161*s,floor-167*s,.48,.1)
    star(195+148*s,floor-80*s,.76+.14*sin(4*t+1),.14)
    if(p==='smug'){
      at(195+116*s,floor-207*s,.23,s,s,()=>ink('M0 -3 L7 -20 M9 1 L25 -9 M14 10 L28 10',null,4.6))
    }
  }
  at(195+tx,floor+ty,a,s*sx,s*sy,()=>{
    if(['smug','wink','glare','pout','sleep'].includes(p)){
      const wide=p==='pout'?20:0
      ink('M-107 0 Q-105 -49 -93 -93 C'+(-138-wide)+' -118 '+(-122-wide)+' -185 -64 -196 Q-6 -216 66 -197 C'+(122+wide)+' -186 '+(137+wide)+' -123 94 -93 Q102 -62 109 0Z',white,17,white)
      for(const d of sides){
        const closed=blink||p==='wink'&&d===g.side
        oval(47*d,closed?-189:-192,closed?39:42,closed?20:p==='sleep'||p==='glare'?26:34,white,17,white,d*.16)
      }
    }
    frog(p,t,args)
  })
  bubble(g)
  for(const o of g.fx){
    c.save();c.globalAlpha=Math.min(1,(1.2-o.age)*3)
    at(o.x,o.y-5+4*o.age,-.12,1,1,()=>label(o.text,0,0,15,o.gain?'#e53d23':'#807265'))
    c.restore()
  }
  const hint=g.hint()
  if(!g.win)at(195-Math.min(135,8*hint.length)-10,g.l.hint+1+2*sin(4*t),0,1,1,hand)
  label(hint,g.win?195:207,g.l.hint+1,g.win?20:16,K,.025,'center',296)
  toolsRow(g)
  if(g.grab?.kind==='tool'&&dist(g.grab.pos,g.grab.start)>8)
    prop(g.grab.tool,g.grab.pos.x,g.grab.pos.y-12,1.45,sin(t*9)*.21,t)
}
function album(g){
  c.fillStyle='#271c1680';c.fillRect(0,0,390,g.l.h)
  at(195,g.l.bookY,0,1,1,()=>{
    box(-173,4,346,456,22,K,3)
    box(-173,0,346,456,22,paper,3)
    label('表情册  '+g.seen.size+' / 48',0,31,21)
    ink('M126 23 l16 16 M142 23 l-16 16',null,3.6)
    for(let i=0;i<12;i++){
      const key=Object.keys(stickers)[i+g.page*12],has=g.seen.has(key)
      at((i%3-1)*109,99+Math.floor(i/3)*81,0,1,1,()=>{
        box(-50,-37,100,75,12,key===g.preview?'#ffea94':has?white:'#f1e9d5',key===g.preview?2.4:1.4,key===g.preview?K:'#dfd3b9')
        if(has)at(0,12,0,.156,.148,()=>frog(key,g.t,{side:1,dx:key==='stretch'?57:key==='long'?-42:0,dy:65}))
        else label('?',0,-11,26,'#bbac90')
        label(stickers[key][0],0,25,12,has?K:'#796e5a')
      })
    }
    label(g.preview?stickers[g.preview][1]:'点格子查看触发方法',0,399,14)
    label('‹      '+(g.page+1)+' / 4      ›',0,430,19)
  })
}
function draw(ctx,g){
  c=ctx;c.lineJoin='round';c.lineCap='round'
  c.fillStyle=paper;c.fillRect(0,0,390,g.l.h)
  c.beginPath()
  for(let x=3;x<390;x+=24){c.moveTo(x,0);c.lineTo(x,g.l.h)}
  for(let y=5;y<g.l.h;y+=24){c.moveTo(0,y);c.lineTo(390,y)}
  c.lineWidth=.85;c.strokeStyle='#efdfbb91';c.stroke()
  topBar(g);scene(g)
  if(g.page!==null)album(g)
}
