const $=id=>document.getElementById(id)
const page=$('page'),popup=$('popup'),panel=$('panel'),cursor=$('cursor')
const colors=['#ff5558','#ff9b45','#ffd343','#98cd51','#49bc91','#67c8f6','#5781eb','#ae88e9','#ff94bb','#ffcdac','#b67e57','#413938']
const names=['草莓红','橘子橙','柠檬黄','青苹果','薄荷绿','晴空蓝','海洋蓝','香芋紫','樱花粉','蜜桃色','可可棕','墨黑']
const saveKey='animal-crayon-1'
const tools=Array.from(document.querySelectorAll('[data-tool]'))
let id=0,tool='fill',color=colors[0],size=26,drag=null,frame=0,messageTimer
const books=pictures.map(()=>({past:[],future:[]}))
try{
  const saved=JSON.parse(localStorage.getItem(saveKey))
  if(saved&&pictures[saved.id]&&saved.works.length===books.length){
    id=saved.id
    saved.works.forEach((steps,i)=>books[i].past=steps)
  }
}catch{}
function save(){
  try{localStorage.setItem(saveKey,JSON.stringify({id,works:books.map(b=>b.past)}))}
  catch{notify('暂时无法存档，请及时保存图片')}
}
function notify(text){
  clearTimeout(messageTimer);$('message').textContent=text;$('message').classList.add('show')
  messageTimer=setTimeout(()=>$('message').classList.remove('show'),2200)
}
function update(){
  cancelAnimationFrame(frame);frame=0
  const {past,future}=books[id]
  if(drag)return renderer.previewStroke(page,id,drag)
  renderer.draw(page,id,past)
  $('undoBtn').disabled=!past.length
  $('redoBtn').disabled=!future.length
  $('clearBtn').disabled=!past.length||past.at(-1).clear===true
}
function commit(action){
  const b=books[id]
  if(!action.pts&&!action.clear){
    const area=renderer.compose(b.past).get(action.index)
    if(!area?.strokes.length&&action.color===(area?.fill||'#ffffff')){update();return}
  }
  b.past.push(action);b.future=[];update();save()
}
function jump(target){
  finish();id=(target+pictures.length)%pictures.length
  $('title').textContent=pictures[id].title;$('count').textContent=(id+1)+' / '+pictures.length
  renderer.draw($('sample'),id)
  update()
}
$('prev').onclick=()=>{jump(id-1);save()}
$('next').onclick=()=>{jump(id+1);save()}
function historyStep(reverse){
  finish()
  const {past,future}=books[id],from=reverse?future:past,to=reverse?past:future
  if(from.length){to.push(from.pop());update();save()}
}
$('undoBtn').onclick=()=>historyStep(false)
$('redoBtn').onclick=()=>historyStep(true)
$('rings').innerHTML='<i></i>'.repeat(14)
const sizes=document.querySelector('.sizes')
for(const [k,n] of [10,26,52].entries()){
  const b=document.createElement('button')
  b.innerHTML='<i style="--size:'+([7,14,23][k])+'px"></i>';b.title=['细','中','粗'][k]
  b.setAttribute('aria-label',b.title+'笔');b.setAttribute('aria-pressed',n===size)
  b.onclick=()=>{size=n;for(const btn of sizes.children)btn.setAttribute('aria-pressed',btn===b)}
  sizes.append(b)
}
function selectTool(next){
  finish();tool=next;sizes.hidden=tool==='fill'
  tools.forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===tool))
  page.style.cursor=tool==='fill'?'crosshair':'none'
  cursor.hidden=true
}
tools.forEach(b=>b.onclick=()=>selectTool(b.dataset.tool))
function crayon(value,k){
  const b=document.createElement('button')
  b.className='crayon';b.setAttribute('aria-label',names[k]);b.title=names[k];b.setAttribute('aria-pressed',k===0)
  b.style.color=value
  b.innerHTML=`<svg viewBox="0 0 60 120" preserveAspectRatio="none" aria-hidden="true">
    <g stroke="#28211d" fill="currentColor">
      <path d="M6 162L6 42Q6 36 10 32L21 8Q23 4 27 4H34Q38 4 40 8L51 32Q54 36 54 42V162"/>
      <path d="M7 39Q30 43 53 39V160H7Z" fill="#fff" fill-opacity=".23" stroke="none"/>
      <path d="M8 33Q31 36 52 33M6 40Q29 44 54 40M6 54Q30 58 54 54M6 62Q29 66 54 62M6 114Q29 118 54 114M6 122Q29 126 54 122" fill="none"/>
      <path d="M9 57Q29 61 51 57V61Q29 64 9 60Z" fill="#2c211b" stroke="none" opacity=".8"/>
      <path d="M47 44H52V160H47Z" fill="#000" opacity=".09" stroke="none"/>
      <path d="M16 28L24 12M14 72V102" stroke="white" opacity=".44" stroke-width="4"/>
    </g>
    <use class="mark" href="#paw" x="16" y="76" width="29" height="29" color="#36231d" opacity=".72" transform="rotate(-12 30 90)"/>
  </svg><svg viewBox="0 0 24 24" class="tick" style="stroke:${k===11?'white':'#211e1a'}"><use href="#check"/></svg>`
  b.onclick=()=>{
    color=value
    if(tool==='rub')selectTool('fill')
    for(const x of $('palette').children)x.setAttribute('aria-pressed',x===b)
  }
  $('palette').append(b)
}
colors.forEach(crayon)
function point(e){
  const r=page.getBoundingClientRect(),ratio=600/r.width
  return [Math.round((e.clientX-r.left)*ratio),Math.round((e.clientY-r.top)*ratio)]
}
function hover(e){
  cursor.hidden=tool==='fill'||e.pointerType!=='mouse'
  if(cursor.hidden)return
  const r=document.querySelector('.stage').getBoundingClientRect(),w=page.getBoundingClientRect().width
  cursor.style.cssText='left:'+(e.clientX-r.left)+'px;top:'+(e.clientY-r.top)+'px;width:'+size*w/600+'px;aspect-ratio:1;background:'+(tool==='rub'?'white':color)
}
page.onpointerleave=()=>cursor.hidden=true
page.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||drag)return
  const pts=point(e),index=renderer.region(id,...pts)
  if(tool==='fill'){
    if(index<0){notify('点一下小动物或周围的小图案');return}
    const before=books[id].past.length
    commit({index,color})
    if(books[id].past.length!==before&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      for(let i=0;i<5;i++){
        const dot=document.createElement('i'),a=i*1.257+.24
        dot.className='pop'
        dot.style.cssText='left:'+e.clientX+'px;top:'+e.clientY+'px;background:'+(i%2?color:'#ffdd58')+';--dx:'+Math.cos(a)*48+'px;--dy:'+Math.sin(a)*48+'px'
        dot.onanimationend=()=>dot.remove();document.body.append(dot)
      }
    }
  }else{
    page.setPointerCapture(e.pointerId)
    renderer.beginStroke(page)
    drag={index,pts,size,color:tool==='rub'?'#ffffff':color}
    update()
  }
}
page.onpointermove=e=>{
  if(!e.isPrimary)return
  hover(e)
  if(!drag)return
  const [x,y]=point(e),pts=drag.pts
  if(Math.hypot(x-pts.at(-2),y-pts.at(-1))>=1.5)pts.push(x,y)
  if(!frame)frame=requestAnimationFrame(update)
}
function finish(e){
  if(!drag||(e&&!e.isPrimary))return
  const action=drag;drag=null
  if(tool==='rub'&&action.pts.length===2&&action.index>=0)delete action.pts
  commit(action)
}
page.onpointerup=page.onpointercancel=page.onlostpointercapture=finish
document.onkeydown=e=>{
  if(popup.open)return
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();historyStep(e.shiftKey)}
  else if(e.key==='ArrowLeft')$('prev').click()
  else if(e.key==='ArrowRight')$('next').click()
}
function show(title){
  finish();cursor.hidden=true;popup.querySelector('h2').textContent=title
  panel.replaceChildren();popup.showModal()
}
$('closeBtn').onclick=()=>popup.close()
popup.onclick=e=>{
  const r=popup.getBoundingClientRect()
  if(e.target===popup&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))popup.close()
}
$('clearBtn').onclick=()=>{
  show('重画这张线稿？')
  panel.innerHTML='<p>只清除这张画上的颜色和笔迹，还可以撤销。</p><div class="row"><button class="raised">继续画</button><button class="raised primary">重新画</button></div>'
  panel.querySelector('button').onclick=()=>popup.close()
  panel.querySelector('.primary').onclick=()=>{commit({clear:true});popup.close()}
}
$('choose').onclick=()=>{
  show('选一张线稿')
  const grid=document.createElement('div');grid.className='gallery';panel.append(grid)
  pictures.forEach(({title},i)=>{
    const b=document.createElement('button'),thumb=surface(420,357)
    if(i===id)b.classList.add('current')
    renderer.draw(thumb,i)
    b.append(thumb,title);grid.append(b)
    b.onclick=()=>{jump(i);save();popup.close()}
  })
}
$('reference').onclick=()=>{
  show(pictures[id].title+' · 配色参考')
  const sample=surface(),img=new Image()
  renderer.draw(sample,id,[],true)
  img.src=sample.toDataURL();img.alt=pictures[id].title;panel.append(img)
}
jump(id)

