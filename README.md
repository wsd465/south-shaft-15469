# 南站 · 矿井岔路

Cocos2d-JS 3.12 桌面回合地牢开发题。守卫堵住两条出口，黄铜钥匙藏在中段。每次清敌选一件遗物。带着现有生命值继续下井，或提前撤出保住得分。

[原始委托](brief/README.md) · [起始工程](starter/) · [完整实现](reference/) · [场景验收](tests/) · [试玩脚本](agent/play.md) · [评分表](rubric.csv) · [通关录像](evidence/run.mp4) · [开发与失败记录](evidence/notes.md) · [授权](SOURCES.md)

![教学首屏](evidence/lesson.png)

## 启动

完整解压后，进入包含 engine 和 reference 的目录。需要桌面 Chrome 和 Python 3 标准库。引擎文件已随工程提供，无需 Cocos Creator、联网或编译。

```sh
python -m http.server 8173 --bind 127.0.0.1
```

在浏览器地址栏输入 `http://127.0.0.1:8173/reference/`。先按 1 进房，按 A 挥镐，观察右侧敌人的生命与意图。也可使用鼠标。页面下方可展开矿工手册。首局为教学，点击“正式重开”从第一段开始。按 P 暂停。默认关闭合成音效。刷新清空会话成绩。

- /starter/ 提供可编辑场景与相邻移动示范。分发给解题者时仅提供 brief、starter、engine、licenses 及授权说明，保持目录关系。
- /tests/ 选择 reference 并运行全部，可导出 JSON。用负控开关把第二次掉落目标改为 2，再选 starter 单独运行一次。评测专用种子在 tests/suite.js 中。
- HTTP 目录必须正确，双击 HTML 会导致引擎无法读取 project.json。若端口占用，手试玩可换端口。命令行复验前先 Ctrl+C 停止原服务，保持 8173 空闲。窗口建议 1280 × 880，DPR 1。
- 逻辑由活动 cc.Scene 在帧回调中按 1/30 秒步长消费队列。地图、角色分别由 cc.DrawNode 绘制，按钮和键盘走同一动作入口。回合计数仅随有效动作变化。

## 命令行复验与原始输出

本地试玩和浏览器检查页无需安装 Node。以下自动复验需 Python、Chrome、Node.js 与 Playwright。若尚未安装测试模块，在独立副本的仓库根目录执行 `npm install --no-save --no-package-lock playwright@1.62.1`。脚本使用本机 Chrome，自动启动临时服务，阻止向外网发送页面请求。执行时会更新副本内的实测文件。下列记录在 Windows 10 x64 的仓库根目录运行取得。

```sh
node tests/verify.cjs
```

```text
win32 10.0.19045 x64 node v24.24.0 playwright 1.62.1 Chrome 159.0.8154.113 Python 3.12.16
reference 23 checks, failed 0 first none
negative 23 checks, failed 1 first R2.draw2
starter 20 checks, failed 15 first R1.lock
BFS 3072 maps: key before gate, lift after gate, connected
Cocos2d-JS v3.12
keyboard 36 actions | won | score 420 | hp 9
0 external requests | 0 browser errors | PASS
```

正式成品应全绿。负控和起始工程的失败是判分器自检。自动重跑不覆盖录像、初版截图和说明文档。
