const fs=require('node:fs')
const script=['game','ink','frog','view','browser'].map(f=>fs.readFileSync(__dirname+'/src/'+f+'.js','utf8')).join('\n')
const html=fs.readFileSync(__dirname+'/src/template.html','utf8')
fs.writeFileSync(__dirname+'/index.html',html.replace('/* scripts */',()=>script))
