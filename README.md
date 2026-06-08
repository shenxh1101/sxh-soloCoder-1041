# 门店经营数据可视化桌面应用

面向门店经理的本地经营数据可视化桌面应用，基于 Electron + React + TypeScript + ECharts 构建。

## 功能模块

### 1. 数据导入
- 支持导入销售数据、客流数据、库存数据
- 支持 .xlsx, .xls, .csv 格式
- 内置示例数据一键加载

### 2. 筛选器
- 日期范围筛选
- 门店多选择
- 品类多选择
- 员工多选择

### 3. 指标卡片
- 销售额及环比变化
- 客单价
- 转化率
- 库存周转率
- 迷你趋势图

### 4. 图表画布
- **柱状图**: 展示各类别对比数据
- **折线图**: 展示时间趋势数据
- **饼图**: 展示占比分布数据
- **排行表**: 展示排名数据
- **热力图**: 展示时段区域分布

### 5. 演示模式
- 全屏播放
- 自动轮播（可调节间隔）
- 导出图片
- 快捷键支持

### 6. 其他功能
- 组件拖拽摆放
- 图表大小调整
- 自定义颜色方案
- 模板保存/加载
- 页面复制

## 技术栈

- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite
- **桌面框架**: Electron
- **图表库**: ECharts
- **状态管理**: Zustand
- **样式**: Tailwind CSS
- **布局**: react-grid-layout
- **文件处理**: xlsx
- **截图**: html2canvas

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run electron:dev
```

### 构建生产版本

```bash
npm run electron:build
```

### 仅构建前端

```bash
npm run build
```

## 项目结构

```
├── electron/              # Electron 主进程代码
│   ├── main.ts           # 主进程入口
│   ├── preload.ts        # 预加载脚本
│   └── tsconfig.json     # Electron TypeScript 配置
├── src/                   # 前端源代码
│   ├── components/       # React 组件
│   │   ├── charts/      # 图表相关组件
│   │   ├── DataImport.tsx
│   │   ├── FilterBar.tsx
│   │   ├── MetricCards.tsx
│   │   ├── ChartCanvas.tsx
│   │   ├── PresentationMode.tsx
│   │   └── Header.tsx
│   ├── store/           # 状态管理
│   │   └── useStore.ts
│   ├── types/           # TypeScript 类型定义
│   │   └── index.ts
│   ├── utils/           # 工具函数
│   │   ├── dataProcessor.ts
│   │   └── mockData.ts
│   ├── App.tsx          # 主应用组件
│   ├── main.tsx         # 入口文件
│   └── index.css        # 全局样式
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── postcss.config.js
```

## 快捷键

### 演示模式
- `←` / `PageUp`: 上一页
- `→` / `PageDown`: 下一页
- `空格`: 播放/暂停
- `F`: 全屏/退出全屏
- `ESC`: 退出演示模式

## 数据格式要求

### 销售数据
- 日期、门店、品类、员工、金额、数量、客人数

### 客流数据
- 日期、门店、时段、客流量、区域

### 库存数据
- 日期、门店、品类、商品、库存数量、销售数量、周转率

## 许可证

MIT
