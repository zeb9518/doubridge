// Coordinates are the outer and inner hinge points of each ear, in percent
// of that cat's sprite crop. The folded ears and pudding need shorter cuts.
const idle=(()=>{
  const hinges=[
    [11,32,38,11,62,10,89,31],
    [9,37,39,14,61,14,90,36],
    [11,31,38,12,62,12,89,32],
    [11,35,39,13,62,13,89,36],
    [11,34,39,14,62,14,89,34],
    [9,30,35,5,65,5,92,31],
    [10,35,40,16,61,15,91,36],
    [12,34,34,17,67,17,89,37],
    [9,35,39,14,60,14,91,36]
  ]
  const habits=['sniff','hide','giggle','nap','lick','listen','wink','sneeze','stargaze']
  const lengths={blink:390,ears:860,yawn:2340,hide:3460,sniff:1860,giggle:1750,nap:3250,lick:1520,listen:1800,wink:1690,sneeze:1910,stargaze:2680}
  const ease=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n)}
  const rise=(t,a,b)=>ease((t-a)/(b-a))
  const pulse=(t,a,b,c,d)=>rise(t,a,b)*(1-rise(t,c,d))
  const bump=(t,center,width)=>ease(1-Math.abs(t-center)/width)
  let solo=null,timer=0,frame=0,step=0

  function layers(node,id){
    const [a,b,c,d,e,f,g,h]=hinges[id]
    const layer=(cls,points,pivot)=>{
      const el=document.createElement('span')
      el.className='fur '+cls
      el.style.clipPath='polygon('+points.map(([x,y])=>x+'% '+y+'%').join(',')+')'
      if(pivot)el.style.transformOrigin=pivot[0]+'% '+pivot[1]+'%'
      return el
    }
    const left=layer('ear left',[[0,0],[c,0],[c,d],[c-6,d+12],[a+4,b+5],[a,b],[0,b]],[c,d])
    const right=layer('ear right',[[e,0],[100,0],[100,h],[g,h],[g-4,h+5],[e+6,f+12],[e,f]],[e,f])
    const head=layer('head',[[0,b],[a,b],[c,d],[c,0],[e,0],[e,f],[g,h],[100,h],[100,100],[0,100]])
    left.hidden=right.hidden=head.hidden=true;node.prepend(left,right,head)
    return [left,right,head]
  }
  function actor(id,button,expressions){
    const cat=button.querySelector('.cat')
    const rig={id,button,cat,peek:button.querySelector('.peek'),body:cat.parentElement,
      parts:layers(cat,id),pin:cat.querySelector('.pin'),accents:[],active:null}
    function reset(){
      if(!rig.active)return
      const {button,cat,peek,body,parts,pin,accents}=rig
      delete button.dataset.idle
      body.style.transform=''
      peek.style.clipPath=''
      peek.classList.remove('hiding')
      cat.classList.remove('articulated')
      for(const el of parts){el.hidden=true;el.style.transform=''}
      if(pin)pin.style.transform=''
      for(const el of accents)el.remove()
      accents.length=0
      expressions.reset()
      rig.active=null
    }
    function ears(left,right){
      const {parts,cat,id}=rig
      if(!cat.classList.contains('articulated')){
        cat.classList.add('articulated')
        for(const p of parts)p.hidden=false
      }
      const angle=id===5?7:12
      parts[0].style.transform='rotate('+(-angle*left)+'deg)'
      parts[1].style.transform='rotate('+(angle*right)+'deg)'
    }
    function tilt(angle,lift=0,shift=0){
      rig.body.style.transform='translate('+shift+'%,'+lift+'%) rotate('+angle+'deg)'
    }
    function mark(i,kind,x,y,size,angle=0){
      let el=rig.accents[i]
      if(!el){
        el=document.createElement('span')
        el.className='aside '+kind
        el.setAttribute('aria-hidden','true')
        if(kind==='sleep')el.textContent='Z'
        else if(kind==='fish')el.innerHTML=picture(drawings.feed)
        else el.innerHTML=icon(kind)
        rig.button.querySelector('.model').append(el)
        rig.accents[i]=el
      }
      el.style.left=x+'%';el.style.bottom=y+'%'
      el.style.transform='scale('+size+') rotate('+angle+'deg)'
      el.style.opacity=Math.min(1,size*3)
    }
    function hide(t,dir){
      // The front lip stays still. Move the kitten through that opening, pause
      // with just the ear tips out, then let the eyes peek over the rim.
      const drop=113*rise(t,.06,.25)-35*rise(t,.32,.43)-49*rise(t,.46,.59)-29*rise(t,.79,.95)
      const cover=ease(drop/17)
      const {peek}=rig
      peek.classList.add('hiding')
      const lip=[[0,76],[6,83],[18,89],[34,92],[50,93],[66,92],[82,89],[94,83],[100,76]]
      peek.style.clipPath='polygon(0% -35%,100% -35%,'+lip.slice().reverse().map(([x,y])=>x+'% '+(102+(y-102)*cover)+'%').join(',')+')'
      const glance=dir*(pulse(t,.46,.57,.62,.68)-pulse(t,.63,.69,.78,.86))
      tilt(4*glance,drop-3*bump(t,.95,.05),2.3*glance)
      ears(.75*bump(t,.435,.05),.72*bump(t,.475,.045))
      expressions.idlePose('hide',{x:glance,y:-.25,shut:pulse(t,.07,.14,.25,.39),open:.12})
      mark(0,'lines',dir>0?87:-2,107,pulse(t,.22,.26,.32,.38)*.84,dir>0?156:16)
    }
    function animate(name,t,dir){
      const mood=options=>expressions.idlePose(name,options)
      const softBlink=pulse(t,.11,.38,.54,.89)
      switch(name){
        case 'blink':
          if(rig.id===2||rig.id===4){
            // These two are drawn with happy closed eyes, so they peek first.
            mood({shut:1-softBlink,open:.9,blush:.25})
          }else mood({shut:softBlink})
          break
        case 'ears':{
          const twitch=bump(t,.23,.20)-.15*bump(t,.47,.14)+.7*bump(t,.68,.16)
          const second=.6*bump(t,.53,.23)
          ears(dir<0?twitch:second,dir>0?twitch:second)
          break
        }
        case 'hide':hide(t,dir);break
        case 'nap':
        case 'yawn':{
          const u=name==='nap'?Math.min(1,t*1.45):t
          const jaw=pulse(u,.14,.44,.56,.79)
          const doze=name==='nap'?pulse(t,.49,.66,.82,.99):0
          const shut=pulse(t,.05,.22,.81,.97)
          mood({shut,open:1.33*jaw,blush:shut*.6,lick:.6*bump(u,.84,.08)})
          ears(jaw*.6,jaw*.65)
          tilt(dir*(jaw*3+doze*8),-jaw*3+doze*4)
          if(name==='nap'){
            mark(0,'sleep',86,161+t*11,pulse(t,.50,.58,.74,.86)*.76,12)
            mark(1,'sleep',93,171+t*13,pulse(t,.61,.70,.85,.97),-9)
          }
          break
        }
        case 'sniff':{
          const sniff=bump(t,.28,.12)+bump(t,.5,.12)
          const up=pulse(t,.03,.24,.69,.93)
          mood({x:.72*dir*up,y:-.9*up,open:.24*sniff,lick:bump(t,.74,.13),shut:bump(t,.77,.1)})
          tilt(dir*6*up,-2*sniff)
          mark(0,'fish',dir>0?85:0,169+5*sniff,1.3*up,dir*15)
          break
        }
        case 'giggle':{
          const laugh=bump(t,.28,.17)+bump(t,.60,.19)
          mood({shut:softBlink,open:.2+laugh*.85,blush:softBlink})
          tilt(6*(bump(t,.28,.21)-bump(t,.6,.22)),-4*laugh)
          mark(0,'heart',-3,144+34*t,pulse(t,.07,.2,.41,.61),-19)
          mark(1,'heart',89,137+36*t,pulse(t,.4,.52,.73,.96),14)
          break
        }
        case 'lick':{
          const tongue=bump(t,.23,.17)+bump(t,.65,.19)
          mood({shut:tongue,blush:tongue*.68,lick:tongue})
          tilt(dir*5*softBlink)
          ears(.54*bump(t,.75,.16),0)
          break
        }
        case 'listen':{
          const look=pulse(t,.06,.24,.55,.71)-.82*pulse(t,.57,.73,.83,.98)
          mood({shut:.35*softBlink,x:look,y:-.28})
          tilt(6*look)
          ears(bump(t,.74,.13),bump(t,.21,.12)+.7*bump(t,.43,.1))
          mark(0,'lines',90,147,pulse(t,.07,.17,.34,.53),150)
          break
        }
        case 'wink':{
          const wink=pulse(t,.24,.35,.6,.75)
          mood({shut:0,right:wink,blush:wink*.65})
          tilt(-7*wink,2*wink)
          mark(0,'glint',87,143,wink*1.15,75*t)
          break
        }
        case 'sneeze':{
          const inhale=pulse(t,.03,.29,.35,.43),sneeze=bump(t,.48,.11)
          const wobble=t<.46?0:Math.sin((t-.46)*31)*(1-t)*1.85
          mood({shut:pulse(t,.28,.4,.53,.66),open:.49*inhale+.96*sneeze})
          tilt(6*wobble,-2*inhale+5*sneeze)
          if(rig.pin)rig.pin.style.transform='rotate('+(-18*wobble)+'deg)'
          ears(sneeze,sneeze)
          mark(0,'lines',88,135,sneeze,195)
          break
        }
        case 'stargaze':{
          const travel=2*rise(t,.08,.84)-1
          const shine=pulse(t,.04,.18,.78,.95)
          mood({x:travel,y:-.87,open:shine*.28})
          tilt(4*travel*shine)
          mark(0,'star',43+travel*50,174+10*(1-travel*travel),shine,180*t)
          mark(1,'glint',29+travel*50,171+10*(1-travel*travel),shine*.55,60*t)
          break
        }
      }
    }

    return {id,reset,
      begin(name){rig.active=name;button.dataset.idle=name},
      draw(t,direction){animate(rig.active,t,direction)}
    }
  }
  function mount(id){
    leave()
    solo=actor(id,$('pet'),expressions)
    step=0
    schedule(1250+Math.random()*420+(busy?700:0))
  }
  function clear(){
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    solo?.reset()
  }
  function leave(){clear();solo=null}
  function interrupt(){
    clear()
    if(solo)schedule(2300+Math.random()*850)
  }
  function schedule(delay){
    if(!solo||page!=='result'||document.hidden||reduced.matches)return
    timer=setTimeout(next,delay)
  }
  // The first longer action shows the kitten's personality. Interleave quiet
  // movements with the rarer hide and yawn, without a timer per body part.
  function next(){
    if(!solo||document.hidden||reduced.matches||page!=='result')return
    if(busy||playingCat||playGesture||stroke){schedule(900);return}
    const habit=habits[solo.id]
    const sequence=['blink',habit,'ears','blink',habit==='nap'?'hide':'yawn',
      'blink','ears',habit,'blink',habit==='hide'?'ears':'hide','blink','ears']
    const name=sequence[step++%sequence.length]
    const direction=Math.random()<.5?-1:1
    const duration=lengths[name]*(.94+Math.random()*.14)
    const start=performance.now()
    solo.begin(name)
    function tick(now){
      const t=Math.min(1,Math.max(0,(now-start)/duration))
      if(t===1){
        clear()
        schedule((name==='blink'?1300:1900)+Math.random()*1400)
        return
      }
      solo.draw(t,direction)
      frame=requestAnimationFrame(tick)
    }
    tick(start)
  }
  document.addEventListener('visibilitychange',interrupt)
  reduced.addEventListener('change',interrupt)
  return {mount,leave,interrupt,actor,habits,lengths}
})()
