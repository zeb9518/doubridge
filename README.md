# 抖音兴趣卡片 · doubridge

一个 Git 仓库，每张兴趣卡都是可独立复制、构建和测试的项目。打开卡片目录的 `index.html` 即可离线体验现有网页版。开发前先读 [Agent 协作规则](AGENTS.md)，制作抖音版本时按 [抖音小站验收流程](docs/douyin.md) 操作。

## 首批项目

| 项目 | 中文名 | 网页体验 |
| --- | --- | --- |
| [angry-frog](cards/angry-frog/) | 生气蛙蛙 | 用道具和连招解锁表情 |
| [animal-coloring](cards/animal-coloring/) | 小动物涂色铺 | 为六张动物线稿上色、导出图片 |
| [canned-cat](cards/canned-cat/) | 罐头猫 | 开罐收集猫咪，查看图鉴 |
| [dog-tower](cards/dog-tower/) | 汪汪盖楼 | 根据风向和落点叠高楼 |
| [rubber-dog](cards/rubber-dog/) | 橡皮狗 | 拉伸、回弹、收集玩具贴纸 |

原根目录的入口和 game/、tests/、previews/ 归入 dog-tower，原 coloring 归入 animal-coloring。首批五张均为网页项目。网页可运行不能证明通过抖音小站验收。完整清单以 `node tools/cards.mjs list` 为准。

## 根目录

| 位置 | 允许存放的内容 |
| --- | --- |
| [cards/](cards/) | 每张卡的全部源码、依赖声明、素材、测试和交付预览 |
| [tools/](tools/) | 建卡、目录检查、批量测试及其回归用例 |
| [docs/](docs/) | 跨项目规范与验收说明 |
| [.agents/skills/](.agents/skills/doubridge-card/SKILL.md) | 可随仓库分发的 Codex 技能 `$doubridge-card` |
| [.github/workflows/](.github/workflows/) | 推送和合并请求时的自动检查 |
| README.md、AGENTS.md、.gitignore | 使用入口、会话约束、忽略规则 |

## 常用命令

需要 Node.js 22 或 24、npm 和 Python 3。以下均从仓库根执行，不需要在根目录安装依赖。

```sh
node tools/cards.mjs list
node tools/cards.mjs check
node --test tools/*.test.mjs
node tools/cards.mjs setup
node tools/cards.mjs test
```

单卡开发给 setup、test 加上 ID，例如 `node tools/cards.mjs test dog-tower`。setup 按卡执行 npm ci，需要时安装 Chromium。test 先构建再运行测试。也可单独复制一个项目，在该目录执行 npm ci、npm run build 和 npm test，浏览器测试首次运行前执行 npm run browser。

## 创建与命名

先确认玩法，按 [平台流程](docs/douyin.md) 核验资格。用 `node tools/cards.mjs new moon-rabbit "月亮兔"` 预留新目录。命令拒绝重复 ID，生成的骨架在补齐工程和真实用例前无法通过检查。不要重复运行来覆盖已有目录。

每张卡使用稳定的小写英文短名。目录名、package.json 的 name 和依赖锁文件中的 name 必须一致。中文展示名放在 card.title 和本卡 README 首行。card.target 表示工程类型，web 为网页，douyin 为抖音小站，dual 同时包含两者。验收状态另记。

| 卡内位置 | 用途 |
| --- | --- |
| README.md、package.json、package-lock.json | 使用说明、命令、独立依赖版本 |
| src/、build.cjs 或 build.py、index.html | 网页源码、构建器与重新生成的离线入口 |
| douyin/ | 官方 CLI 的独立工程，按模板保留 SDK、类型和场景文件 |
| assets/、previews/、docs/ | 原始素材、精选预览、本卡补充说明，按需创建 |
| tests/ | 可重复运行的本地测试，平台工程还需 actions.json |
| .artifacts/ | 本地截图、验收报告、临时产物，Git 忽略 |

并行会话使用仓库外的独立 worktree。只提交当前任务对应的路径。公开仓库中不要存放令牌、设备日志、平台授权信息或未获公开许可的素材。
