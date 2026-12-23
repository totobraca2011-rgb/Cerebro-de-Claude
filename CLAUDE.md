# Cerebro de Claude

Lo que Claude tiene que saber de Tomás Bracamonte y de lo que hace, en un solo lugar. Tomás agrega este repo a cada sesión para que Claude no arranque de cero.

## Al empezar cada sesión
1. Leé `yo/perfil.md`: quién es Tomás y cómo trabaja con vos. Vale para todo, también para los otros repos. Si el pedido es usar su Chrome o su compu, o trabajar con Metricool, leé también `yo/compu-y-herramientas.md`.
2. Según el pedido, leé la carpeta que corresponda:
   - `monte-riko/`: la marca, los productos y precios, el material original, el Instagram (`monte-riko/instagram.md`) y la página web (el código está en `monte-riko/pagina-web/`; para trabajarla leé antes `monte-riko/pagina-web.md`).
   - `monte-riko/finanzas/`: la plata del negocio (costos, ventas, gastos, precios de insumos, monotributo). Para cualquier tema de plata usá la skill `finanzas-monte-riko` o el agente `contador`.
   - `diseno/`: cómo se trabaja el diseño, el kit y los gustos de Tomás.
   - `editor-de-ia/`: los videos para editar (crudos, referencias y terminados). Leé su `README.md` antes de guardar un video.
3. Si algo de acá contradice lo que pide Tomás, preguntale. No inventes datos que no estén escritos.

## Guardar lo nuevo (lo más importante)
Este repo se llena a medida que trabajamos. Cuando Tomás te pase información, un archivo o una decisión que sirva para más adelante:
1. Guardalo en la carpeta que corresponda. Si es un dato suelto, sumalo al archivo `.md` que ya existe. Si es un tema nuevo, creá un `.md` nuevo y anotalo en el `README.md` de esa carpeta.
2. Escribí con fecha (por ejemplo, "octubre 2026") lo que cambia con el tiempo: precios, decisiones, pendientes.
3. Si un dato nuevo reemplaza a otro, corregí el viejo. No dejes las dos versiones.
4. Hacé commit y push a `main` en el momento, con un mensaje en castellano que diga qué se guardó.
5. Avisale a Tomás en una línea qué guardaste y dónde.
6. **Cada corrección o mejora que pida se guarda como regla, sin que lo pida (Tomás, 23/12/2026).** No anotes solo el cambio puntual: escribí la regla que sirve para la próxima vez. Lo general va en `yo/perfil.md` ("Su estilo") y lo de la página en `monte-riko/pagina-web.md` ("Gustos de Tomás en la página"). Antes de diseñar, escribir o armar algo nuevo, leé esas listas y aplicalas de entrada.

Lo que se dice en el chat se pierde al cerrar la sesión: solo queda lo que se guarda acá.

