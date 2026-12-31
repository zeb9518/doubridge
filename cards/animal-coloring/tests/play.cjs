// Requires playwright and Chromium. Run after build.cjs.
const {chromium}=require('playwright')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const url=pathToFileURL(join(__dirname,'..','index.html')).href
async function test(){
  const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{})
  try{
    const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:2})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.addInitScript(()=>{
      // Verify the file handed to the OS without actually sending anything.
      Object.defineProperty(navigator,'canShare',{value:data=>data.files[0].type==='image/png'})
      Object.defineProperty(navigator,'share',{value:async data=>{
        const file=data.files[0];window.shareTest=[file.name,file.type,file.size]
      }})
    })
    await p.goto(url)
    const noPresetColor=()=>p.evaluate(()=>{
      const isMonochrome=canvas=>{
        const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data
        for(let n=0;n<pixels.length;n+=4){
          if(pixels[n]!==pixels[n+1]||pixels[n]!==pixels[n+2])return false
        }
        return true
      }
      return pictures.every((picture,index)=>{
        const paper=surface()
        renderer.draw(paper,index)
        return picture.layers.every(l=>l.w>0)&&isMonochrome(paper)
      })&&[...document.querySelectorAll('#sample,.gallery canvas')].every(isMonochrome)
    })
    assert.ok(await noPresetColor())
    const box=await p.locator('#page').boundingBox()
    const xy=(x,y)=>[box.x+box.width*x/600,box.y+box.height*y/510]
    const tap=(x,y)=>p.touchscreen.tap(...xy(x,y))
    const pixel=(x,y)=>p.evaluate(([x,y])=>Array.from(page.getContext('2d').getImageData(x*2,y*2,1,1).data),[x,y])
    // Browser GPU and CPU compositors can differ by 1–2 channel units.
    const sameColor=(actual,expected)=>assert.ok(actual.every((v,i)=>Math.abs(v-expected[i])<=2),actual+' differs from '+expected)
    const checksum=()=>p.evaluate(()=>JSON.stringify([id,renderer.compose(books[id].past).size,...renderer.compose(books[id].past)]))
    const start=await checksum(),blank=await pixel(307,374)
    const click=s=>p.locator(s).tap()
    for(const [x,y] of [[300,222],[275,182],[294,76],[210,218],[110,121],[298,403]]){
      sameColor(await pixel(x,y),[255,255,255,255])
    }
    await tap(300,222)
    assert((await pixel(300,222))[1]<180)
    await click('#choose')
    assert.ok(await noPresetColor())
    await click('#closeBtn')
    await click('#undoBtn')
    await tap(307,374)
    const red=await pixel(307,374)
    assert(red[0]>red[1]+70)
    const filled=await checksum()
    assert.notEqual(start,filled)
    await click('#undoBtn');assert.ok(await checksum()===start)
    await click('#redoBtn');assert.ok(await checksum()===filled)
    await click('[title="海洋蓝"]');await click('[data-tool=wax]')
    const cdp=await p.context().newCDPSession(p)
    const stroke=async(x,y,endY)=>{
      for(let i=0;i<=12;i++){
        const [tx,ty]=xy(x,y+(endY-y)*i/12)
        await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:tx,y:ty,id:1}]})
      }
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      // The overlay can already be blue while pointerup is still queued.
      await p.waitForFunction(()=>!drag && books[id].past.at(-1)?.pts?.length>2, null, {timeout:3000})
    }
    const leaf=await pixel(307,310)
    await stroke(307,374,305)
    const blue=await pixel(307,357)
    assert(blue[2]>blue[0]+60);sameColor(await pixel(307,310),leaf)
    const painted=await checksum()
    // Separate the drag from the next tap so Chromium does not treat it as stopping a fling.
    await p.waitForTimeout(450)
    await click('[data-tool=rub]')
    await p.locator('[data-tool=rub][aria-pressed=true]').waitFor({timeout:3000})
    await tap(307,374)
    await p.waitForFunction(()=>!drag && books[id].past.at(-1)?.color==='#ffffff', null, {timeout:3000})
    sameColor(await pixel(307,374),blank)
    await click('#undoBtn');assert.ok(await checksum()===painted);sameColor(await pixel(307,357),blue)
    await click('#next');await click('#prev');assert.ok(await checksum()===painted);sameColor(await pixel(307,357),blue)
    await p.reload();assert.ok(await checksum()===painted);sameColor(await pixel(307,357),blue)
    await click('#clearBtn');await click('#panel .primary');assert.ok(await checksum()===start)
    await click('#undoBtn');assert.ok(await checksum()===painted);sameColor(await pixel(307,357),blue)
    await click('#done')
    await click('#send')
    const shared=await p.evaluate(()=>window.shareTest)
    assert(shared[0].includes('草莓小狗'));assert.equal(shared[1],'image/png')
    const download=p.waitForEvent('download')
    await click('#download')
    const data=fs.readFileSync(await (await download).path())
    assert.equal(data.length,shared[2])
    assert.equal(data.readUInt32BE(16),1200);assert.equal(data.readUInt32BE(20),1500)
    await click('#closeBtn')
    for(let i=0;i<6;i++){
      await click('#choose');await p.locator('.gallery button').nth(i).tap()
      await click('#reference');await click('#closeBtn')
      assert.equal(await p.evaluate(()=>id),i)
      const before=await checksum()
      await click('[title=晴空蓝]');await tap(265,240)
      assert.ok(await checksum()!==before)
    }
    assert.deepEqual(errors,[])
    console.log('PASS: six drawings, tap and drag, boundary, undo/redo, erasing, reset, persistence, 1200x1500 download and simulated OS handoff.')
    for(const [width,height] of [[320,568],[360,740],[375,667],[390,844],[430,932],[768,1024],[844,390],[1280,720],[1440,900]]){
      await p.setViewportSize({width,height})
      await click('[data-tool=wax]')
      await p.waitForTimeout(220)
      const missed=await p.evaluate(()=>[...document.querySelectorAll('main button:not(:disabled)')].filter(b=>{
        const r=b.getBoundingClientRect()
        return !b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
      }).map(b=>b.title||b.id||b.textContent))
      assert.deepEqual(missed,[],width+'x'+height+' missed '+missed.join(','))
    }
    console.log('PASS: all controls reachable at nine viewport sizes.')
  }finally{await b.close()}
}
test().catch(err=>{console.error(err);process.exitCode=1})
