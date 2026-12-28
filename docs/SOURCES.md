# 来源、制作方式与授权范围

## 本项目新增内容

本题的虚构情节、船名与账簿、约束参数、谜题判定、界面、图标、港口几何构造、海水着色器、操作测试、文档和游戏截图均为本题专门制作。采用 AI 辅助开发和自动化试玩。没有导入现有游戏关卡、商标图、照片、外部模型、第三方字体文件或音频。插图来自本工程运行画面。文字使用浏览器所在系统提供的字体。没有真实港口数据、账号信息、生产数据或服务凭据。

随本项目获授权交付，提供方在其有权许可的范围内，向委托客户及其受托处理方授予非独占、全球、长期、免额外许可费的使用许可。客户可为 AI 模型训练、微调、评测、数据集构建、质量审查、研究和商业开发复制、存储、运行、标注、改写、翻译、加工、组合和使用上述新增内容及其衍生成果。此授权不限制第三方开源组件原有许可，也不主张对通用机制、事实或公有领域要素的排他权利。

## 第三方组件

|对象|来源及处理|条件|
|---|---|---|
|vendor/three-169.js|[Three.js 0.169.0](https://registry.npmjs.org/three/0.169.0) 的 [npm 发行包](https://registry.npmjs.org/three/-/three-0.169.0.tgz)，取 build/three.module.min.js。保留版权头，改写末尾导出表并包裹为经典脚本，全局名称为 THREE，以支持本地文件启动。|Three.js authors，MIT。原文见 [THREE-LICENSE.txt](../vendor/THREE-LICENSE.txt)。复制和分发时保留原始版权和许可声明。|
|测试与构建工具|[Node.js](https://nodejs.org/)、[Playwright](https://github.com/microsoft/playwright)、Chrome、Python 仅用于执行或验证。|不分发上述工具的可执行文件或依赖目录。自行安装时适用其各自条款。|

## 校验和复建

npm 发布元数据的 dist.integrity 保存在 vendor/npm-integrity.txt。以下为可选复建步骤。Python 脚本校验下载包，仅读取两个指定文件，不执行包内安装脚本。

```sh
curl -fsSL https://registry.npmjs.org/three/-/three-0.169.0.tgz -o three-0.169.0.tgz
python3 tests/vendor.py three-0.169.0.tgz
```

版本库只需保留转换后的库、校验值、许可证及复建脚本，无需上传下载包。
