# 抖音兴趣卡片仓库

所有会话在写文件前读取本文件和 [.agents/skills/doubridge-card/SKILL.md](.agents/skills/doubridge-card/SKILL.md)。进入子目录工作时也遵守这些规则。

## 开工前

1. 用 `git rev-parse --show-toplevel` 确认仓库，查看 `git status --short` 和 `git worktree list`。从仓库根运行 `node tools/cards.mjs list`，按目录短名和中文名找到项目，读取该卡 README 和 package.json。旧路径已迁移，禁止在仓库根重建同名目录。
2. 每张卡只有一个 `cards/<id>/`。ID 用小写英文短名，单词用一个连字符分隔，可带数字，以字母开头，如 `dog-tower`。禁止日期、序号前缀、版本、中文或会话名。中文展示名放在 package.json 的 card.title 和 README 标题。改标题保留 ID。重名先核对已有项目，不能靠加 -copy、-v2 或 -final 绕过。
3. 并行开发分开工作区。有提交历史时，在仓库外为每个写入会话使用独立 Git worktree 和分支，如 `git worktree add -b card/<id>/<task> ../doubridge-<id>-<task> HEAD`。先确认目标修改已在基线中，未提交内容不会随 HEAD 复制。已有独立工作区直接使用。同卡有其他会话的未提交改动时先保留、协调，不能覆盖或撤回。合并前重新检查冲突与测试。

## 文件归属

- 根目录只放 README.md、AGENTS.md、.gitignore、cards/、docs/、tools/、.agents/ 和 .github/。根目录不运行 npm install，不放网页、玩法代码、素材、临时脚本、截图、压缩包或其他卡的副本。
- 单卡任务只写它自己的目录。按 [README](README.md) 的目录表归档。禁止嵌套仓库、跨卡引用、软链接和依赖仓库外的绝对路径。修改源码后重建网页，不能只改生成的 index.html。
- 新建使用 `node tools/cards.mjs new <id> "中文名"`。先按抖音小站官方技能确认玩法与授权。新卡默认由官方 CLI 在卡内 douyin/ 生成工程。保留现有网页源码，未经确认不转换。新卡清单动态发现，无需多个会话同时维护一个总表。
- 运行报告和临时证据放本卡 .artifacts/，交付预览放 previews/。不提交登录信息、授权链接、平台本地状态、依赖目录和测试缓存。共享工具及规则变更独立提交。

## 收尾

运行 `node tools/cards.mjs check`、`node tools/cards.mjs test <id>`。共享变更执行全量测试。抖音小站工程还要按 [平台验收](docs/douyin.md) 运行官方检查与模拟器，自检缺项写清楚。交接写明路径、变更、测试和未覆盖项。检查 `git status --short` 和 `git diff --cached --stat`，仅暂存本次明确涉及的路径，禁止全仓盲加、强推或清理别人的文件。GitHub 推送、平台上传和投稿分别按用户授权执行。
