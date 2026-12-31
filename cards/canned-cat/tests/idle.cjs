// Advance the browser clock through actual idle intervals without sleeping.
const assert=require('node:assert/strict')
module.exports=async function checkIdle(page){
  const start=new Date('2026-01-01T00:00:00.000Z')
  await page.clock.install({time:start})
  await page.clock.pauseAt(new Date(+start+1000))
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.reload()
  const tap=selector=>page.locator(selector).tap({timeout:3000})
  const state=()=>page.locator('#pet').evaluate(el=>({
    action:el.dataset.idle,
    mood:el.querySelector('.face')?.dataset.mood,
    ear:el.querySelector('.ear')?.style.transform,
    clip:el.querySelector('.peek')?.style.clipPath,
    jaw:el.querySelector('.jaw')?.transform.baseVal[0]?.matrix.d,
    depth:el.querySelector('.pet')?.getBoundingClientRect().top-el.querySelector('.model')?.getBoundingClientRect().top
  }))
  async function until(condition,limit=6000){
    for(let t=0;t<limit;t+=100){
      await page.clock.fastForward(100)
      const result=await state()
      if(condition(result))return result
    }
    assert.fail('Idle condition timed out '+condition+' '+JSON.stringify(await state()))
  }
  const habits=['sniff','hide','giggle','nap','lick','listen','wink','sneeze','stargaze']
  await tap('#book')
  const slotStates=()=>page.locator('.slot').evaluateAll(slots=>slots.map(slot=>({
    action:slot.dataset.idle,mood:slot.querySelector('.face').dataset.mood,
    hiding:!!slot.querySelector('.peek.hiding'),pose:slot.querySelector('.pet').style.transform
  })))
  const seen=new Set()
  let simultaneous=false,checkedReturn=false
  for(let t=0;t<5500;t+=100){
    await page.clock.fastForward(100)
    const states=await slotStates()
    states.forEach(({action,mood},i)=>{
      if(action===habits[i]&&mood===action)seen.add(action)
    })
    if(states.filter(s=>s.action).length>=2)simultaneous=true
    if(!checkedReturn&&states[1].hiding&&states[0].action){
      await tap('.slot:nth-child(2)')
      assert.equal(await page.locator('#identity h2').textContent(),'煤球')
      await tap('#feed')
      assert.equal((await state()).mood,'eating')
      await page.clock.fastForward(1500)
      assert.deepEqual(await slotStates(),states)
      await tap('#again')
      assert.deepEqual(await slotStates(),states)
      checkedReturn=true
    }
  }
  assert.equal(seen.size,9)
  assert.ok(simultaneous&&checkedReturn)
  assert.ok(await page.evaluate(()=>{
    const ids=[...document.querySelectorAll('clipPath[id]')].map(el=>el.id)
    return ids.length>=10&&ids.length===new Set(ids).size
  }))
  console.log('Independent album animations, tap during hide, pause and return passed.')
  for(let i=0;i<habits.length;i++){
    await tap('.slot:nth-child('+(i+1)+')')
    await until(s=>s.action==='blink'&&s.mood==='blink')
    await until(s=>s.action===habits[i]&&s.mood===habits[i])
    if(i===1){
      await until(s=>s.clip&&s.depth>25)
      await until(s=>s.clip&&s.depth<0)
      await tap('#pet')
      const s=await state()
      assert.equal(s.mood,'content')
      assert.ok(!s.clip&&!s.action)
    }else if(i===3){
      await until(s=>s.jaw>.8)
      await tap('#feed')
      assert.equal((await state()).mood,'eating')
      await page.clock.fastForward(1200)
      assert.ok(!(await state()).action)
    }else if(i===5){
      await until(s=>s.action==='ears'&&s.ear&&s.ear!=='rotate(0deg)')
      await tap('#wand')
      assert.equal((await state()).mood,'chase')
    }
    await tap('#again')
    assert.ok(!(await state()).action)
  }
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForFunction(()=>!document.querySelector('.slot[data-idle]'),null,{timeout:2000})
  await page.clock.fastForward(1200)
  assert.ok((await slotStates()).every(s=>!s.action&&!s.mood&&!s.hiding))
  await tap('.slot:first-child')
  for(let i=0;i<35;i++){
    await page.clock.fastForward(250)
    assert.equal((await state()).action,undefined)
  }
  await page.emulateMedia({reducedMotion:'no-preference'})
  await until(s=>s.action==='blink')
  await tap('#again')
  await page.clock.fastForward(8000)
  assert.equal((await state()).action,undefined)
  console.log('Nine idle habits, interrupts, scene cleanup and reduced motion passed.')
}
