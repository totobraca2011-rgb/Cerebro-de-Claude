#!/bin/bash
# Pasa un PDF a lo que pide una imprenta: CMYK, letras en curvas y marca de corte a 3 mm del borde.
# Uso: a-imprenta.sh entrada.pdf salida.pdf ancho_mm alto_mm   (medida final, sin el sobrante). Necesita ghostscript y pikepdf.
set -e
pt() { awk "BEGIN{printf \"%.3f\", $1*72/25.4}"; }
W=$(pt "($3+6)"); H=$(pt "($4+6)")
gs -q -dBATCH -dNOPAUSE -sDEVICE=pdfwrite -dCompatibilityLevel=1.6 -dNoOutputFonts -sColorConversionStrategy=CMYK -sProcessColorModel=DeviceCMYK \
  -dAutoFilterColorImages=false -dColorImageFilter=/FlateEncode -dDownsampleColorImages=false -dDownsampleGrayImages=false -dDownsampleMonoImages=false \
  -dDEVICEWIDTHPOINTS=$W -dDEVICEHEIGHTPOINTS=$H -dFIXEDMEDIA -sOutputFile="$2.tmp" -c "<</PageOffset [0 -0.5]>> setpagedevice" -f "$1"
# marca de corte y, en las páginas claras, letra chica en negro puro (una sola tinta: no sale corrida)
"${PYTHON:-python3}" - "$2" <<'PY'
import sys, re, os, pikepdf
f = sys.argv[1]; b = 3 * 72 / 25.4
with pikepdf.open(f + '.tmp') as d:
    for p in d.pages:
        x0, y0, x1, y1 = [float(v) for v in p.mediabox]
        p.BleedBox = [x0, y0, x1, y1]; p.TrimBox = [x0 + b, y0 + b, x1 - b, y1 - b]
        p.contents_coalesce(); c = p.Contents.read_bytes()
        k = [tuple(float(v) for v in m) for m in re.findall(rb'([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+) k\b', c)]
        if k and sum(k[0]) < .6:   # el fondo (lo primero que se pinta) es claro
            c = re.sub(rb'([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+) (k|K)\b', lambda m: (b'0 0 0 1 ' + m[5]) if float(m[4]) > .6 else m[0], c)
            p.Contents = d.make_stream(c)
    d.save(f)
os.remove(f + '.tmp')
PY
