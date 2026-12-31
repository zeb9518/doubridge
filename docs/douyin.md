# 抖音小站移动端验收

执行时核对[官网](https://creator.douyin.com/doubridge/)、[官方创作指引](https://creator.douyin.com/doubridge/portal/guide)及本机最新的 `douyin-interact-bridge-skill`。遵循对应版本的容器、资源、引擎及自检要求。本文的目录约定只适用于此仓库。

## 先确定工程阶段

1. 首先执行 `douyin-interact-bridge-cli auth status --require-access --json`，退出码为 0 且 access_granted 为 true 才继续平台操作。未登录按官方技能完成授权。不要在仓库保存授权链接、二维码、账号或原始日志。
2. 新卡确认玩法、推荐流和详情交互、方向、进度和资源。用仓库 new 命令创建外层目录。示例为新建 Canvas 2D 项目，目标目录须为空。

   ```sh
   node tools/cards.mjs new moon-rabbit "月亮兔"
   douyin-interact-bridge-cli template cards/moon-rabbit/douyin --engine canvas --name 月亮兔 --json
   ```

3. 现有网页先按官方技能 references/conversion-intake.md 验证原版触屏流程和基准截图，在本卡隔离副本上做首次 check，记录错误、资源分包清单和改动范围。按官方要求确认转换后再适配，保留原有玩法和素材。禁止把网页目录直接压缩投稿。转换后保留网页时设 card.target 为 dual。
4. 网页原版测试只证明对应浏览器或逻辑路径。现有五张卡尚需以下适配核验。

| 卡片 | 转换时重点核验 |
| --- | --- |
| angry-frog | 推荐流独立点按、详情拖动与长按、表情册进度 |
| animal-coloring | DOM 控件适配、详情连续涂画、分享和导出能力边界 |
| canned-cat | DOM 与插画资源、开罐手势、图鉴存档 |
| dog-tower | 画布安全区、落点、音效、切后台暂停与最高分 |
| rubber-dog | 推荐流单击反馈、详情多指操作、贴纸和装扮 |

## 实现检查

- Feed 和详情场景分文件，共享规则单独维护。Feed 只使用独立点按，热区至少 88×88，复杂手势放详情。按实际方向选择入口，竖屏自绘入口调用 dy.enterDetail()，横屏使用常驻平台主按钮。两处都不得要求玩家自由输入文本。
- 统一使用全局 dy，按实际视口、安全区和遮挡区布局。绘制和触控用同一坐标系。首次同步获取 dy.deferFeedReady() 回调，首屏画好并可点按后调用。核对生命周期、详情独立冷启动、切页进度、资源释放及必要的云存档。
- 按当前 CLI 报告核对首包、分包、大文件与首个可玩帧，审计贴图、字体、音频和离线资源。存在增强包时加测弱网。具体上限及例外以最新官方工具和技能为准。

## 验收同一份互动内容包

以下步骤逐条核对，前一步失败就修复后重测。只对实际完成适配的工程执行。先读官方技能 references/preview-selftest.md 编写本卡 tests/actions.json，覆盖开始、关键操作、结果、重开及场景往返，按玩法调整。自绘入口需实际点中并断言进入详情。平台主按钮由 CLI 处理。纯 Feed 按官方规则显式声明 feed_only，缺少的详情路径不计通过。

```sh
card=cards/moon-rabbit
douyin-interact-bridge-cli check "$card/douyin" --json
douyin-interact-bridge-cli pack "$card/douyin" --json
```

从成功的 pack 输出取得 zip 的实际路径并赋给 ZIP，记录 sha256。下列命令适用于有详情页的项目。

```sh
evidence="$card/.artifacts/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$evidence"
douyin-interact-bridge-cli preview "${ZIP:?请设置本次打包路径}" --json --no-open --port 0 --selftest-browser auto --scene feed --dpr both --actions "$card/tests/actions.json" --evidence "$evidence/feed"
douyin-interact-bridge-cli preview "${ZIP:?请设置本次打包路径}" --json --no-open --port 0 --selftest-browser auto --scene detail --dpr both --evidence "$evidence/detail"
```

核对退出码、JSON 的 ok、errors、warnings、selftest.error、报告和日志。要求真实 touch、DPR 1 和 2、同实例往返和独立详情冷启动均按范围覆盖。查看截图对比原版，检查白屏、黑屏、文字、裁切和热区。不得以鼠标、手写浏览器测试或单一截图替代官方自检。源码有改动须重新打包，再测同一份 ZIP。

交接时记录卡名、修订版本、CLI 版本、包指纹、通过项、失败项、未覆盖项和证据位置。单列真机结果。GitHub Actions 仅跑仓库检查及本地测试，不包含平台登录、上传、真机验收或投稿。取得用户对应授权后才进行平台上传或发布。
