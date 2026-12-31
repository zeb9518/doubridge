// Art-space units are independent of screen resolution and export size.
function surface(width=1200,height=1020){
  const c=document.createElement('canvas')
  c.width=width;c.height=height
  return c
}
const renderer=(()=>{
  const pick=surface(1,1).getContext('2d')
  const ink='#141414'
  for(const {layers} of pictures){
    for(const layer of layers){
      const path=new Path2D(layer.d||'')
      if(layer.oval)path.ellipse(...layer.oval,0,Math.PI*2)
      if(layer.transform){
        const [x,y,s,a]=layer.transform
        layer.path=new Path2D()
        layer.path.addPath(path,new DOMMatrix().translate(x,y).rotate(a*180/Math.PI).scale(s))
      }else layer.path=path
    }
  }
  function region(id,x,y){
    const layers=pictures[id].layers
    for(let n=layers.length-1;n>=0;n--){
      const l=layers[n]
      if(l.color&&pick.isPointInPath(l.path,x,y))return n
    }
    return -1
  }
  // A fixed grain keeps the paper still as the pointer moves.
  let seed=783
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const tile=surface(512,512),g=tile.getContext('2d')
  const noise=g.createImageData(512,512)
  for(let i=0;i<noise.data.length;i+=4){
    const light=rand()>.25,v=255
    noise.data[i]=noise.data[i+1]=noise.data[i+2]=v
    noise.data[i+3]=(light?158:34)*rand()**3
  }
  g.putImageData(noise,0,0)
  for(let i=0;i<7200;i++){
    const x=rand()*512,y=rand()*512,d=rand()*10
    g.beginPath();g.moveTo(x,y);g.lineTo(x+d,y-d*(.56+rand()*.38))
    g.strokeStyle='rgba(255,255,255,'+rand()*.48+')';g.lineWidth=rand()*2;g.stroke()
  }
  const texture=g.createPattern(tile,'repeat')
  texture.setTransform(new DOMMatrix().scale(.55))
  function brush(c,stroke){
    const {pts,size,color}=stroke
    const p=new Path2D()
    p.moveTo(pts[0],pts[1])
    if(pts.length===2)p.lineTo(pts[0]+.01,pts[1])
    for(let i=2;i<pts.length;i+=2)p.lineTo(pts[i],pts[i+1])
    c.lineWidth=size;c.strokeStyle=color
    if(color==='#ffffff'){c.stroke(p);return}
    c.globalAlpha=.72;c.stroke(p)
    // Thin broken edges around a wax core
    c.lineWidth=size*.87;c.globalAlpha=.67;c.stroke(p)
    c.globalAlpha=.36;c.lineWidth=1.1
    for(let i=0;i<12;i++){
      c.save();c.translate(Math.sin(2.4*i)*size*.53,Math.cos(2.4*i)*size*.53)
      c.stroke(p);c.restore()
    }
    c.globalAlpha=1
  }
  function compose(actions){
    const areas=new Map()
    for(const action of actions){
      if(action.clear){areas.clear();continue}
      const {index,color}=action
      if(!areas.has(index)||!action.pts)areas.set(index,{strokes:[]})
      const area=areas.get(index)
      if(action.pts)area.strokes.push(action)
      else area.fill=color
    }
    return areas
  }
  const masks=new WeakMap()
  function draw(canvas,id,actions=[],example=false){
    const c=canvas.getContext('2d'),areas=compose(actions)
    c.setTransform(canvas.width/600,0,0,canvas.height/510,0,0)
    c.clearRect(0,0,600,510)
    c.lineCap='round';c.lineJoin='round'
    for(const stroke of areas.get(-1)?.strokes||[])brush(c,stroke)
    // Paint each silhouette before inking it. Front shapes occlude strokes behind them.
    pictures[id].layers.forEach((layer,index)=>{
      const {path,color,w}=layer
      if(color){
        const state=areas.get(index)
        c.fillStyle=state?.fill||(example?color:'#ffffff')
        c.fill(path)
        if(state?.strokes.length){
          c.save();c.clip(path)
          for(const stroke of state.strokes)brush(c,stroke)
          c.restore()
        }
      }
      if(w){c.lineWidth=w;c.strokeStyle=ink;c.stroke(path)}
    })
    if(example||areas.size){
      c.globalCompositeOperation='source-atop';c.fillStyle=texture;c.fillRect(0,0,600,510)
      c.globalCompositeOperation='source-over'
    }
    // Cache visible ink, knocking out everything occluded by a later shape.
    let mask=masks.get(canvas)
    if(!mask||mask.id!==id){
      const lines=surface(canvas.width,canvas.height),ctx=lines.getContext('2d')
      ctx.setTransform(c.getTransform());ctx.lineJoin=ctx.lineCap='round'
      ctx.fillStyle=ctx.strokeStyle=ink
      for(const {path,color,w} of pictures[id].layers){
        if(color){ctx.globalCompositeOperation='destination-out';ctx.fill(path);ctx.globalCompositeOperation='source-over'}
        if(w){ctx.lineWidth=w*.94;ctx.stroke(path)}
      }
      mask={id,lines};masks.set(canvas,mask)
    }
    c.drawImage(mask.lines,0,0,600,510)
  }
  // Reuse the finished page while dragging so long drawings don't replay on each move.
  const under=surface(),overlay=surface()
  function beginStroke(canvas){
    const c=under.getContext('2d')
    c.clearRect(0,0,under.width,under.height);c.drawImage(canvas,0,0)
  }
  function previewStroke(canvas,id,active){
    const c=overlay.getContext('2d'),layers=pictures[id].layers
    c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,600,510)
    c.lineJoin=c.lineCap='round'
    c.save()
    if(active.index>=0)c.clip(layers[active.index].path)
    brush(c,active)
    c.globalCompositeOperation='destination-out'
    for(let i=active.index+1;i<layers.length;i++){
      if(layers[i].color)c.fill(layers[i].path)
    }
    c.globalCompositeOperation='source-atop';c.fillStyle=texture;c.fillRect(0,0,600,510)
    c.restore()
    const target=canvas.getContext('2d')
    target.clearRect(0,0,600,510)
    target.drawImage(under,0,0,600,510)
    target.drawImage(overlay,0,0,600,510)
    target.drawImage(masks.get(canvas).lines,0,0,600,510)
  }
  return {region,draw,compose,beginStroke,previewStroke}
})()
