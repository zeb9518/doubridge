---
name: doubridge-card
description: 在 doubridge 仓库内新建、归档、修改或验证独立抖音兴趣卡。处理多会话目录冲突、英文短名、单卡构建、测试和抖音小站验收交接。仅用于此仓库。
---

从 Git 根目录读取 AGENTS.md。先用 `node tools/cards.mjs list` 和 `git status --short` 确认卡片及当前变更。发现旧路径失效时，按中文展示名查找迁移后的 ID，禁止重建旧目录。

## 选择路径

- 修改已有卡片时，读取本卡 README 和 package.json。web 版本只改本卡 src/、测试及相关素材，使用本卡构建命令同步 index.html。dual 同时保留网页版与 douyin/ 工程，按影响范围更新和验收。
- 创建卡片时，使用小写英文短名和中文展示名。先读官方 douyin-interact-bridge-skill，确认玩法和资格，再运行 `node tools/cards.mjs new <id> "中文名"`。该命令只预留独立目录。官方 template 指向其下的 douyin/，不得指向仓库根、cards/ 或已有项目根。补齐真实测试、操作用例和玩法说明，空骨架不能交付。
- 存量网页适配时按官方技能检查准入、记录基准、取得所需的转换确认。按 [平台验收](../../../docs/douyin.md) 完成工程与证据，只有同时保留两个版本时才将 card.target 设为 dual。不要把 CLI 生成的临时 build 当成独立项目。
- 仅整理仓库时，保持每张卡独立可用，核对旧路径、资源引用和构建脚本。发现同卡并发写入时对照变更，保留其他会话成果。

## 核验交接

从仓库根执行 `node tools/cards.mjs check`。首次测试运行 `node tools/cards.mjs setup <id>`，再运行 `node tools/cards.mjs test <id>`。共享变更省略 ID，另跑 `node --test tools/*.test.mjs`。检查工作区，确认没有改动其他卡片或把缓存纳入提交。交付时分别写明本地测试、官方校验、模拟器和真机的证据与缺项。不得将 GitHub 推送授权用于抖音上传或投稿。
