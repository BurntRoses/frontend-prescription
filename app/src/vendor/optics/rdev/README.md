# 液态玻璃折射层

采用 rdev/liquid-glass-react 固定提交中的 ShaderDisplacementGenerator。上游原文、MIT 与派生许可随本目录保留。运行文件保留生成器，并修正通道归一化。

GlassSurface 根据圆角矩形凸缘生成位移图，把同一背景的准确取样区域经过 feDisplacementMap 输出。前景按钮、开关、导航和文字保持真实 DOM；背景为程序化 SVG，含文字、细线与曲线用于观察边缘折射。

三类本地交互组合为控制面板、浮动导航和选择控件，来源性质记作开源光学算法的应用组合。参数、改动、文件摘要见 provenance.json。
