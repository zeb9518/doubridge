import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const root = fileURLToPath(new URL('../', import.meta.url))
const cards = join(root, 'cards')
const read = file => readFileSync(file, 'utf8')
const json = file => JSON.parse(read(file))
const entries = dir => readdirSync(dir).filter(n => !['.DS_Store', 'Thumbs.db'].includes(n)).sort()
const rootNames = ['.git', '.gitignore', '.agents', '.github', 'README.md', 'AGENTS.md', 'cards', 'docs', 'tools']
const cardNames = ['package.json', 'package-lock.json', 'README.md', 'src', 'tests', 'previews', 'assets',
  'build.cjs', 'build.py', 'index.html', 'douyin', 'node_modules', '.artifacts', '.gitignore', 'docs']
const local = ['node_modules', '.artifacts', '.douyin-interact-bridge-cli', '__pycache__']
function requireThat(ok, reason) {
  if (!ok) throw new Error(reason)
}
function idCheck(id) {
  requireThat(typeof id === 'string' && /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id), '卡片 ID 必须为小写英文短名，如 dog-tower')
}
function titleCheck(title) {
  requireThat(typeof title === 'string' && title.trim() && title === title.trim() && !/[\r\n]/.test(title), '请提供单行展示名')
}
function direct(dir, name, type) {
  const path = join(dir, name)
  requireThat(existsSync(path) && lstatSync(path)[type](), '缺失或类型错误 ' + relative(root, path))
  return path
}
function allowOnly(dir, names) {
  const unexpected = entries(dir).filter(n => !names.includes(n))
  requireThat(!unexpected.length, '请归档散落文件 ' + unexpected.map(n => relative(root, join(dir,n))).join(', '))
}
function walk(dir) {
  for (const name of entries(dir)) {
    const path = join(dir, name)
    const stat = lstatSync(path)
    requireThat(!stat.isSymbolicLink() && name !== '.git', '禁止链接或嵌套仓库 ' + relative(root, path))
    if (stat.isDirectory() && !local.includes(name)) walk(path)
  }
}
function load(id) {
  idCheck(id)
  const dir = direct(cards, id, 'isDirectory')
  const pkg = json(direct(dir, 'package.json', 'isFile'))
  requireThat(pkg.name === id && pkg.private === true, id + ' 的包名须与目录相同且 private 为 true')
  titleCheck(pkg.card?.title)
  requireThat(['web', 'douyin', 'dual'].includes(pkg.card.target), id + ' 的 card.target 无效')
  return {dir, id, pkg}
}
function checkCard({dir, id, pkg}) {
  allowOnly(dir, cardNames)
  walk(dir)
  const file = name => direct(dir, name, 'isFile')
  const folder = name => direct(dir, name, 'isDirectory')
  requireThat(read(file('README.md')).startsWith('# ' + pkg.card.title), id + ' 的说明标题与展示名不一致')
  requireThat(json(file('package-lock.json')).name === id, id + ' 依赖锁文件与项目不匹配')
  requireThat(pkg.scripts?.test && entries(folder('tests')).some(f => /\.(cjs|mjs|js|py)$/.test(f)), id + ' 需要可执行的本地测试')
  if (pkg.card.target !== 'douyin') {
    requireThat(pkg.scripts.build && entries(folder('src')).length, id + ' 缺少网页构建命令或源码')
    requireThat(read(file('index.html')).includes('<title>'), id + ' 网页入口不完整')
  }
  if (pkg.card.target !== 'web') {
    requireThat(entries(folder('douyin')).length, id + ' 缺少抖音小站工程')
    const actions = json(file('tests/actions.json'))
    requireThat(actions.steps?.length > 0, id + ' 需要模拟器操作用例')
  } else {
    requireThat(!existsSync(join(dir, 'douyin')), id + ' 新增了平台工程，请更新 card.target')
  }
}
function create(id, title) {
  idCheck(id)
  titleCheck(title)
  const dir = join(cards, id)
  requireThat(!existsSync(dir), '项目已存在 ' + id)
  // Single atomic reservation even when two sessions choose the same ID.
  mkdirSync(dir)
  for (const name of ['tests', 'previews', 'assets']) mkdirSync(join(dir, name))
  const pkg = { name: id, private: true, card: {title, target:'douyin'}, scripts:{test:'node --test tests/play.cjs'} }
  writeFileSync(join(dir,'package.json'), JSON.stringify(pkg, null, 2) + '\n')
  writeFileSync(join(dir,'README.md'), '# ' + title + '\n\n工程位于 douyin/。本地测试用 npm test。平台验收待执行。\n')
  execFileSync('npm', ['install', '--package-lock-only', '--no-audit', '--no-fund', '--ignore-scripts'], {cwd:dir, stdio:'inherit'})
  console.log('已创建 cards/' + id + ' 骨架。按 docs/douyin.md 生成 douyin/，编写 tests/play.cjs 与 tests/actions.json 后再验收。')
}
function main([cmd, id, title, ...extra]) {
  direct(root, 'cards', 'isDirectory')
  requireThat(!extra.length, '参数过多')
  if (cmd === 'new') return create(id, title)
  requireThat(['check','list','test','setup'].includes(cmd) && title === undefined, '用法 node tools/cards.mjs list|check|test|setup [id] 或 new <id> <中文名>')
  if (cmd === 'check') {
    allowOnly(root, rootNames)
    for (const name of ['README.md','AGENTS.md','.gitignore','.agents/skills/doubridge-card/SKILL.md','docs/douyin.md']) direct(root, name, 'isFile')
  }
  const ids = id === undefined ? entries(cards) : [id]
  requireThat(ids.length, 'cards/ 为空')
  for (const name of ids) {
    const card = load(name)
    const {dir, pkg} = card
    console.log(name, pkg.card.title, pkg.card.target)
    if (cmd === 'list') continue
    checkCard(card)
    const npm = (...args) => execFileSync('npm', args, {cwd:dir, stdio:'inherit'})
    if (cmd === 'setup') {
      npm('ci', '--no-fund', '--no-audit')
      if (pkg.scripts.browser) npm('run', 'browser')
    }
    if (cmd === 'test') {
      if (pkg.scripts.build) npm('run', 'build')
      npm('test')
    }
  }
  if (cmd === 'test') console.log('本地测试通过，未执行抖音小站验收。')
  if (cmd === 'check') console.log('目录检查通过，共 ' + ids.length + ' 张卡。')
}
try { main(process.argv.slice(2)) }
catch (error) { console.error(error.message); process.exitCode = 1 }