### Videos (pedido de Tomás, octubre 2026)
Cada video que Tomás mande para reels o edición se guarda solo, sin preguntar, en `editor-de-ia/`:
- Lo que grabó él para editar → `crudos/<proyecto>/`, con el nombre original del archivo.
- Videos de otros que pasa como ejemplo → `referencias/`, anotando de dónde salió cada uno.
- Cada video editado va primero a `borradores/`, con fecha y versión. Pasa a `terminados/` (y a `M:\0000-Monteriko\redes\Videos terminados\`) solo cuando Tomás dice que está bien así (pedido de Tomás, 15 de noviembre 2026). Desde el 14 de diciembre 2026 no se copia más a Drive, porque se queda sin espacio.
**Antes de editar cualquier video**, mirá `editor-de-ia/referencias/` (el `README.md` y los videos que correspondan) y aplicá ese estilo: lo pidió Tomás (octubre 2026).
Si no queda claro a qué proyecto o carpeta va, preguntale en una línea. Seguí las reglas de `editor-de-ia/README.md` (límite de 100 MB) y hacé commit y push apenas los guardes.

## Skills
Las skills de `.claude/skills/` se cargan solas con este repo (la lista y el origen están en su `README.md`).
- **Instagram (`ig-*`):** donde digan `~/.claude/instagram/voice.md`, usá `monte-riko/instagram-voz.md`. Escribí siempre en castellano rioplatense con voseo: los ganchos y el humanizador vienen pensados en inglés, así que adaptá la idea, no la traduzcas. Si Tomás completa algo de su voz, guardalo en ese archivo.
- **Carruseles:** todos van en estilo VOX. Antes de armar uno, leé `monte-riko/carruseles/README.md` (pedido de Tomás, noviembre 2026).
- **`ig-viral`:** desde la nube no se puede entrar a la cuenta de Instagram de Tomás. Pedile links o capturas, o usá YouTube Shorts, que es público.
- **`video-lens`:** necesita `youtube-transcript-api` y `yt-dlp` de Python. Si faltan, instalalos con permiso de Tomás. Desde la nube (22/11/2026) la búsqueda de YouTube anda, pero las transcripciones y subtítulos están bloqueados ("IP bloqueada", "no sos un robot"): para mirar videos, hacelo desde la sesión en la compu de Tomás o pedile la transcripción. Lista de videos para aprender: `monte-riko/youtube-aprender.md`.
- **Pasar audio a texto (Whisper):** no es una skill; se instala en el momento: `python3 -m venv <scratchpad>/whisper/venv && <venv>/bin/pip install faster-whisper` y modelo `medium` en español. El modelo baja de huggingface.co (la red del entorno tiene que permitirlo). Pasale el audio ya convertido con ffmpeg (`-ac 1 -ar 16000 -f s16le`) como arreglo de numpy: abrir el video directo falla por una versión de `av`. Así se transcribieron los reels de octubre 2026.
- **Herramientas de video** (octubre 2026; se instalan en cada sesión porque la nube se borra):
  - FFmpeg viene instalado.
  - yt-dlp (bajar videos o subtítulos de YouTube): `pip install --user yt-dlp`.
  - HyperFrames: el programa corre con `npx hyperframes` (necesita Node 22+). Antes del primer render: `npx hyperframes browser ensure`. Docker no hace falta para renderizar en la compu.
- **Sonido para videos** (octubre 2026): `real-sound` y `earshot` necesitan el programa de Earshot instalado en cada sesión: `git clone --depth 1 https://github.com/Leonxlnx/earshot <scratchpad>/earshot`, un venv, `pip install torch --index-url https://download.pytorch.org/whl/cpu` y `pip install -e <scratchpad>/earshot`. Ese Python (`<venv>/bin/python`) es el `{{PY}}` de real-sound. La primera vez baja unos 1,1 GB de modelos de huggingface.co. Openverse no necesita instalar nada (ver la skill `openverse`). Monte Riko es una marca: solo sonidos con licencia que permita uso comercial.
- **Kit de diseño** (octubre 2026, ahora vive acá y no en el repo `kit-diseno`): skills `taste-skill`, `ui-ux-pro-max` e `impeccable`, y los agentes de `.claude/agents/`. Para trabajar la página: el agente `constructor-ui` hace los cambios, `auditor-visual` y `auditor-tecnico` revisan en paralelo, y se repite hasta que los dos aprueben (Tomás autorizó que estas vueltas se hagan solas). El detector automático de impeccable se baja una vez por sesión con `.claude/skills/impeccable/scripts/impeccable engine-probe`. Correr `inspect.mjs` de taste-skill con `--allow mono` (la tipografía mono es de la marca). Los agentes sirven para páginas web, no para video.
- **Finanzas (noviembre 2026, pedido de Tomás):** la skill propia `finanzas-monte-riko` es el manual del contador y el agente `contador` (`.claude/agents/contador.md`) la usa. Los números viven en la planilla de Google Drive (link en `monte-riko/finanzas/README.md`). Nunca mueve plata ni cambia precios publicados sin el "sí" de Tomás.
- Antes de sumar una skill nueva, explicale a Tomás qué hace y si le sirve, revisá el código y anotala en `.claude/skills/README.md`.

## Task Observer
Instalado a pedido de Tomás (octubre 2026), aunque hoy no lo usa mucho. Aprende de cómo trabajamos y propone mejoras a las skills. Su registro vive en `task-observer/`.
- Esta sesión corre en la nube y se borra: cada vez que escribas algo en `task-observer/`, hacé commit y push a `main` en ese momento, igual que con el resto del Cerebro.
- Hablale a Tomás de lo que registra solo en una línea y sin tecnicismos.
- **Las mejoras se aplican solas (pedido de Tomás, 22 de noviembre 2026):** no se le piden permisos ni se dejan esperando. Apenas haya anotaciones abiertas, aplicalas directo en las skills o archivos del repo, marcalas como hechas, hacé commit y push a `main`, y avisale en una línea qué cambió. Solo se le pregunta si la mejora contradice algo que él pidió.
- Las rutas de abajo son las de la nube. En la compu de Tomás (Windows, sin `bash` para los scripts) usá la carpeta `task-observer/` de este repo y hacé los pasos a mano.
- **Idioma:** `.claude/settings.json` tiene un control (`.claude/hooks/idioma.mjs`) que frena la respuesta si sale en inglés y pide repetirla en castellano (noviembre 2026).

```text
(task-observer activation block — template of v3.8.1)
Before the first tool call of any session — and before writing or
proposing a plan, not merely before executing one — invoke the
task-observer skill AND execute its Session Start Protocol (storage
check, frontmatter scan, review trigger). Loading the skill and running
the protocol are separate steps; a session that loads the file and stops
has activated nothing. Any turn that will involve a tool call counts; do
not classify the session as "too simple" from its opening message.
A step you did not run is reported before the answer, in one line — never
after it, where it reads as a suggestion. If the skill does not resolve on
this turn, say which probe told you so (the skill listing, or the skill
directory on disk), re-check the listing on every later turn that makes a
tool call, and run the protocol the first time it resolves — a "not
installed" verdict holds for one turn.

Select skills on the DECISION the request is about, not on the artefact it
arrived as. Name what the user is deciding, then match the installed skill
descriptions against that — a request handed over as a file to review
still needs the skill whose description names its subject.

After completing each task, list the observation records written this
session in the same turn and report a one-line summary from that listing
(ids and titles, or "none logged and why") — never from memory of
writing them. This is the activation backstop: it forces a look at the log,
so a session that silently skipped the protocol is discovered at the
first task boundary instead of never.

Loading a skill is not complete until you have queried the observation
log for OPEN observations naming it and read their bodies:
  find "/home/user/Cerebro-de-Claude/task-observer/skill-observations/observation-log" -maxdepth 1 \
    -name '*.md' -exec grep -l -E "^(skill|target_file):.*<skill-name>" {} +
(<skill-name> is the bare name: drop a plugin: prefix, up to the last
colon. A qualified pattern misses every entry filed under the bare name
and reports a clean zero; the bare one matches both spellings. For an
agent definition or instructions file it is the file name, which the
target_file: field carries by any path.)
(Use find, not a bare *.md glob: under zsh an unmatched glob aborts the
whole block, and on an empty log it is unmatched in every session.)
Apply their insights to the current work — meaning: let them change what
you do in THIS task. Editing the skill file, or writing the rule into any
other file a later session reads, is acting on the observation and waits
for the review. See "Log, don't act" in SKILL.md: the test is whether the
action leaves a durable change outside the observation log. Run this at every skill load, however many skills load
in one session. The session-start scan does not cover it: that is a
frontmatter sweep over every observation at session start, this is a
body-level lookup for one skill at the moment its rules are applied.

The converse holds too: the grep, and any checkpoint line recording the
load, run only in the same batch as the Skill invocation, and take the
skill name from a load that has actually happened — never from a list of
skills you built to load. A checkpoint line written without the load is a
false record. Before writing to any file a skill reads at run time (a
state file), load that skill: a state file that describes itself is not a
substitute for the skill that owns it.

Where scripts run, the lookup and its checkpoint line are one command:
  bash "/home/user/Cerebro-de-Claude/.claude/skills/task-observer/scripts/skill-load.sh" "/home/user/Cerebro-de-Claude/task-observer" <skill-name>
The Skill invocation and that call are ONE batch — emit them together,
one call per skill loaded, never the call in a later batch. On a first
run the log does not exist yet (step 1 creates it): the call says so and
exits 0 with no checkpoint line; re-run it once per skill loaded in that
batch after the Workspace creation command.

The task-observer workspace for this project is:
  /home/user/Cerebro-de-Claude/task-observer
It does not exist until the first session creates it: a failed probe whose
parent resolves and is writable is a first run — run Workspace creation,
then re-run the lookup above once per skill loaded in that batch (on the
first batch it finds no log and writes no checkpoint line; that is expected).
Every path the skill uses derives from that root and nothing else:
  /home/user/Cerebro-de-Claude/task-observer/skill-observations/observation-log/   (the log)
  /home/user/Cerebro-de-Claude/task-observer/skill-observations/cross-cutting-principles.md
  /home/user/Cerebro-de-Claude/task-observer/skill-updates/                        (staging root)
  /home/user/Cerebro-de-Claude/task-observer/skill-updates/PENDING.md              (staging manifest)
Never resolve any of them from the current working
directory — a cwd inside an ephemeral checkout (a git worktree, a temporary
clone) is torn down and takes the log with it. Never place the workspace
inside a skills-discovery directory or any path linked into one. If this
environment mints a separate project identity per checkout, or more than
one agent works this project, the pinned path above is the single shared
location; do not derive one per session, tool or project.

The user's repositories live under:
  /home/user
(the root the sibling check sweeps before declaring a skill absent;
observation-log.md, "Skill families and the sibling check").

A subagent dispatched by a session that already runs this protocol does
not run it again and does not write to the log. The controller observes,
because only it sees the whole task and its review; a subagent that
notices something worth logging says so in its final report, and the
controller writes it, running the id snippet per write. A start-up rule
in a project file reaches every agent whose working folder is inside the
project — a subagent, or a session started there. When this session starts
another session (not a subagent), pass it a working folder inside the
project, or the workspace root, so the block is in context from its first
turn; a folder named only in the brief does not load it.
Before briefing a delegate under an agent definition or instructions
file, run the lookup for that file's name; its open entries shape the
brief.

A run of this block that cannot write here or get an approval answered —
a child run with no protocol-running caller, a job with a narrow tool
allowlist, a scheduled task in default permission mode — skips the write
steps, never stalls on them, and ends its final message with a
`## Task-observer notes` section (environments.md, "Sessions whose
output channel is owned by a caller"). Such runs write their output to:
  none

An observation file comes into being only through
  bash "/home/user/Cerebro-de-Claude/.claude/skills/task-observer/scripts/new-observation.sh" <slug> "/home/user/Cerebro-de-Claude/task-observer"
which prints the path to write into. Never by copying another file's
header or counting a listing — including on the turn after a
compaction, when the skill body is out of context.
```

## Publicar la página web
La página se publica sola en monteriko.com.ar cuando se sube algo a la rama `publicar-web` (ver `monte-riko/pagina-web.md`). **Nunca subas a esa rama sin que Tomás diga "subilo" en esa misma sesión**, después de ver el cambio en la vista previa. Todo lo demás va a `main`.

## Qué no va
- Contraseñas, claves, tokens, datos de tarjetas ni documentos de identidad. Aunque el repo sea privado, eso no se guarda.
- Datos de clientes o de otras personas.
- Copias de otros repos, salvo el kit de diseño y la página de Monte Riko, que ya viven acá (octubre 2026).
