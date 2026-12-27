# 起始场景

保留与 starter 同级的 engine、licenses 目录。在上一级执行 `python -m http.server 8173 --bind 127.0.0.1`，从 /starter/ 进入。点击 1 号房或按数字 1，查看矿工移动与行动数变化。点击“正式重开”回到起点。

scene.js 提供可编辑的矿洞几何图、角色、面板、声音、输入适配和帧回调。rules.js 只有示范地图、相邻移动和重置。按 brief 完成其余行为，把完成版放在同级 reference 目录即可对接验收页。不要把场景绘制依赖指向评测目录。
