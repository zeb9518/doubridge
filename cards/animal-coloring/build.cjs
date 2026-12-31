// Bundle the standalone, offline browser edition. Run with node build.cjs
const fs=require('node:fs')
const {join}=require('node:path')
const read=name=>fs.readFileSync(join(__dirname,'src',name),'utf8')
const html=read('index.html')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
  .replace(/<script src="(\w+\.js)"><\/script>/g,(_,name)=>'<script>'+read(name)+'</script>')
fs.writeFileSync(join(__dirname,'index.html'),html)
