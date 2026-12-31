const fs=require('fs'),assert=require('node:assert/strict')
const source=['physics','art','play','accessories','toy'].map(name=>fs.readFileSync('src/'+name+'.js','utf8')).join('\n')
const Toy=new Function(source+'\nreturn Toy')()
for(const [width,height,top,bottom] of [[320,568,0,0],[390,844,47,34],[430,932,0,0],[1440,900,0,0]]){
 const storage={getItem(k){return this[k]},setItem(k,v){this[k]=v}}
 const a=new Toy(()=>{},storage)
 a.layout(width,height,top,bottom)
 const r=a.room,s=a.s
 const frames=n=>{for(let i=0;i<n;i++)a.tick(1/120)}
 const click=p=>{a.down(p);a.up(p)}
 const album={x:a.mid-125*s,y:a.foot-31*s},toggle={x:a.mid+125*s,y:album.y}
 const stamp=(d,j)=>({x:a.mid+(j-2)*66*s,y:top+a.H/2+((d-2)*78+13)*s})
 click(toggle);assert.equal(r.tool,0)
 for(let j=0;j<5;j++){
    click({x:a.mid+a.gap*(j-2),y:a.row})
    assert.equal(r.tool,j)
 }
 click(toggle);assert.equal(r.tool,-1)
 for(let d=0;d<5;d++)for(let j=0;j<5;j++){
   click(album);assert(r.album)
   click(stamp(d,j));assert(!r.album)
   assert.equal(r.tool,j);assert.equal(a.id,d)
   frames(60)
   if(j===0){
     for(let i=0;i<7&&!r.has(d,j);i++){
       const previous=r.chain;click({...r.prop});frames(192);assert(r.chain-previous<=1)
     }
   }
   if(j===1){
     a.down({...r.prop})
     a.move({x:a.mid-85*s,y:a.cy});a.up({...r.prop})
     assert(r.bubbles.length>=8)
     for(let i=0;i<12&&!r.has(d,j);i++){
       const b=r.bubbles.find(p=>Math.hypot(p.x-r.prop.x,p.y-r.prop.y)>40*s)
       if(b)click({...b})
       frames(30)
     }
   }
   if(j===2){
     a.down({...r.prop})
     for(let i=0;i<24;i++){
       a.move({x:a.mid+(i%2?1:-1)*35*s,y:a.cy})
       frames(4)
     }
     a.up({...r.prop})
   }
   if(j===3){
     a.down({...r.prop});frames(112);assert(a.pet.air>.5);frames(100)
     a.up({...r.prop})
     assert(a.pet.air<.1)
   }
   if(j===4){
     a.down({...a.pet.nodes[0]})
     for(let i=0;i<3;i++){
       a.move({...r.prop});frames(52)
     }
     a.up({...r.prop})
   }
   assert(r.has(d,j),JSON.stringify({width,d,j,count:r.count,prop:r.prop}))
   assert.equal(a.pet.wear,j)
   assert.equal(r.total,5*d+j+1)
   frames(310)
   assert.equal(r.reward,0)
 }
 const head=a.pet.nodes[0]
 a.down({...head});a.move({x:head.x-135*s,y:head.y+92*s});frames(22)
 assert(r.complete&&r.rainbow.length>3)
 a.up({...head});frames(110);assert.equal(r.rainbow.length,0)
 const other=new Toy(()=>{},storage);other.layout(width,height,top,bottom)
 assert.equal(other.room.total,25)
 assert.deepEqual(other.room.wear,[4,4,4,4,4])
 click(album);click(stamp(1,4));assert.equal(a.pet.wear,-1)
 click(album);click(stamp(1,4));assert.equal(a.pet.wear,4)
 click(album);click({x:a.mid,y:top+a.H/2+300*s});assert(!r.album)
 console.log(width,height,'25 stamps, controls, dressing, reload passed')
}
