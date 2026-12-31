const fs=require('node:fs')
const src=['game','ink','frog','view'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n')
module.exports=new Function(src+'\nreturn {FrogGame,draw,stickers,actions}')()
