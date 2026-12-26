# Multi-Agent Swarm Demo（多智能体协同工作台 · 模拟演示）

> **声明 / Disclaimer**：本项目所有画面与动画均为纯前端 Canvas/HTML 程序化渲染的**视觉模拟演示（非真实 Computer Use 执行）**，用于讽刺/演示「满屏鼠标狂飙、任务瞬间完成」的多智能体视觉效果，画面顶栏、底栏与收尾卡片均全程明确标注 `模拟演示`。

一套从零迭代三版的纯代码 1080p 动效生成管线（HTML5 Canvas + Headless Chrome CDP 逐帧无损捕获 + Python/SciPy 程序化立体声音效合成 + FFmpeg BT.709 封装），完整记录了从「单表随机乱飞」到「32 智能体三幕多应用分工协同」的演进过程。

## 最终版预览（`v3_swarm` · 32 智能体高密度并发版）

![v3 六格审片联系表](v3_swarm/contact_sheet_v3.jpg)

- **成片下载**：[`v3_swarm/Swarm_MultiApp_V3_1080p.mp4`](v3_swarm/Swarm_MultiApp_V3_1080p.mp4)（18.0s / 540 帧 / 1920×1080 / 30fps / H.264 High BT.709 / AAC 48kHz `-13.93 LUFS / -2.20 dBTP` / 零黑帧）
- **核心亮点**：
  - **主控领队 + 并发工蜂双层体系**：工作帧平均同屏活跃 **20.3 个**、峰值 **25 个**鼠标，右上角实时跳动 `活跃光标 XX / 32`。
  - **多而不乱、每个鼠标都干实事**：采用贪心防重叠胶囊避让算法（`placeBadge()`）与极短荧光点尾迹，540 帧累计两两标签重叠仅 100 对（平均每帧 < 0.2 对）；每个工蜂光标直接驱动各自负责的脏格修复、毛利回填、热力数据条、代码 diff、终端日志、图表柱子、PPT 缩略图与邮件附件打勾。
  - **三幕多应用协同 + 协同总览**：
    1. **Act 1（0–6s）Excel 365 脏数据手术**：14 处报错/缺失格并发清洗、`=IFERROR(SUMIFS(...))` 公式拖拽、热力图与数据条渲染、佛山千灯湖店异常批注、右侧透视表审计与 `经营汇总` 切换。
    2. **Act 2（6–11.8s）VS Code + BI 驾驶舱分屏联动**：左侧 Python 审计脚本编写与终端日志逐行核验，右侧 4 类图表（区域分组柱图、增量瀑布归因、5×4 区域达成矩阵、带 90% 置信区间预测折线）同步拉升。
    3. **Act 3（11.8–16s）高管复盘 PPT + 邮件草稿交付**：左侧 6 页缩略图并行编排、主画布图表拖拽触发红色智能参考线吸附对齐，右侧邮件草稿摘要输入与三份附件逐项校验。
    4. **Finale（16–18s）三窗总览与蜂群列阵**：三张已完成窗口卡片展开，18 个工蜂集体终检并整齐停泊在卡片上方。

### 分幕 1080p 原图

| 第一幕：Excel 脏数据并发清洗 | 第二幕：VS Code + BI 驾驶舱 |
| :---: | :---: |
| ![Act 1](v3_swarm/still_act1.jpg) | ![Act 2](v3_swarm/still_act2.jpg) |

| 第三幕：PPT 吸附排版 + 邮件附件核验 | 终幕：三窗总览与 32 智能体收束 |
| :---: | :---: |
| ![Act 3](v3_swarm/still_act3.jpg) | ![Finale](v3_swarm/still_finale.jpg) |

## 三代版本演进

| 版本目录 | 规格与成片 | 特点与迭代说明 |
| --- | --- | --- |
| **`v3_swarm/`（终版）** | 18.0s · 540 帧 · [`Swarm_MultiApp_V3_1080p.mp4`](v3_swarm/Swarm_MultiApp_V3_1080p.mp4) | 32 智能体高密度并发蜂群（同屏 20–25 光标）、自动防重叠标签布局、立体声微点阵点击音景与三幕全联动 |
| **`v2_astra/`** | 18.0s · 540 帧 · [`Swarm_MultiApp_V2_1080p.mp4`](v2_astra/Swarm_MultiApp_V2_1080p.mp4) | 三幕多应用高精度桌面底板（Excel → VS Code + BI → PPT + 邮件），16 角色接力分工清晰，单帧光标偏少（2–3 个） |
| **根目录（v1 初版）** | 12.0s · 360 帧 · [`Swarm_Excel_Parody_1080p.mp4`](Swarm_Excel_Parody_1080p.mp4) | 单张 Excel 表 + 24 个长尾迹乱飞光标原型（[审片联系表](contact_sheet.jpg)） |

## 本地预览与复现渲染

### 1. 浏览器实时播放

在任意版本目录（推荐 `v3_swarm/`）启动静态服务器后直接打开浏览器即可实时观看 30fps 动画（无需后端）：

```bash
cd v3_swarm
python -m http.server 8000
# 浏览器访问 http://127.0.0.1:8000/
```

### 2. 重新渲染 1080p MP4（含立体声合成与自动质检）

环境要求：Python 3.10+、本机已安装 Google Chrome（Windows 默认路径 `C:\Program Files\Google\Chrome\Application\chrome.exe`，其他系统可调整 `render.py` 中的 `CHROME` 变量），并安装以下 Python 依赖：

```bash
pip install numpy scipy pillow websockets imageio-ffmpeg
cd v3_swarm
python -B render.py
```

脚本会自动运行 `score.py` 合成 48 kHz 立体声音效、通过 Chrome DevTools Protocol 逐帧截取 540 帧 PNG 管道直推 FFmpeg 编码，并在收尾自动执行黑帧检测、BT.709 色彩空间与 EBU R128 响度断言校验。
