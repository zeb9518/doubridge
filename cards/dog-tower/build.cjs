const fs = require('node:fs')
const { join } = require('node:path')
const read = name => fs.readFileSync(join(__dirname, 'src', name), 'utf8')
const html = read('index.html').replace(/<script src="(\w+\.js)"><\/script>/g,
  (_, name) => '<script>' + read(name) + '</script>')
fs.writeFileSync(join(__dirname, 'index.html'), html)
