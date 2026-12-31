import test from 'node:test'
import assert from 'node:assert/strict'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const exec = promisify(execFile)

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'doubridge-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const path = name => join(root, name)
  function put(name, data = '') {
    mkdirSync(dirname(path(name)), {recursive: true})
    writeFileSync(path(name), data)
  }
  for (const file of ['AGENTS.md', 'README.md', '.gitignore', '.agents/skills/doubridge-card/SKILL.md', 'docs/douyin.md']) put(file)
  mkdirSync(path('tools'))
  mkdirSync(path('cards'))
  copyFileSync(new URL('./cards.mjs', import.meta.url), path('tools/cards.mjs'))
  const run = (...args) => exec(process.execPath, [path('tools/cards.mjs'), ...args], {cwd:tmpdir()})
  return {path, put, run}
}

test('invalid IDs never create a card or escape cards/', async t => {
  const {path, run} = fixture(t)
  for (const id of ['../escape','/escape','My-Card','a--b','卡片','001-card','dog_tower','a/../b']) {
    await assert.rejects(run('new', id, '测试'), /ID/)
  }
  assert.deepEqual(readdirSync(path('cards')), [])
})

test('two sessions can only reserve a name once and cannot overwrite work', async t => {
  const {path, put, run} = fixture(t)
  const result = await Promise.allSettled(['甲','乙'].map(title => run('new','blue-whale',title)))
  assert.equal(result.filter(r => r.status === 'fulfilled').length, 1)
  const card = 'cards/blue-whale/'
  const pkg = JSON.parse(readFileSync(path(card+'package.json')))
  assert.equal(pkg.name, 'blue-whale')
  assert.equal(pkg.card.target, 'douyin')
  const name = pkg.card.title
  assert.ok((await run('list')).stdout.includes(name))
  await assert.rejects(run('new','blue-whale','覆盖'), /已存在/)
  assert.ok(readFileSync(path(card+'README.md'),'utf8').startsWith('# '+name))
  await assert.rejects(run('check'), /tests|本地测试/)
  put(card+'tests/play.cjs', 'require("node:assert/strict").ok(true)')
  put(card+'douyin/main.js')
  await assert.rejects(run('check'), /actions.json/)
  put(card+'tests/actions.json', JSON.stringify({steps:[{id:'touch'}]}))
  await run('check')
})

test('reject misplaced files, wrong package names, nested repositories and links', async t => {
  const {path, put, run} = fixture(t)
  const card = 'cards/demo/'
  const pkg = {name:'demo',private:true,card:{title:'样例',target:'web'},scripts:{build:'node build.cjs',test:'node tests/play.cjs'}}
  put(card+'package.json', JSON.stringify(pkg))
  put(card+'package-lock.json','{"name":"demo"}')
  put(card+'README.md','# 样例')
  put(card+'src/main.js')
  put(card+'index.html','<title>demo</title>')
  put(card+'tests/play.cjs')
  await run('check')
  for (const file of ['index.html', 'other/src/a.js',card+'screenshot.png',card+'src/.git']) {
    put(file)
    await assert.rejects(run('check'), /归档|嵌套/)
    rmSync(path(file.startsWith('other/')?'other':file), {recursive:true})
  }
  symlinkSync(path('docs'), path(card+'src/external'))
  await assert.rejects(run('check'), /链接/)
  put(card+'package.json',JSON.stringify({...pkg,name:'other'}))
  await assert.rejects(run('check'), /包名/)
})
