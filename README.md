# 孤星破暗单机修改器

单机网页游戏《孤星破暗》的 Tampermonkey 对局辅助脚本，版本：**1.0.0**。脚本提供对局中的无敌、回满生命、触发升级、新星充能、增加星尘，以及按类型和 ID 直接授予或升级内容。

游戏网址：[https://antgames.ai/zh/play/star-against-the-dark](https://antgames.ai/zh/play/star-against-the-dark)

## 安装

从 [v1.0.0 发布页](https://github.com/buzhidao10068/star-against-the-dark-tools/releases/tag/v1.0.0) 下载 `star-against-the-dark-modifier.user.js`，用 Tampermonkey 安装。

脚本仅匹配 `https://antgames.ai/games/star-against-the-dark/dist/*`。首次加载时会为游戏地址加入 `dev=1` 和 `admock=1` 参数并重载，以启用页面内游戏接口。进入一局后，右上角会显示可拖动、可收起的修改器面板。

## 对局面板

- **无敌**：切换玩家无敌状态。
- **回满生命**：恢复满生命并复活玩家。
- **触发升级选择**：打开游戏内升级选项。
- **新星充满**：立即充满新星能量。
- **增加星尘**：按输入数量增加并保存星尘。
- **直接授予 / 升级**：按类别、游戏 ID 和数量授予行星、恒星武器、被动或遗物。

游戏更新可能改变内部接口；如面板提示操作失败，请检查游戏版本和 ID。可用 ID 参考本仓库的 [`游戏ID清单.md`](游戏ID清单.md)。示例存档 JSON 保留为独立的存档样例文件。