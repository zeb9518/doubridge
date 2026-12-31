"""Assemble the self-contained offline edition, including short rubber-toy effects."""
import math, io, base64, wave, json, struct, random
from pathlib import Path
root=Path(__file__).resolve().parent
rng=random.Random(244)
def effect(key,duration):
    samples=[]
    phase=0
    rate=22050
    for j in range(int(rate*duration)):
        t=j/rate
        f=t/duration
        noise=rng.uniform(-1,1)
        if key=='spring':
            hz=245+185*math.cos(t*45)*math.exp(-7*t)+130*math.exp(-26*t)
            env=math.exp(-6.8*t)
        elif key in ('pop','bounce','tickle','puff','prize'):
            hz={'pop':420+910*f,'bounce':162+210*math.exp(-f*6),'tickle':450+285*math.sin(f*12),'puff':122+470*(1-f)**3,'prize':530+580*f+90*math.sin(25*f)}[key]
            env=(1-f)**1.5*.74
        elif key=='pull':
            hz=255+310*f+18*math.sin(t*200)
            env=.42*math.sin(math.pi*f)**2
        elif key=='eat':
            u=(t%.109)/.109
            hz=320+250*(1-u)**4
            env=.65*math.exp(-u*4)
        elif key=='swap':
            hz=610-410*f**.45
            env=(1-f)**3
        else:
            hz=340+490*math.exp(-27*t)
            env=(1-f)**3
        phase+=2*math.pi*hz/rate
        value=math.sin(phase)+.19*math.sin(2*phase)
        if key=='puff':value=.54*value+.52*noise
        if key=='eat':value=.3*value+.89*noise
        samples.append(int(22000*env*min(1,t*240,(duration-t)*105)*value))
    buf=io.BytesIO()
    with wave.open(buf,'wb') as out:
        out.setparams((1,2,rate,len(samples),'NONE',''))
        out.writeframes(struct.pack('<%dh'%len(samples),*samples))
    return 'data:audio/wav;base64,'+base64.b64encode(buf.getvalue()).decode()
bank={k:effect(k,d) for k,d in dict(spring=.535,boop=.185,swap=.12,eat=.218,pull=.24,pop=.102,bounce=.15,tickle=.162,puff=.34,prize=.36).items()}
html="""<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>橡皮狗 · 捏一捏，拉一拉</title>
<style>
*{box-sizing:border-box}
html{padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);background:#fffaf0}
body{margin:0;overflow:hidden;overscroll-behavior:none}
canvas{display:block;position:fixed;inset:0;width:100%;height:100%;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
</style></head><body>
<canvas aria-label="橡皮狗。按住狗狗拉动再松手，点下方头像换狗，点玩具盒选择道具，点贴纸查看装扮。方向键换狗，空格轻捏，M 切换音效。"></canvas>
<script>
'use strict'
"""
html+='const audioBank='+json.dumps(bank)+'\n'
for module in ['physics','art','play','accessories','toy','browser']:
    html+=(root/'src'/(module+'.js')).read_text()+'\n'
(root/'index.html').write_text(html+'</script></body></html>\n')
