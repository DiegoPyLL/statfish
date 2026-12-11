# Prüfen, ob der Reibungspunkt auftritt

`statfish evidencia` bestätigt, dass der zitierte Code in der Datei steht. `statfish-comprobar` geht einen Schritt weiter: Es öffnet das Produkt in einem Browser, tut, was ein Nutzer tun würde, und sieht nach, ob der Reibungspunkt auftritt. Es nutzt kein LLM: Es folgt einem festen Skript.

Für jede Regel spielt es zwei Abläufe durch, je dreimal, immer in einer neuen Sitzung:

- **den normalen Ablauf**, der ankommen sollte;
- **denselben Ablauf mit der Bedingung**, die ihn brechen würde: ein Name mit Apostroph, ein blockiertes Skript, ein Fehler 500.

| Normaler Ablauf | Mit der Bedingung | Ergebnis | Was sich sagen lässt |
|---|---|---|---|
| Kommt immer an | Kommt nie an | `comprobada` | Der Reibungspunkt tritt auf |
| Kommt immer an | Kommt immer an | `no_ocurre` | Die Hypothese war falsch |
| Kommt nie an | — | `no_comprobable` | Nichts: Das Skript taugt nicht oder es fehlt eine Simulation |
| Beliebige Mischung | Beliebige Mischung | `inestable` | Manchmal passiert es. Es ist keine Tatsache |

Es bestätigt, dass der Mechanismus existiert, **nicht wie oft**. Die Wahrscheinlichkeit jeder Regel kommt weiterhin aus einem Anker oder einem Prior.

## Das Skript

`comprobacion/guion.json` enthält einen Eintrag pro Regel:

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
  "R10": { "no_comprobable": "es ist der Kontrast eines Buttons: Das misst das Rendering" }
 }
}
```

| Schlüssel | Was es ist |
|---|---|
| `ruta` | Wo der Ablauf beginnt, von der Wurzel des Produkts aus |
| `pasos` | Was der Nutzer tut: `click`, `llenar`, `elegir` (in einer Liste), `tecla` und `esperar`. Ist das Element nicht sichtbar oder deaktiviert, scheitert der Schritt, wie es einer Person passieren würde |
| `exito` | Was der Nutzer sieht, wenn er angekommen ist (siehe unten) |
| `condicion` | Was sich im zweiten Ablauf ändert |
| `simular` | Die Antworten der Sendungen und fremder Dienste: `url`, `metodo`, `estado`, `cuerpo` und `tipo_contenido` |
| `ventana`, `tactil` | Die Größe, `"1366x768"`, wenn nichts angegeben ist, und ob es Touch ist |
| `plazo_ms`, `plazo_paso_ms` | Wie lange es auf das Ergebnis (4000) und auf jeden Schritt (3000) wartet |
| `no_comprobable` | Der Grund, wenn sich die Regel nicht mit einem Ablauf prüfen lässt. Ersetzt alles andere |

`exito` und `salida` schreibt man gleich: `ver` (ein sichtbarer Selektor), `texto` (allein oder innerhalb von `ver`), `ruta` (die Seite, auf der es endete) und `abre` (eine Adresse, deren Öffnen versucht wurde, etwa `https://wa.me/*`). Stehen mehrere da, werden alle verlangt.

In einer `url` ist `/api/*` eine Route des Produkts und `https://otro.example/*` eine vollständige Adresse.

## Die Bedingungen

| `tipo` | Was sie macht | Schlüssel |
|---|---|---|
| `entrada` | Ändert, was der Nutzer eingibt | `valores`: `{ selector: texto }` |
| `sin_js` | Schaltet JavaScript ab | — |
| `bloqueado` | Unterbricht das Laden einer Ressource, wie ein Blocker | `url` |
| `respuesta` | Ändert die Antwort einer Anfrage | `url`, `estado`, `cuerpo` |
| `lenta` | Verzögert die Antwort einer Anfrage | `url`, `ms` |
| `api_ausente` | Entfernt eine API des Browsers | `api`, etwa `localStorage` oder `navigator.clipboard` |
| `ventana` | Nutzt eine andere Bildschirmgröße | `ventana`, `tactil` |
| `camino` | Kommt auf anderem Weg zum selben Ziel | `ruta`, `pasos` |

**`salida`.** Bei einem Fehler 500 kann das Absenden nicht gut enden, ob es gut oder schlecht gelöst ist. Was ein Produkt auszeichnet, das damit umgeht, ist das, was es zeigt. Deshalb kann die Bedingung `salida` tragen: den Hinweis oder den anderen Weg, den der Nutzer sehen sollte. Erscheint er, zählt dieser Ablauf als angekommen.

```json
"condicion": { "tipo": "respuesta", "url": "/api/solicitud", "estado": 500,
               "salida": { "ver": "#aviso", "texto": "WhatsApp" } }
```

Bei einem Fehler-`estado` ist `salida` Pflicht. Und es muss etwas sein, das nur mit der Bedingung erscheint: Ist es schon im normalen Ablauf sichtbar, bleibt die Regel `no_comprobable`.

## Nichts verlässt den Rechner

- Es nimmt nur `localhost`, `file://` oder einen Ordner an, den es selbst unter `127.0.0.1` bereitstellt (`--sitio`). Jede andere Adresse wird abgelehnt, bevor der Browser startet.
- Es blockiert **jede Sendung** (`POST`, `PUT`, …), die das Skript nicht simuliert, auch an `localhost`: Ein lokaler Server kann E-Mails verschicken oder in eine echte Datenbank schreiben. Die Regel bleibt `no_comprobable`, und der Grund sagt, was zu simulieren fehlt.
- Es blockiert Anfragen an andere Websites, und Chromium läuft, ohne andere Namen aufzulösen. Auch eine Weiterleitung kommt nicht hinaus.
- `GET`-Anfragen an deinen lokalen Server gehen durch. Hat eine davon Wirkungen, simuliere sie.

## Was die Engine damit macht

`comprobacion/resultados.json` speichert pro Regel den Status, wie oft jeder Ablauf angekommen ist und was der Nutzer beim Scheitern gesehen hat. Es enthält keine Uhrzeiten oder Dauern. Damit:

- **`validar` lehnt** eine Regel `no_ocurre` ab, die noch Nutzer verlieren lässt. Es warnt auch vor ungeprüften und instabilen Reibungspunkten und vor einem Skript, das sich nach der Prüfung geändert hat.
- **Der Bericht** ergänzt die Tabelle der Regeln um die Spalte „Kommt es vor?“.
- **Jeder Issue-Entwurf** endet mit „So lässt es sich nachstellen“ und „Fertig, wenn“, geschrieben aus dem Skript.

Der Ordner ist optional. Ohne ihn bleiben Bericht und Entwürfe wie immer.
