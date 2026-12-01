---
id: 6
title: "Whisper de la nube falla porque huggingface.co está bloqueado: usar sherpa-onnx con modelos de GitHub"
status: actioned
type: internal
skill: []
proposes_skill: []
target_file: ["CLAUDE.md"]
siblings_checked: "none — instruccion del proyecto, sin skill hermana (video-lens menciona Whisper pero solo como respaldo)"
area: "CLAUDE.md, viñeta Pasar audio a texto (Whisper)"
date: 2026-12-01
session_context: "Video de taekwondo: había que sacar la letra de una canción desde la nube"
parked_until:
resolved: 2026-12-01
resolution: "Se agregó a CLAUDE.md la alternativa sherpa-onnx (modelos desde github.com/k2-fsa/sherpa-onnx releases) y el detalle en monte-riko/reels/taekwondo.md"
reference: "monte-riko/reels/taekwondo.md"
commands_verified: "run: curl a huggingface.co = 403 del proxy; curl a github.com/objects.githubusercontent.com = 200; sherpa-onnx whisper-small y nemo-ctc-es transcribieron el audio"
---

**Issue:** La receta de CLAUDE.md para pasar audio a texto usa faster-whisper y baja el modelo de huggingface.co, pero en esta sesión el proxy lo bloqueó (403). Se perdió tiempo descubriéndolo.

**Suggested improvement:** Dejar anotada la alternativa: `pip install sherpa-onnx soundfile` y modelos de GitHub releases (whisper-small para el texto; nemo-fast-conformer-ctc-es-1424 da el segundo de cada palabra), ambos accesibles desde la nube.

**Principle:** Una receta que depende de un host debe nombrar su alternativa por si la red de la sesión lo bloquea.
