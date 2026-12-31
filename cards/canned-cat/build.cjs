const fs=require('node:fs')
const file=name=>__dirname+'/src/'+name
const read=name=>fs.readFileSync(file(name),'utf8')
const css=read('style.css').replace('cats.png',()=> 'data:image/png;base64,'+fs.readFileSync(file('cats.png')).toString('base64'))
const html=read('index.html')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
 .replace(/<script src="(.*?\.js)"><\/script>/g,(_,name)=>'<script>'+read(name)+'</script>')
fs.writeFileSync(__dirname+'/index.html',html)
