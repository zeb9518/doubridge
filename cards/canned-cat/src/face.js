// Face coordinates use the original sprite sheet, so each kitten's markings,
// eye spacing and mouth stay registered as the enclosing head tilts.
const expressions=(()=>{
  // Eye centres, eye height, mouth anchor, eye radius, iris colour, local fur.
  const features=[
    [167,273,283,221,303,24,'#fff9de','#fcae4d'],
    [563,692,283,628,329,40,'#ffdc6c','#322929'],
    [967,1116,276,1045,295,30,'#fff9ed','#fbf4ee'],
    [147,287,651,218,664,34,'#fff6ed','#805e51'],
    [559,700,626,631,641,28,'#fff9f0','#fbf5f1'],
    [994,1107,637,1050,657,25,'#ffefbc','#a3a5b8'],
    [146,291,1012,216,1041,32,'#ffdf79','#3d3332'],
    [566,680,1014,624,1035,24,'#fff9e5','#fbecd4'],
    [963,1119,1004,1039,1034,35,'#fff2ee','#d5b8dc']
  ]
  // Cover only the printed features under the animated ink. Separate shapes
  // protect the blush, face patches and cheek markings of the original art.
  const bases=[
    '<circle cx="167" cy="283" r="16"/><circle cx="273" cy="283" r="16"/><ellipse cx="221" cy="298" rx="33" ry="16"/>',
    '<ellipse cx="563" cy="284" rx="48" ry="46"/><ellipse cx="692" cy="283" rx="47" ry="46"/><rect x="598" y="317" width="60" height="29" rx="5"/>',
    '<path d="M923 299Q937 252 978 254L1049 267 1103 249Q1149 247 1159 294L1096 301Q1084 392 1043 382Q1003 381 998 303Z"/>',
    '<path d="M95 630Q146 626 200 630V648H236V629Q293 625 339 632Q338 684 282 683H144Q100 682 95 630Z"/>',
    '<rect x="524" y="598" width="209" height="57" rx="12"/><rect x="593" y="626" width="77" height="92" rx="28"/>',
    '<circle cx="994" cy="637" r="17"/><circle cx="1107" cy="637" r="17"/><rect x="1024" y="634" width="51" height="32" rx="9"/>',
    '<ellipse cx="146" cy="1012" rx="36" ry="34"/><path d="M253 1028Q260 984 327 997L330 1020Z"/><ellipse fill="#faf0e8" cx="216" cy="1030" rx="19" ry="16"/>',
    '<circle cx="566" cy="1014" r="16"/><circle cx="680" cy="1014" r="16"/><circle cx="624" cy="1037" r="18"/>',
    '<ellipse cx="963" cy="1006" rx="45" ry="37"/><ellipse cx="1119" cy="1006" rx="45" ry="37"/><path d="M1006 1013H1072V1037H1006Z"/><path fill="#fbeae5" d="M917 1024Q942 989 978 1010Q1039 1040 1100 1010Q1130 989 1159 1024L1156 1030Q1125 1046 1118 1073H959Q952 1037 917 1030Z"/>'
  ]
  const limit=v=>Math.max(0,Math.min(1,v))
  const smooth=v=>{const a=limit(v);return a*a*(3-2*a)}
  function create(scope){
    let face,frame=0
    function mount(node,id,crop){
      reset()
      const [left,right,y,mx,my,r,iris,fur]=features[id]
      const ink=id===1?'#ffdf8d':id===8?'#54365a':'#44281e'
      const pupil=id===8?'#593958':id===1?'#261f20':'#37231d'
      const eye=(x,i)=>`
        <g transform="translate(${x} ${y})">
          <clipPath id="${scope}-eye-${i}"><ellipse rx="${r}" ry="${r*.96}"/></clipPath>
          <g class="wide">
            <ellipse rx="${r}" ry="${r*.96}" fill="${iris}" stroke="${id===1||id===6?iris:pupil}" stroke-width="4"/>
            <g clip-path="url(#${scope}-eye-${i})">
              <g class="iris">
                <circle r="${r*.71}" fill="${pupil}"/>
                ${id===8?'<path d="M0-19Q4-4 18 0Q4 4 0 19Q-4 4-18 0Q-4-4 0-19" fill="#ffe5a4"/>':
                  `<circle cx="${-r*.24}" cy="${-r*.28}" r="${r*.17}" fill="#fffef6"/>`}
              </g>
              ${id===3?'<path d="M-36-9H36V-36H-36" fill="#805e51" stroke="#422821" stroke-width="5"/>':''}
            </g>
          </g>
          <path class="soft" d="M${-r*.84} 5Q0 ${-r*.75} ${r*.84} 5" stroke="${id===6?iris:ink}" stroke-width="${r>30?10:8}" fill="none"/>
        </g>`
      const teeth=id===1?'<path fill="#fff8e8" stroke="#58332b" stroke-width="2" d="M-25 2l8 15 6-14M25 2l-8 15-6-14"/>':''
      const nose=id===6?'<path d="M-11-6Q0-17 11-6Q0 7-11-6" fill="#f49291" stroke="#44281e" stroke-width="3"/>':''
      const [cx,cy,space]=[
        [218,321,107],[628,341,80],[1045,322,97],
        [217,690,79],[631,671,132],[1050,678,77],
        [216,1057,88],[624,1046,120],[1039,1055,121]
      ][id]
      const cheeks=[-1,1].map(side=>`
        <g transform="translate(${cx+side*space} ${cy})">
          <g class="flush">
            <ellipse rx="31" ry="15" fill="#ff827b" opacity=".6"/>
            <path d="M-12 4l5-9m7 9 5-9m7 9 5-9" stroke="#ffe1cf" stroke-width="4"/>
          </g>
        </g>`).join('')
      const [lidW,lidH]=[[28,18],[46,43],[41,25],[49,30],[35,28],[27,19],[36,35],[27,18],[43,35]][id]
      node.insertAdjacentHTML('afterbegin',`<svg class="face" viewBox="${crop.join(' ')}" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
        <defs><clipPath id="${scope}-lids">
          ${[left,right].map(x=>`<rect x="${x-lidW}" y="${y-lidH}" width="${2*lidW}" height="${2*lidH}" rx="10"/>`).join('')}
        </clipPath></defs>
        <g class="features"><g fill="${fur}">${bases[id]}</g>
        ${cheeks}${eye(left,0)}${eye(right,1)}
        <g transform="translate(${mx} ${my})">
          <g class="jaw">
            <path fill="#782f35" d="M-34 2Q-12 11 0-3Q12 11 34 2C33 76-33 76-34 2Z"/>
            <path fill="#fb8184" d="M-27 31Q0 13 27 31C20 63-20 63-27 31Z"/>
            <path fill="none" stroke="${ink}" stroke-width="5" d="M-34 2C-33 76 33 76 34 2"/>
          </g>
          ${teeth}<path class="smile" fill="none" stroke="${ink}" stroke-width="6" d="M-34 0Q-15 15 0-2Q15 15 34 0"/>${nose}
          <path class="lick" d="M0 7Q-4 23 10 25Q29 22 19 8" fill="#fb8288" stroke="${ink}" stroke-width="4"/>
        </g></g>
      </svg>`)
      const svg=node.querySelector('.face')
      const all=cls=>Array.from(svg.querySelectorAll('.'+cls))
      face={svg,features:svg.querySelector('.features'),id,left,right,y,r,mx,my,eyes:all('wide'),lids:all('soft'),pupils:all('iris'),cheeks:all('flush'),
        jaw:svg.querySelector('.jaw'),smile:svg.querySelector('.smile'),tongue:svg.querySelector('.lick')}
    }
    function reset(){
      cancelAnimationFrame(frame)
      if(face){
        face.svg.removeAttribute('data-mood')
        face.svg.style.opacity='0'
      }
    }
    function mood(name){
      if(name==='blink')face.features.setAttribute('clip-path','url(#'+scope+'-lids)')
      else face.features.removeAttribute('clip-path')
      face.svg.dataset.mood=name
      face.svg.style.opacity='1'
    }
    function pose(closed,open,blush,lick=0,rightClosed=closed){
      const {eyes,lids,cheeks,jaw,smile,tongue,id}=face
      for(let i=0;i<2;i++){
        const lid=i===0?closed:rightClosed
        const squint=smooth((lid-.55)/.36)
        eyes[i].setAttribute('transform','scale(1 '+Math.max(.04,1-lid)+')')
        eyes[i].style.opacity=1-squint
        lids[i].style.opacity=squint
        cheeks[i].setAttribute('transform','scale('+(1+.18*blush)+')')
        cheeks[i].style.opacity=blush
      }
      const width=(id===2?1.18:id===3 ? .82 : 1)*(.76+.28*open)
      jaw.setAttribute('transform','scale('+width+' '+Math.max(.015,open*(id===3 ? .74 : 1))+')')
      jaw.style.opacity=limit((open-.085)*9)
      smile.setAttribute('transform','scale('+width+' '+(1+.2*blush)+')')
      tongue.style.opacity=limit(lick*5)
      tongue.setAttribute('transform','scale(1 '+Math.max(.01,lick)+')')
    }
    // Convert the pointer into head-local coordinates, including its current tilt.
    function gaze(x,y){
      const {svg,pupils,left,right,r}=face
      const matrix=svg.getScreenCTM()
      if(!matrix)return
      const p=new DOMPoint(x,y).matrixTransform(matrix.inverse())
      const dx=p.x-(left+right)/2,dy=p.y-face.y
      const distance=Math.max(98,Math.hypot(dx,dy))
      const travel=r*.38
      for(const eye of pupils)eye.setAttribute('transform','translate('+dx/distance*travel+' '+dy/distance*travel+')')
    }
    function follow(g,near){
      if(!face)return
      const fish=g.type==='feed'
      mood(fish?'hungry':'chase')
      gaze(g.f.box.left+g.x,g.f.box.top+g.y)
      pose(0,fish&&near ? .97 : .06,0)
    }
    function timeline(name,duration,draw,hold=false){
      cancelAnimationFrame(frame)
      mood(name)
      const start=performance.now()
      function tick(now){
        const t=limit((now-start)/duration)
        draw(t)
        if(t<1)frame=requestAnimationFrame(tick)
        else if(!hold)reset()
      }
      tick(start)
    }
    function relax(held=false){
      for(const p of face.pupils)p.removeAttribute('transform')
      const closed=face.svg.dataset.mood==='content' && +face.lids[0].style.opacity>.5
      timeline('content',1450,t=>{
        const ease=(closed ? 1 : smooth(t/.12))*(held ? 1 : smooth((1-t)/.16))
        pose(ease,.03,.92*ease)
      },held)
    }
    function eat(duration){
      const bites=[4,3,3,2,3,2,3,3,3][face.id]
      for(const p of face.pupils)p.setAttribute('transform','translate(0 8)')
      timeline('eating',duration,t=>{
        // Wide anticipation, first bite, several small jaw cycles, then a lip lick.
        const chew=limit((t-.34)/.5)
        const pulse=Math.sin(chew*Math.PI*bites)**2
        const open=smooth(t/.09+.35)*(1-smooth((t-.255)/.09))+.56*pulse
        const eyes=smooth((t-.22)/.12)*smooth((1-t)/.12)
        const lick=Math.sin(Math.PI*limit((t-.84)/.14))
        pose(eyes,open,eyes*(1-.45*pulse),lick)
      })
    }
    function mouth(f){
      const {mx,my,svg}=face
      const p=new DOMPoint(mx,my+18).matrixTransform(svg.getScreenCTM())
      return {...f,x:p.x-f.box.left,y:p.y-f.box.top}
    }
    function idlePose(name,{shut=0,right=shut,open=0,blush=0,lick=0,x=0,y=0}){
      mood(name)
      // The printed smile and muzzle stay still during a blink.
      if(name==='blink'){
        face.svg.style.opacity=shut
        shut=right=1
      }
      pose(shut,open,blush,lick,right)
      const distance=face.r*.36
      for(const p of face.pupils)p.setAttribute('transform','translate('+x*distance+' '+y*distance+')')
    }
    return {mount,reset,follow,relax,eat,mouth,idlePose}
  }
  return {...create('solo'),create}
})()
