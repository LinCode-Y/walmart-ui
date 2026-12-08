# Walmart 工作台

商品与店铺采集工作台界面，包含采集中心、商品库、任务记录、商品详情和规则设置。

## Windows 下载

[下载 Windows 64 位安装包](https://github.com/LinCode-Y/walmart-ui/releases/latest/download/Walmart-Setup-2.1.0-x64.exe)

安装后从桌面快捷方式启动。运行环境和图片相似度模型已包含在安装包中，无需另外安装 Python、Node.js 或配置 PATH。商品采集与图片搜索需要联网。

## 界面预览

### 采集中心

商品图片、店铺发现、筛选结果和货源进度集中展示，支持切换商品信息与货源信息。

![采集中心](screenshot-collection-center.jpg)

### 商品库

集中查看商品、货源、采购成本、利润和审核状态，支持搜索与筛选。

![商品库](screenshot-product-library.jpg)

## 本地运行界面

需要 Node.js 20 或更新版本：

```bash
git clone https://github.com/LinCode-Y/walmart-ui.git
cd walmart-ui
npm start
```

打开 [http://127.0.0.1:8788](http://127.0.0.1:8788)。界面预览使用演示数据，操作不会发起真实采集。

## 技术

HTML、CSS 与原生 JavaScript，无需构建步骤。

## 许可证

本仓库界面源码采用 [MIT License](LICENSE)。
