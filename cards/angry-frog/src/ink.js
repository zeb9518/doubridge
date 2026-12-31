// A small shared drawing vocabulary. All positions are in a 390-wide view.
let c
const K='#211c19',paper='#fffaeb',white='#fffefa',red='#fa5641',pink='#ff838a',sun='#ffcf42'
const {sin,cos,PI}=Math
function at(x,y,a,sx,sy,fn){
  c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy)
  fn();c.restore()
}
function ink(path,fill,w=3,stroke=K){
  const p=typeof path==='string'?new Path2D(path):path
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(w){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
  return p
}
function oval(x,y,rx,ry,fill,w=3,stroke=K,angle=0){
  const p=new Path2D();p.ellipse(x,y,rx,ry,angle,0,2*PI);return ink(p,fill,w,stroke)
}
function box(x,y,w,h,r,fill,b=3,stroke=K){
  const p=new Path2D()
  p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r)
  p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath()
  return ink(p,fill,b,stroke)
}
function label(str,x,y,size,color=K,bold=.045,align='center',max=380){
  c.save()
  c.font='700 '+size+'px "PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif'
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=c.strokeStyle=color
  const shrink=Math.min(1,max/(c.measureText(str).width||1))
  c.translate(x,y);c.scale(shrink,shrink)
  if(bold){c.lineWidth=size*bold*.54;c.strokeText(str,0,0)}
  c.fillText(str,0,0);c.restore()
}
function star(x,y,s,a=0,color=sun){
  at(x,y,a,s,s,()=>ink('M 0 -16 Q 2 -3 12 0 Q 2 2 0 16 Q -2 3 -12 0 Q -2 -2 0 -16Z',color,2.6))
}
function anger(x,y,s,a){
  at(x,y,a,s,s,()=>{
    for(let i=0;i<4;i++){
      ink('M -3 -16 Q -3 -4 -15 -4 L -15 -9 Q -8 -8 -9 -16 Z',red,1.9)
      c.rotate(PI/2)
    }
  })
}
function flame(x,y,s){
  at(x,y,0,s,s,()=>{
    ink('M -7 16 Q -21 9 -13 -5 Q -11 -1 -8 0 Q -10 -8 -2 -20 Q 9 -13 7 -3 Q 11 -5 12 -9 C 22 6 11 23 -7 16 Z',red,3)
    ink('M -5 14 Q -10 10 -6 5 L -4 8 Q -3 2 1 -2 Q 11 11 4 15 Q 0 17 -5 14',sun,0)
  })
}
// Individually drawn strokes give the title uneven weight and a sticker edge.
function title(x,y){
  const glyphs=[
    'M9 6 Q7 13 2 18 M7 13 Q21 11 35 12 M19 3 L20 37 M7 25 Q19 23 32 24 M2 39 Q18 37 38 38',
    'M11 1 Q9 8 2 15 M10 6 Q24 4 37 5 M13 14 L32 14 M5 24 Q20 22 30 23 Q30 38 36 40 Q39 40 40 34',
    'M2 11 L2 25 L15 24 L15 11 Z M8 3 L8 35 M1 37 L15 34 M14 31 L17 37 M21 10 L38 9 M29 3 L29 17 M20 18 L39 17 M22 27 L37 26 M29 22 L30 37 M20 39 L40 38'
  ]
  for(const [w,col,off] of [[14,white,3],[13,white,0],[7,K,.5],[7,K,0]]){
    for(let i=0;i<4;i++){
      at(x+i*47,y+[1,-2,2,-1][i]+off,[-.1,.04,-.065,.09][i],1,1,()=>{
        c.translate(-20,-21);ink(glyphs[Math.min(i,2)],null,w-(i>1?1.65:i===1?1:0),col)
      })
    }
  }
  anger(x+171,y-19,.76,.27)
}
function prop(i,x,y,s=1,a=0,t=0){
  at(x,y,a,s,s,()=>{
    if(i>=4){extraProp(i,t)}else if(i===0){
      ink('M-14 14 Q-20 -1 -6 -13 Q-4 -13 -3 -7 L0 -18 Q14 -28 22 -23 Q27 -17 17 -3 L9 -1 L15 1 Q5 14 -14 14Z','#fffef1',3.3)
      ink('M-21 22 Q-6 5 12 -12',null,3.4)
      ink('M-6 6 L2 5 M1 -1 L2 -7',null,2.1)
    }else if(i===1){
      at(3,0,-.6,1,1,()=>{
        ink('M-7 -7 L-15 -15 M6 -7 L14 -15 M-8 7 L-16 15 M7 8 L13 17 M0 4 L-1 18',null,2.7)
        oval(1,1,13,16,'#443e3b',3)
        for(const d of [-1,1]){
          oval(14*d,5,8,17,'#fffef5',2.8,K,(-.9+.23*sin(t*32))*d)
          oval(d*7,-11,7.5,8.4,white,2.6)
          oval(d*7-2,-13,3,3,K,0)
        }
      })
    }else if(i===2){
      ink('M-9 12 L-15 22 M9 12 L15 22 M0 -15 L0 -21 M-3 -21 L3 -21',null,3.5)
      for(const d of [-1,1])oval(14*d,-14,9,6,red,3,K,d*.68)
      oval(0,2,18,18,red,3);oval(0,2,13.5,13.5,white,2.2)
      ink('M0 -7 L0 2 L6 6',null,2.8)
    }else{
      ink('M1 -11 Q-3 -27 16 -23 Q16 -12 1 -11Z','#6eb862',2.6)
      at(0,2,-.68,1,1,()=>{
        ink('M-20 -5 Q-15 -18 7 -16 Q15 -16 20 -9 Q27 -8 23 0 Q20 14 0 16 Q-14 17 -19 10 Q-28 8 -23 1 Z','#ffce26',3)
        ink('M-11 -6 Q-6 -11 3 -10',null,3.8,white)
        oval(10,7,1.2,1.5,K,0);oval(14,3,1.2,1.5,K,0)
      })
    }
  })
}
function bookIcon(){
  at(0,0,-.14,1,1,()=>{
    box(-12,-13,24,27,4,'#ff906c',2.4)
    box(-12,-14,23,24,4,sun,2.4)
    ink('M-15 -8 L-10 -8 M-15 -1 L-10 -1 M-15 6 L-10 6',null,2.6)
    oval(1,0,7,5,'#c5d271',1.6)
    for(const d of [-1,1]){oval(1+3*d,-4,2.8,2.5,white,1.3);oval(1+3*d,-4,1,1,K,0)}
    ink('M0 1 Q1 3 3 1',null,1.15)
  })
}
function volume(muted){
  ink('M-12 -5 L-7 -5 L0 -11 L0 11 L-7 5 L-12 5Z',K,2.3)
  ink(muted?'M5 -4 L13 4 M13 -4 L5 4':'M5 -5 Q10 0 5 5 M9 -9 Q18 0 9 9',null,2.8)
}
function hand(){
  at(0,0,-.29,1,1,()=>{
    ink('M-4 10 L-10 2 Q-12 -3 -8 -2 L-4 1 L-4 -9 Q-2 -14 1 -10 L1 -4 Q4 -6 6 -3 Q11 -4 10 3 L8 10Z',white,2.1)
    ink('M-11 -7 L-14 -9 M-9 -12 L-11 -15 M4 -13 L6 -16',null,2.1)
  })
}
function extraProp(i,t){
  const ice='#94e4ff',violet='#a28adf',gray='#b9bdc1'
  switch(i){
    case 4:
      at(0,0,.55,1,1,()=>{
        box(-4,-26,8,34,4,'#e9ac65')
        ink('M-17 16 Q-16 0 0 0 Q17 0 17 16Z',red)
        box(-21,14,42,7,3,red);ink('M-9 9 L-6 6',null,3,white)
      });break
    case 5:
      ink('M-3 -20 L16 -20 L15 11 Q11 23 -12 21 Q-25 19 -20 7 Q-17 3 -4 4Z',pink)
      ink('M-2 -12 L14 -12 M-13 5 Q-5 9 -8 19 M6 0 Q5 9 14 9',null,2.6)
      ink('M-15 -2 Q-22 -6 -16 -12 M-10 -9 Q-15 -14 -10 -21',null,2.5,'#524239');break
    case 6:
      ink('M-10 3 L-8 20 L1 20 L-1 3Z','#7266be')
      box(-22,-7,15,16,5,red)
      ink('M-13 -8 L15 -20 L15 18 L-14 8Z',white)
      oval(14,-1,6,19,red);ink('M-11 -6 L-11 7',null,3.5,red);break
    case 7:
      ink('M-20 15 Q5 9 -2 -5 Q-4 -23 13 -17 C33 -3 6 30 -20 19Z',red)
      ink('M3 -14 Q6 -21 14 -17 Q19 -24 23 -19 L17 -14 L17 -6 L10 -11Z','#74b952',2.5)
      ink('M6 -6 Q8 1 1 7',null,3,white);break
    case 8:
      ink('M-10 -11 L-14 -21 L14 -21 L10 -10Z',gray)
      for(let x=-8;x<=8;x+=5)ink('M'+x+' -21 v5',null,1.7)
      box(-10,-11,20,34,6,'#6699df');box(-3,-5,6,14,3,white,2.5);break
    case 9:
      ink('M2 -11 Q-4 -25 17 -18',null,3.5)
      box(-3,-16,10,11,2,'#585258')
      oval(-4,4,17,17,'#403b40')
      ink('M-15 2 Q-13 -5 -8 -5',null,3.8,white)
      star(17,-16,.64,.25);break
    case 10:
      ink('M-21 -12 L2 -21 L20 -11 L19 10 L-3 22 L-21 12Z',ice)
      ink('M-20 -11 L-3 -2 L19 -11 M-3 -2 L-3 20',null,2.6)
      ink('M-12 -11 L1 -16 M5 3 L9 -3 M7 8 L14 -2',null,3.4,white);break
    case 11:
      box(-17,-20,34,42,4,white);box(-9,-23,18,8,3,'#9e9693',2.4)
      label('加班',0,-4,12);ink('M-10 6 L7 6 M-10 12 L0 12',null,2.3)
      oval(10,12,6,6,null,2.6,red);break
    case 12:
      oval(0,2,18,13,gray);oval(0,-4,14,14,ice)
      ink('M-9 -7 Q-8 -11 -4 -12',null,3,white)
      oval(0,3,24,8,violet)
      for(const d of [-1,0,1])oval(14*d,4,2.5,2.5,sun,1.6)
      ink('M-9 16 l-3 5 M0 17 v6 M9 16 l3 5',null,2.6);break
    case 13:
      ink('M-13 6 C-26 5 -27 -12 -14 -12 Q-5 -30 9 -15 C23 -20 31 3 15 5Z','#9890ba')
      ink('M-2 -6 L-13 12 L-3 10 L-7 23 L12 2 L3 3 L8 -6Z',sun,2.6);break
    case 14:
      oval(0,0,17,17,violet);oval(0,0,12,12,'#211c29',2)
      ink('M-17 -5 C-47 11 29 14 17 -4',null,4,K);ink('M-18 -4 C-42 8 26 11 19 -3',null,2,white)
      star(15,-15,.5,.2);break
    case 15:
      ink('M-21 0 Q-17 -16 -1 -20 L-3 -12 L19 -24 L15 -7 L22 -11 Q17 13 4 15Z',red)
      ink('M-13 1 L-4 -9 L-5 -3 L10 -13 L6 4Z',sun,0)
      oval(-5,7,15,14,'#9e7262')
      oval(-10,3,4,3,'#654638',1.8);oval(0,12,2.7,2.7,K,0);break
  }
}
