# 屏幕渲染

渲染是可选的。它在覆盖大多数人的屏幕尺寸下打开你的产品，测量哪些按钮可见、哪些被遮挡、哪些位于首屏之下。没有渲染时，能否找到按钮只能作为一个带范围的假设。

在运行过程中，由 Claude Code 主导渲染。下面是相关命令，供你自己操作时使用。

## 安装 Playwright

Statfish 会在你分析的仓库中、在它自己的缓存中以及插件旁边查找 Playwright。如果找不到，它会停下来，并给出把它安装到缓存中的确切命令，不会改动你的项目。在 macOS 和 Linux 上是下面这条（在 Windows 上，缓存位于 `%LOCALAPPDATA%\statfish\render`）：

```bash
npm install --prefix ~/.cache/statfish/render playwright
npx --prefix ~/.cache/statfish/render playwright install chromium
```

如果你已经有 Chromium，只需安装 `playwright-core`，并用 `--navegador` 指定浏览器。

## 选择尺寸

```bash
statfish pantallas statfish/2026-12-03-agendar
```

```text
5 个尺寸覆盖了人群的 100.0%（要求：90.0%；断点：768）
    1366x768  escritorio，类别 ≥768：24.1% 的用户（最小的）
   1920x1080  escritorio，类别 ≥768：15.3% 的用户（质量）
     360x640  movil（触屏），类别 <768：8.2% 的用户（最小的）
     360x800  movil（触屏），类别 <768：51.5% 的用户（质量）
    768x1024  tablet（触屏），类别 ≥768：0.8% 的用户（最小的）
```

它会写出 `render/pantallas.json`（包含各个尺寸）和 `render/guion.json`（包含需要打开的内容）。

## 检查脚本

每个屏幕都有自己的路由、到达它的步骤以及重要的元素，每个元素都有自己的选择器：

```json
{
  "formato": 1,
  "pantallas": [
    {
      "id": "inicio",
      "ruta": "/index.html",
      "pasos": [],
      "elementos": {
        "cta_portada": "#cta-agendar-portada",
        "cta_premium": "#cta-premium"
      }
    }
  ]
}
```

步骤用于没有自己地址的屏幕，例如一个打开的菜单。步骤可以是 `click`、`llenar`、`elegir`、`esperar` 和 `tecla`。

## 打开并测量

让你的产品在与运行相同的 commit 上运行：

```bash
node plugins/statfish/bin/statfish-render statfish/2026-12-03-agendar --url http://127.0.0.1:8000/
statfish visual statfish/2026-12-03-agendar
```

第一个路径是插件的路径：在仓库的克隆中，或在 Claude Code 安装它的文件夹中。静态网站不需要服务器，因为 `--url` 也接受文件夹，例如 `file:///ruta/al/sitio/`。

测量之前，渲染会等待页面不再变化，最多等 10 秒。如果某个屏幕失败，它会继续处理其他屏幕，最后列出失败的屏幕，并以代码 1 退出。

`statfish visual` 汇总每个元素的测量结果：

```text
inicio
  360x800（movil）：可见的交互元素 7 个；页面高 1529 px
    cta_cabecera             找到   0.0%  （第一眼 0.0%）  · 不可见
    cta_portada              找到  74.2%  （第一眼 30.2%）
    cta_premium              找到  34.1%  （第一眼 7.2%）
```

- **找到**是寻找该元素的人碰到它的概率。
- **第一眼**是它在到达时获得的注意力份额，在所有与它竞争的元素之中。

## 查看图片

使用某个数字之前，先打开 `salida/visual/<pantalla>/<ancho>x<alto>.png`。图片显示截图，上面叠加注意力分布，并为每个元素画出一个方框。检查每个方框是否在正确的位置。如果对不上，修正脚本中的选择器后重做。

## 测量视觉修复

想知道样式改动是否有帮助，就在脚本中加入同一路由，换一个 `id`，并在 `estilo` 中写入修复用的 CSS。渲染会在测量前应用它，不改动你的代码：

```json
{
  "id": "inicio_r4",
  "ruta": "/index.html",
  "pasos": [],
  "estilo": ".boton.secundario { background: #1d2433; color: #fff; }",
  "elementos": { "cta_premium": "#cta-premium" }
}
```
