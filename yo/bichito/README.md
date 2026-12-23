# El bichito (diciembre 2026)

Mascota pixelada parecida a la de Claude Code. La pidió Tomás el 22/12/2026.

## Versión programa (la que se usa)
- **Se abre solo:** arranca con Windows, espera escondido y aparece cuando Claude está adelante (pedido de Tomás, 22/12/2026). A mano: doble clic en `Abrir bichito.vbs`.
- **Opciones:** clic derecho sobre el bichito o en su ícono al lado del reloj: modo tranquilo (sin bromas ni frases), esconderlo hasta que vuelva a abrir Claude, o cerrarlo del todo.
- **Que no arranque más con Windows:** `powershell -ExecutionPolicy Bypass -File arranque.ps1 -Quitar`. Se pone de nuevo sin `-Quitar`. Correrlo en la terminal de Tomás, no desde las herramientas de Claude.
- **Mouse:** se agarra, cuelga, se balancea y cae. Tirado de más de 300 píxeles de alto queda un rato patas para arriba. Soltado contra el borde de arriba o un costado se queda ahí; un clic sin arrastrar lo manda a pasear.
- **Vida propia:** se aburre, hace jueguitos con la paleta, duerme con burbujas de zzz.
- **Bromas:** cada 30 a 60 minutos (la primera, después de 15) roba el mouse unos 3 segundos o se para donde Tomás está mirando. Nunca hace clic, y suelta el mouse si Tomás tironea o aprieta un botón.
- **Frases:** cada 5 a 10 minutos, sacadas de `frases.txt`. No usa IA ni internet, así que no gasta créditos.
- **La compu:** la saca cuando Claude Code trabaja y la guarda al terminar. `avisos.mjs` puso los avisos en `~/.claude/settings.json` (`node avisos.mjs --quitar` los saca) y `avisar.ps1` deja o borra un papelito por chat en `~/.claude/bichito/`. Si Tomás corta el pedido no llega el aviso de fin: la guarda sola tras 3 minutos sin novedades. No funciona con el chat común de Claude, solo con Claude Code en la compu. Si se mueve esta carpeta, hay que correr de nuevo `avisos.mjs` y `arranque.ps1`.
- **Código:** `mascota.cs` (qué hace y cómo se dibuja), `bichito.cs` (la ventana), `pruebas.cs`. Para probarlo: `powershell -STA -ExecutionPolicy Bypass -File bichito.ps1 -Probar lamina.png`.

## Versión del chat (`version-chat/`)
Es un mod de Claude Code: camina solo por el área del chat, sabe dónde hay texto para no taparlo y saca la compu cuando Claude trabaja. No puede salir del chat porque la app lo recorta. Quedó en pausa: se usa el programa.

## Gustos de Tomás
- Que no ocupe lugar ni tape lo que lee.
- Que no salude todo el rato.
- Que se vea como el de Claude Code: cuadrado, pixelado, tipo jueguito.
