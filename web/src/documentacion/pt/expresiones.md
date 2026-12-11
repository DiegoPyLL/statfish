# Expressões e modelos de texto

As condições, probabilidades e valores de `modelo.toml` são expressões: um subconjunto seguro de Python. O motor valida cada uma sobre `ast` antes de compilá-la, então uma expressão que sai da lista é um erro de `validar`, não uma execução.

## O que é permitido

| Elemento | Exemplo |
|---|---|
| Atributos do usuário | `canal`, `js_off` |
| Argumentos e locais do estado | `intento`, `q` |
| Parâmetros | `p.movil_si_redes` |
| Valor de uma distribuição | `d.sistema_movil.ios` |
| P(encontra) de um elemento, com render (F16) | `v.portada.cta_agendar` |
| Números, textos e `True`/`False` | `0.01`, `'redes'` |
| Comparações | `==`, `!=`, `<`, `<=`, `>`, `>=` |
| Pertencimento | `in`, `not in`, com tuplas ou listas literais: `sistema in ('ios', 'ipados')` |
| Lógica | `and`, `or`, `not` |
| Aritmética | `+`, `-`, `*`, `/` e o sinal `-x` |
| Condicional | `x if c else y` |
| Funções | `min(a, b, …)` e `max(a, b, …)` |

Nada mais é permitido: nem chamadas a outras funções, nem subscritos, nem `**`, nem compreensões, nem f-strings, nem lambdas, nem atributos fora de `p.`, `d.` e `v.`. Também não se permitem nomes que comecem com `_`. `p`, `d`, `v`, `min`, `max`, `True`, `False` e `None` não podem ser ids de variáveis, argumentos nem locais.

**`v.<pantalla>.<elemento>`** vale a probabilidade de que o usuário encontre esse elemento do roteiro na sua janela: o tamanho renderizado do seu dispositivo e a sua classe de breakpoint mais próxima da sua `pantalla`. `validar` verifica se a tela e o elemento existem em `render/`. É recalculado com os parâmetros `visual_*` de cada sorteio, então a incerteza o inclui. A tela pode ser uma variante do roteiro, a mesma rota com o CSS de uma correção (`v.inicio_r4.cta_premium`): assim uma hipótese visual lê o seu próprio render.

## O que cada expressão pode usar

| Onde | Nomes disponíveis |
|---|---|
| Casos de uma variável (`si`, `valor`, `prob`, `dist`) | As variáveis declaradas **antes**, mais `p.` e `d.` |
| `transformar` | `x`, o valor sorteado, mais o anterior |
| Estados (`si`, `prob`, `con`, `locales`) | Todas as variáveis, os `args` do estado e os seus `locales` (em ordem), e `v.` se houver render |
| Perfis, fatores, restrições, superfícies (`usuario`) | Todas as variáveis |
| `[[coherencia]]` (`expr`, `dado`) | Só as variáveis do usuário: sem `p.`, `d.` nem `v.` |
| Métricas | Os ids dos desfechos |
| `fidelidad.declarada` | Só `p.`, `d.` e números |
| `aplica_si` de um padrão | `rasgos`, `formularios`, `paginas`, `origin_trial`, `idioma` e `pais` |

As variáveis com `relato = true` não podem ser usadas na cadeia. Com uma dimensão `pantalla` em `[personas]`, o motor adiciona `ancho` e `alto` (números, em px CSS), que se usam como qualquer variável: `ancho < 768`. `v.` só vale na cadeia: na rede, nas métricas ou nos perfis é um erro.

**Somas e ordem.** A aritmética é a do Python, da esquerda para a direita: `1 - a - b` é `(1 - a) - b`. Se uma probabilidade é escrita de outro jeito, por exemplo `1 - (a + b)`, o resultado pode mudar no último dígito. Para reproduzir um modelo anterior, copie as expressões tal como estão.

## Modelos de texto

`accion`, `arco`, `regla`, `nombre` e `superficies` são modelos de texto: texto fixo com expressões entre chaves.

```toml
accion = "chega a {'/' if destino == 'home' else ruta_servicio}"
nombre = "Envio por e-mail{' (2.ª tentativa)' if intento == 2 else ''}"
regla = "{causa}"
```

- `{{` e `}}` escrevem uma chave literal.
- Um modelo de `regla` que dá texto vazio equivale a não ter regra.

## Erros comuns

- **`usa “x”, que não é uma variável definida antes`:** mova a variável que é usada para mais acima.
- **`os ramos somam 0.999…`:** falta algum ramo ou uma probabilidade está mal composta. Os ramos complementares são escritos como `1 - q` e `q`, não com valores arredondados.
- **`probabilidades fora de [0, 1]` com parâmetros sorteados:** uma expressão do tipo `1 - a - b` pode ficar negativa nos extremos. Use `max(1 - a - b, 0)` só se o caso justificar: isso muda o modelo.
