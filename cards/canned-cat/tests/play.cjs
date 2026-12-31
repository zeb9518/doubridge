const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const url=pathToFileURL(__dirname+'/../index.html').href
async function test(){
  const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{})
  try{
    const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:2})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
    await p.goto(url)
    fs.mkdirSync(__dirname+'/../.artifacts/screenshots',{recursive:true})
    const snap=async name=>p.screenshot({path:__dirname+'/../.artifacts/screenshots/'+name+'.png'})
    const tap=s=>p.locator(s).first().tap({timeout:3000})
    const text=s=>p.locator(s).textContent()
    const visible=s=>p.locator(s).waitFor({state:'visible',timeout:3000})
    const session=await p.context().newCDPSession(p)
    const touch=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,
      touchPoints:type==='touchEnd'||type==='touchCancel'?[]:[{x,y}]})
    async function pull(partial=false){
      const rect=await p.locator('#ring').boundingBox()
      const x=rect.x+rect.width/2,y=rect.y+rect.height/2
      await touch('touchStart',x,y)
      await touch('touchMove',x+rect.width*.15,y-rect.width*.78)
      if(partial){
        assert.equal(await text('#book span'),'0/9')
        assert.ok(await p.locator('#eyes').evaluate(el=>Number(el.style.opacity)>.7))
        await snap('掀开一半')
        await touch('touchEnd')
        await p.waitForTimeout(410)
        assert.equal(await p.locator('#eyes').evaluate(el=>el.style.opacity),'0')
        assert.equal(await text('#book span'),'0/9')
        await visible('#sealed')
        return
      }
      await touch('touchMove',x+rect.width*.46,y-rect.width*1.42)
      await touch('touchEnd')
      // Keep the next tap separate from the upward swipe even with reduced motion.
      await p.waitForTimeout(450)
      await visible('#result:not(.jumping)')
    }
    const open=async s=>{await tap(s);await visible('#ring');await pull()}
    await p.waitForTimeout(300)
    await snap('挑罐头')
    assert.equal(await p.locator('#home .cat').count(),0)
    assert.equal(await p.locator('.choice .lid').count(),9)
    assert.equal(new Set(await p.locator('.choice .body').evaluateAll(els=>els.map(el=>el.innerHTML))).size,9)
    async function useToy(key,across,drop=true){
      const toy=await p.locator('#'+key).boundingBox()
      const face=await p.locator('#pet .cat').boundingBox()
      await touch('touchStart',toy.x+toy.width/2,toy.y+toy.height/2)
      for(const x of across)await touch('touchMove',face.x+face.width*x,face.y+face.height*.57)
      await touch(drop?'touchEnd':'touchCancel')
    }
    await tap('.choice')
    await p.waitForTimeout(720)
    await visible('#sealed')
    await snap('拉环')
    await tap('#ring')
    await tap('#knock')
    const clue=await text('#clue')
    await tap('#book')
    await tap('#back')
    assert.equal(await text('#clue'),clue)
    await tap('#knock')
    await tap('#knock')
    assert.equal(await p.locator('#beats .lit').count(),3)
    await p.waitForTimeout(440)
    await pull(true)
    await pull()
    assert.equal(await p.locator('#pet .pin').count(),1)
    await tap('#pet')
    await p.waitForTimeout(355)
    await snap('摸摸猫')
    const expression=()=>p.locator('#pet .face').evaluate(el=>({
      mood:el.dataset.mood,
      lids:Array.from(el.querySelectorAll('.soft'),l=>Number(l.style.opacity)),
      jaw:el.querySelector('.jaw').transform.baseVal[0].matrix.d,
      gaze:Array.from(el.querySelectorAll('.iris'),p=>{
        const m=new DOMMatrix(getComputedStyle(p).transform)
        return [m.e,m.f]
      })
    }))
    const content=await expression()
    assert.equal(content.mood,'content')
    assert.deepEqual(content.lids,[1,1])
    await tap('#pet')
    assert.equal(await p.locator('#affection .lit').count(),1)
    await useToy('feed',[.5],false)
    assert.equal(await p.locator('#playLayer>*').count(),0)
    assert.equal(await p.locator('#affection .lit').count(),1)
    await useToy('feed',[.5])
    await p.waitForTimeout(160)
    await snap('喂小鱼干')
    const firstBite=await expression()
    assert.equal(firstBite.mood,'eating')
    assert.ok(firstBite.jaw>.69)
    // Sample rendered jaw motion until the lick. Count real closed-to-open cycles.
    const chews=await p.locator('#pet .face').evaluate(async el=>{
      let peaks=0,closed=false,licked=false
      while(el.dataset.mood==='eating'){
        const size=el.querySelector('.jaw').transform.baseVal[0].matrix.d
        if(size<.14)closed=true
        if(closed&&size>.26){peaks++;closed=false}
        if(Number(el.querySelector('.lick').style.opacity)>.5)licked=true
        await new Promise(requestAnimationFrame)
      }
      return {peaks,licked}
    })
    assert.ok(chews.peaks>=2&&chews.licked,JSON.stringify(chews))
    assert.equal((await expression()).mood,undefined)
    assert.equal(await p.locator('#affection .lit').count(),2)
    await tap('#wand')
    await p.waitForTimeout(510)
    await snap('逗猫棒')
    await visible('#affection .lit:nth-child(3)')
    assert.equal(await p.locator('#affection .lit').count(),3)
    assert.match(await text('#tag'),/好朋友/)
    const name=await text('#identity h2')
    await tap('#book')
    assert.equal(await p.locator('.slot:enabled').count(),1)
    assert.equal(await p.locator('.slot:disabled .mystery').count(),8)
    assert.equal(await p.locator('.slot:disabled .cat').count(),0)
    assert.equal(await p.locator('.slot .model').count(),1)
    assert.equal(await p.locator('.slot:enabled .tin').innerHTML(),await p.locator('#pet .tin').innerHTML())
    await tap('.slot:enabled')
    assert.equal(await text('#identity h2'),name)
    await tap('#again')
    await tap('#back')
    assert.equal(await p.locator('#affection .lit').count(),3)
    assert.equal(await text('#identity h2'),name)
    await tap('#sound')
    await p.reload()
    assert.equal(await text('#book span'),'1/9')
    assert.equal(await p.getAttribute('#sound','aria-pressed'),'false')
    await p.emulateMedia({reducedMotion:'reduce'})
    await tap('#book')
    assert.equal(await p.locator('.slot .pin').count(),1)
    assert.equal(await p.locator('.slot>.heart').count(),1)
    await tap('#back')
    let prev=1,repeats=0,draws=1
    while(prev<9&&draws<25){
      await open('.choice:nth-child('+(1+draws%9)+')')
      const count=Number((await text('#book span'))[0])
      repeats=count===prev?repeats+1:0
      assert.ok(repeats<=2)
      prev=count;draws++
      await tap('#again')
      await visible('#home')
    }
    assert.equal(prev,9)
    await tap('#book')
    await p.emulateMedia({reducedMotion:'no-preference'})
    const fishReplies=new Set(),wandReplies=new Set(),wishes=new Set()
    for(let i=0;i<9;i++){
      await p.locator('.slot').nth(i).tap()
      wishes.add(await text('#speech'))
      await tap('#stroke')
      await p.waitForTimeout(205)
      assert.deepEqual((await expression()).lids,[1,1])
      await tap('#feed')
      await p.waitForTimeout(185)
      assert.ok((await expression()).jaw>.69)
      const reply=await text('#speech')
      fishReplies.add(reply)
      await useToy('feed',[.3,.5])
      assert.equal(await text('#speech'),reply)
      const wand=await p.locator('#wand').boundingBox()
      const r=await p.locator('#pet .cat').boundingBox()
      await touch('touchStart',wand.x+30,wand.y+30)
      for(const sign of [-1,1]){
        await touch('touchMove',r.x+r.width*(.5+.46*sign),r.y+r.height*(.5+.34*sign))
        await p.waitForTimeout(140)
        const {mood,gaze}=await expression()
        assert.equal(mood,'chase')
        for(const [x,y] of gaze)assert.ok(x*sign>2&&y*sign>1,JSON.stringify({i,sign,gaze}))
      }
      await touch('touchEnd')
      wandReplies.add(await text('#speech'))
      assert.equal(await p.locator('#affection .lit').count(),3)
      await tap('#again')
      assert.equal(await p.locator('#playLayer>*').count(),0)
    }
    for(const replies of [fishReplies,wandReplies,wishes])assert.equal(replies.size,9)
    assert.equal(await p.locator('.slot>.heart').count(),9)
    await snap('全员图鉴')
    await p.emulateMedia({reducedMotion:'reduce'})
    await tap('.slot:last-child')
    assert.match(await text('#tag'),/隐藏款/)
    await tap('#back')
    for(const [width,height] of [[320,568],[375,667],[412,915],[360,800],[1280,800]]){
      await p.setViewportSize({width,height})
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
      for(const button of ['#more','.slot:last-child','#book','#random','.choice:nth-child(9)','.choice:nth-child(3)','#again','#speech','#stroke','#feed','#wand']){
        if(button==='#book')await tap('#more')
        if(button==='#again')await open('#random')
        const r=await p.locator(button).boundingBox()
        assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width&&r.y+r.height<=height,button+JSON.stringify(r))
      }
      await tap('#again');await tap('#book')
    }
    await p.reload()
    assert.equal(await text('#book span'),'9/9')
    await tap('#book')
    assert.equal(await p.locator('.slot>.heart').count(),9)
    await tap('#back')
    await tap('#random')
    await p.locator('#ring').focus()
    await p.keyboard.down('Space')
    await visible('#result:not(.jumping)')
    await p.keyboard.up('Space')
    await require('./idle.cjs')(p)
    assert.deepEqual(errors,[])
    console.log('All nine collected in '+draws+' draws. Touch, navigation, layout, mute, save and reload passed.')
  }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
