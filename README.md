# 雾港档案室 · 第七个人

**六章长篇**　打开 [第七个人](reference/long.html)，从港口灯光案查到长宁号失踪名册。支持本机存档。参阅[无剧透操作说明](docs/LONG.md)。

**原题单案**　打开 [夜航疑云](reference/index.html)。下列题面与验收范围对应单案。

Three.js 单人推理解谜开发题，专家级。四艘船的靠泊记录都是真的，但只有三份证词能与灯塔、潮汐和封航电报同时相容。玩家在三维港口收集证据，逐分钟回放灯光，并为自己的结论构造可核对的证明。

![港口沙盘](docs/images/预览.png)

## 运行

下载并解压整个项目。用支持 WebGL 2 的桌面 Chrome 打开 [参考成品](reference/index.html) 或 [起始场景](starter/index.html)。保留 shared 和 vendor 的相对位置。游戏无需安装依赖或联网。也可在项目根目录使用以下命令，再打开 http://127.0.0.1:8127/reference/ 或 http://127.0.0.1:8127/starter/ 。

```sh
python3 -m http.server 8127 --bind 127.0.0.1
```

按住海面左右拖动，或用旋转按钮观察港口。点 01–05 收集物证，用时间轴、两侧箭头或键盘左右键回放光束。在推理板选择可疑船只，为每一个能对上靠泊记录的过闸时间添加排除证据，再恢复其他三人的路线。推理板所填时间一律使用港口标准时。再次点已添加的证据即可删除。进度仅保留在当前页面内，刷新会重开。无 WebGL 2 时成品提供文字备用模式，三维验收仍需 WebGL 2。

## 评测材料分发

- 给开发者或待测模型的输入为 [原始需求](docs/BRIEF.md)、starter、shared、vendor、[来源说明](docs/SOURCES.md) 和 tests/vendor.py。保留路径即可启动，勿把答案和评分用例作为题面。
- 参考实现位于 reference。rules.js 负责枚举和判定，play.js 管理调查状态，shared/harbor.js 提供三维沙盘与场景事件。
- 给评测方的材料包括 [评分表与剧透解答](docs/ACCEPTANCE.md)、[设计迭代与试用反馈](docs/ITERATION.md)、[运行原始输出](docs/test-output.txt) 和 tests 目录。界面记录含 [窄屏](docs/images/手机.png)、[物证](docs/images/物证.png)、[结案](docs/images/结案.png)。
- [来源与授权](docs/SOURCES.md) 列明各部分来源和使用范围。Three.js r169 随包提供，[保留 MIT 许可](vendor/THREE-LICENSE.txt)。

## 可复现验收

实测环境为 macOS arm64，Darwin 25.5.0，Chrome 159.0.8154.113，Three.js 0.169.0，Node.js 24.24.0 和 Playwright 1.62.1。没有在线游戏服务。Node 纯逻辑测试只用内置模块。

```sh
node tests/logic.cjs
```

浏览器测试需要另装 Playwright，对应版本已写入 package.json。可指定本机 Chrome 可执行文件，也可使用 Playwright 自带的 Chromium 版本。以下命令在项目根目录运行，安装依赖时可能需要网络。

```sh
npm install --ignore-scripts --no-audit --no-fund
npx playwright install chromium
node tests/browser.cjs
```

实测使用已安装的 Playwright 模块和 Chrome。复跑时，若已在项目中安装 Playwright，省略 NODE_PATH 即可。以下记录以环境变量表示本机依赖根路径，SHOTS 仅用于输出四张截图。test-output.txt 为脚本的标准输出，没有替换结果或添加预期文本。

```sh
CHROME_BIN="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" SHOTS="docs/images" NODE_PATH="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules" sh tests/run.sh > docs/test-output.txt && cat docs/test-output.txt
```

测试在独立的离线浏览器上下文中使用软件 WebGL 和减少动态效果设置。浏览器版本、屏幕缩放和字体可引起像素差异。核验行为和状态，无需逐像素一致。若系统禁用 WebGL 2，图形测试会主动失败。SHA256SUMS 记录交付文件的校验值，可在根目录运行 `shasum -a 256 -c SHA256SUMS`。
