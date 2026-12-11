# 验证摩擦点是否发生

`statfish evidencia` 确认被引用的代码确实在文件中。`statfish-comprobar` 更进一步：它在浏览器中打开产品，做用户会做的事，并观察摩擦点是否发生。它不使用 LLM，而是按照固定的脚本执行。

对每条规则，它运行两个流程，每个三次，每次都在新的会话中：

- **正常流程**，应该能够到达；
- **带条件的同一流程**，这个条件会破坏流程：带撇号的姓名、被拦截的脚本、500 错误。

| 正常流程 | 带条件时 | 结果 | 能得出什么结论 |
|---|---|---|---|
| 总能到达 | 从不到达 | `comprobada` | 摩擦点会发生 |
| 总能到达 | 总能到达 | `no_ocurre` | 假说不成立 |
| 从不到达 | — | `no_comprobable` | 无法得出结论：脚本不可用，或缺少某个模拟 |
| 任意混合 | 任意混合 | `inestable` | 有时会发生。不能算作事实 |

它确认的是机制存在，**而不是发生的频率**。每条规则的概率仍然来自锚点或先验。

## 脚本

`comprobacion/guion.json` 中每条规则有一个条目：

```json
{
 "formato": 1,
 "reglas": {
  "R1": {
   "ruta": "/contacto.html",
   "simular": [{ "metodo": "POST", "url": "/api/solicitud", "estado": 201, "cuerpo": { "ok": true } }],
   "pasos": [
    { "accion": "llenar", "selector": "#nombre", "valor": "Ana Soto" },
    { "accion": "click", "selector": "#enviar" }
   ],
   "exito": { "ver": "#recibida" },
   "condicion": { "tipo": "entrada", "valores": { "#nombre": "Ana O'Ryan" } }
  },
  "R10": { "no_comprobable": "这是按钮的对比度问题：由渲染来测量" }
 }
}
```

| 键 | 含义 |
|---|---|
| `ruta` | 流程开始的位置，从产品根目录算起 |
| `pasos` | 用户的操作：`click`、`llenar`、`elegir`（在列表中选择）、`tecla` 和 `esperar`。如果元素不可见或被禁用，这一步就会失败，就像真人遇到的情况一样 |
| `exito` | 用户到达时看到的内容（见下文） |
| `condicion` | 第二个流程中改变的内容 |
| `simular` | 提交请求和第三方服务的响应：`url`、`metodo`、`estado`、`cuerpo` 和 `tipo_contenido` |
| `ventana`、`tactil` | 尺寸（未指定时为 `"1366x768"`），以及是否为触屏 |
| `plazo_ms`、`plazo_paso_ms` | 等待结果的时间（4000）和每一步的等待时间（3000） |
| `no_comprobable` | 如果无法用流程验证这条规则，在此写明原因。它会取代其他所有内容 |

`exito` 和 `salida` 的写法相同：`ver`（一个可见的选择器）、`texto`（单独使用，或放在 `ver` 中）、`ruta`（结束时所在的页面）和 `abre`（尝试打开的地址，例如 `https://wa.me/*`）。同时写了多个时，要求全部满足。

在 `url` 中，`/api/*` 表示产品的路由，`https://otro.example/*` 表示完整地址。

## 条件

| `tipo` | 作用 | 键 |
|---|---|---|
| `entrada` | 改变用户输入的内容 | `valores`：`{ selector: texto }` |
| `sin_js` | 关闭 JavaScript | — |
| `bloqueado` | 像拦截器一样阻断某个资源的加载 | `url` |
| `respuesta` | 改变某个请求的响应 | `url`、`estado`、`cuerpo` |
| `lenta` | 延迟某个请求的响应 | `url`、`ms` |
| `api_ausente` | 移除浏览器的某个 API | `api`，例如 `localStorage` 或 `navigator.clipboard` |
| `ventana` | 使用另一个屏幕尺寸 | `ventana`、`tactil` |
| `camino` | 从另一条路到达同一个地方 | `ruta`、`pasos` |

**`salida`**。遇到 500 错误时，无论处理得好坏，提交都不可能顺利完成。区分一个产品是否妥善处理的，是它显示了什么。因此条件可以带有 `salida`：用户应该看到的提示或替代途径。如果它出现了，这个流程就算作已经到达。

```json
"condicion": { "tipo": "respuesta", "url": "/api/solicitud", "estado": 500,
               "salida": { "ver": "#aviso", "texto": "WhatsApp" } }
```

`estado` 为错误码时，`salida` 必填。而且它必须是只有在该条件下才出现的内容：如果在正常流程中已经可见，这条规则就会是 `no_comprobable`。

## 什么都不会离开你的机器

- 它只接受 `localhost`、`file://`，或它自己在 `127.0.0.1` 上提供的文件夹（`--sitio`）。任何其他地址都会在打开浏览器之前被拒绝。
- 它会拦截脚本没有模拟的**所有提交**（`POST`、`PUT` 等），发往 `localhost` 的也一样：本地服务器可能会发送邮件或写入真实的数据库。这条规则会是 `no_comprobable`，原因会说明缺少哪个模拟。
- 它会拦截发往其他网站的请求，Chromium 运行时也不解析其他域名。重定向同样出不去。
- 发往你本地服务器的 `GET` 请求可以通过。如果其中某个有副作用，请模拟它。

## 引擎如何使用这些结果

`comprobacion/resultados.json` 按规则保存状态、每个流程到达了多少次，以及失败时用户看到了什么。其中不含时刻或时长。利用它：

- **`validar` 会拒绝**仍然导致用户流失的 `no_ocurre` 规则。它还会提醒尚未验证的摩擦点、不稳定的摩擦点，以及验证之后被修改过的脚本。
- **报告**会在规则表中加入“是否发生？”一列。
- **每份 issue 草稿**都以根据脚本写成的“如何复现”和“完成标准”结尾。

这个文件夹是可选的。没有它，报告和草稿保持原样。