// Compose a standalone print from the same canvas pixels used in the editor.
function postcard(){
  const out=surface(1200,1500),c=out.getContext('2d')
  c.fillStyle='#fff1ca';c.fillRect(0,0,1200,1500)
  c.lineWidth=2;c.strokeStyle='#efd9a2'
  c.beginPath()
  for(let i=0;i<1500;i+=55){
    c.moveTo(0,i);c.lineTo(1200,i);c.moveTo(i,0);c.lineTo(i,1500)
  }
  c.stroke()
  c.lineJoin=c.lineCap='round'
  c.lineWidth=6;c.strokeStyle='#2b2119'
  for(const [offset,color] of [[18,'#e6c18a'],[0,'#fffefb']]){
    c.fillStyle=color;c.beginPath();c.roundRect(53,104+offset,1094,1260,48);c.fill();c.stroke()
  }
  c.save();c.translate(600,103);c.rotate(-.055)
  c.fillStyle='#ffbf30dc';c.fillRect(-180,-48,360,96)
  c.fillStyle='#ffffff57'
  for(let i=-180;i<180;i+=44)c.fillRect(i,-48,22,96)
  for(let i=-48;i<48;i+=44)c.fillRect(-180,i,360,22)
  c.restore()
  c.drawImage(page,68,180,1064,904.4)
  c.strokeStyle='#ffda62';c.lineWidth=27;c.beginPath();c.moveTo(430,1196);c.lineTo(770,1184);c.stroke()
  c.fillStyle='#28211d';c.textAlign='center';c.font='900 76px "PingFang SC",sans-serif'
  c.fillText(pictures[id].title,600,1196)
  c.font='bold 36px "PingFang SC",sans-serif'
  c.fillStyle='#8b715f';c.fillText('小 动 物 涂 色 铺',600,1291)
  for(const x of [391,809]){
    c.save();c.translate(x,1276);c.rotate(x<600?-.28:.28)
    c.fillStyle='#ff8379';c.fill(new Path2D('M0 17C-39 -9 -12 -24 0 -10C15 -25 35 -7 0 17Z'));c.restore()
  }
  return out
}
$('done').onclick=()=>{
  show('我的涂色作品')
  const card=postcard(),preview=new Image()
  const title=pictures[id].title,fileName=title+'-小动物涂色铺.png'
  preview.src=card.toDataURL('image/png');preview.alt=title+'作品卡'
  panel.innerHTML='<p></p><div class="row"><button class="raised" id="download"><svg><use href="#save"/></svg>保存图片</button><button class="raised primary" id="send" disabled></button></div>'
  panel.prepend(preview)
  const hint=panel.querySelector('p'),send=$('send')
  const shareIcon='<svg><use href="#share"/></svg>'
  hint.textContent='保存画卡，分享给朋友吧！'
  send.innerHTML=shareIcon+'分享作品'
  $('download').onclick=()=>{
    const a=document.createElement('a')
    a.download=fileName;a.href=preview.src;document.body.append(a);a.click();a.remove()
    hint.textContent='也可以长按或右键保存画卡，再发给朋友。'
  }
  card.toBlob(blob=>{
    if(!send.isConnected)return
    const file=blob&&typeof File!=='undefined'?new File([blob],fileName,{type:'image/png'}):null
    const data={files:[file],title}
    let native=false
    try{native=!!file&&navigator.share&&navigator.canShare?.(data)}catch{}
    if(native){
      send.disabled=false
      send.onclick=async()=>{
        try{await navigator.share(data)}
        catch(err){if(err.name!=='AbortError')hint.textContent='无法打开系统分享，请先保存图片再发送。'}
      }
    }else if(blob&&navigator.clipboard?.write&&window.ClipboardItem){
      send.disabled=false;send.innerHTML='<svg><use href="#grid"/></svg>复制图片'
      hint.textContent='复制画卡，粘贴到聊天里分享吧！'
      send.onclick=async()=>{
        try{
          await navigator.clipboard.write([new ClipboardItem({'image/png':blob})])
          hint.textContent='已复制，去聊天窗口粘贴吧！'
        }catch{hint.textContent='浏览器未允许复制，请先保存图片再分享。'}
      }
    }else{
      send.remove();hint.textContent='长按或保存画卡，再发给朋友吧！'
    }
  },'image/png')
}
