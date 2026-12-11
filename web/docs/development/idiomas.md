# Idiomas

El sitio y la documentación están en siete idiomas. El español es el original. Los demás se traducen de él y las pruebas avisan cuando se separan. La decisión está en el [ADR 0004](../architecture/decisions/0004-siete-idiomas-desde-el-espanol.md).

## Dónde vive cada cosa

| Qué | Dónde |
| --- | --- |
| La lista de idiomas, su `lang` y su prefijo | `src/lib/idiomas.js` |
| Los textos de la portada, la cabecera, el pie, la 404 y los metadatos | `src/idiomas/<código>.js` |
| La documentación | `src/documentacion/<código>/*.md`, también la de las referencias del plugin |
| La huella del original con que se tradujo cada documento | `src/documentacion/huellas.json` |
| Las cifras, rutas, órdenes y citas de la portada | `src/paginas/Inicio.jsx`, una sola vez |
| La imagen para compartir | `public/og-<código>.png` |

## Cambiar un texto

1. Se cambia en español.
2. Se cambia en los otros seis, con los términos del glosario de abajo.
3. Si es un documento, se anota la huella del original con que se tradujo, documento por documento (`node scripts/huellas.mjs en/comandos.md de/comandos.md`) o un idioma entero (`node scripts/huellas.mjs en`).
4. `pnpm test`.

## Qué comprueban las pruebas

- Cada idioma tiene las mismas claves que el español, y cada lista, los mismos elementos.
- Las cifras, las órdenes, las rutas y lo que va entre llaves son los mismos.
- Cada documento tiene los mismos títulos, tablas, listas, enlaces y código que el original, en el mismo orden.
- No quedan frases en español.
- El original no cambió desde que se tradujo.

Las de los textos están en `tests/idiomas/textos.test.js` y las de los documentos, en `tests/documentacion/traducciones.test.js`. Un mensaje del motor citado entre comillas invertidas se escribe como lo dice el motor en cada idioma, y un número citado así, con el formato de cada idioma.

No comprueban si una frase suena bien. Eso lo mira una persona que hable el idioma.

## Glosario

Un término se traduce siempre igual, en el sitio, la documentación y el informe del plugin. Los nombres que escribe o lee el motor (`modelo.toml`, `perdida`, `--corrida`) no se traducen: son los que la persona va a ver y a escribir.

| Español | Inglés | Portugués | Francés | Alemán | Chino | Japonés |
| --- | --- | --- | --- | --- | --- | --- |
| corrida | run | execução | exécution | Lauf | 运行 | 実行 |
| fricción | friction | atrito | friction | Reibungspunkt | 摩擦点 | フリクション |
| prior | prior | prior | a priori | Prior | 先验 | 事前分布 |
| ancla | anchor | âncora | ancre | Anker | 锚点 | アンカー |
| cota | bound | limite | borne | Schranke | 界限 | 上下限 |
| supuesto | assumption | premissa | supposition | Annahme | 假设 | 仮定 |
| hipótesis | hypothesis | hipótese | hypothèse | Hypothese | 假说 | 仮説 |
| lote | batch | lote | lot | Batch | 批次 | バッチ |
| explorador | explorer | explorador | explorateur | Explorer | 探索代理 | エクスプローラー |
| revisor, juez | reviewer | revisor | relecteur | Prüfer | 审阅代理 | レビュアー |
| hallazgo | finding | achado | constat | Befund | 发现 | 発見事項 |
| descubrimientos | discoveries | descobertas | découvertes | Entdeckungen | 探索结果 | 調査結果 |
| cita, evidencia | citation, evidence | citação, evidência | citation, preuve | Fundstelle, Beleg | 引用、证据 | 引用、根拠 |
| motor | engine | motor | moteur | Engine | 引擎 | エンジン |
| semilla | seed | semente | graine | Seed | 种子 | シード |
| sortear | draw | sortear | tirer au sort | ziehen | 抽样 | サンプリング |
| perfil, rasgo | profile, trait | perfil, traço | profil, trait | Profil, Merkmal | 画像、特征 | プロファイル、特性 |
| desenlace | outcome | desfecho | dénouement | Ausgang | 结局 | 帰結 |
| llegada | arrival | chegada | arrivée | Besuch | 到访 | 来訪 |
| ruta prevista | intended path | caminho previsto | parcours prévu | vorgesehener Weg | 预期路径 | 想定ルート |
| boca a boca, contagio | word of mouth, contagion | boca a boca, contágio | bouche-à-oreille, contagion | Mundpropaganda, Ansteckung | 口碑、传染 | 口コミ、伝播 |
| arreglo | fix | correção | correctif | Korrektur | 修复 | 修正 |
| enjambre | swarm | enxame | essaim | Schwarm | 智能体群 | スウォーム |
| guion (del render y de la comprobación) | script | roteiro | scénario | Skript | 脚本 | スクリプト |
| comprobación | check | verificação | vérification | Prüfung | 验证 | 検証 |
| informe | report | relatório | rapport | Bericht | 报告 | レポート |
| NSE | SES | NSE | NSE | SES | SES | SES |
