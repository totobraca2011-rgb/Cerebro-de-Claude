# Plancha de etiquetas: 10 por pliego de 32,5 x 47,5 cm, acostadas, con marcas de corte. Necesita pikepdf.
import pikepdf
from pikepdf import Name, Dictionary, Array
mm = 72 / 25.4
PW, PH, COL, FIL, W, H, B = 325, 475, 2, 5, 140, 80, 3          # medidas en mm; etiqueta girada
cw, ch = W + 2 * B, H + 2 * B; x0, y0 = (PW - COL * cw) / 2, (PH - FIL * ch) / 2
src = pikepdf.open('etiqueta-imprenta.pdf'); d = pikepdf.new()
d.add_blank_page(page_size=(PW * mm, PH * mm)); p = d.pages[0]
f = d.copy_foreign(src.pages[0].as_form_xobject()); f.BBox = Array([float(v) for v in src.pages[0].mediabox])   # con el sobrante incluido
p.Resources = Dictionary(XObject=Dictionary(E=f))
c = []
for i in range(COL):
    for j in range(FIL):   # giro de 90 grados: el texto queda a la izquierda
        c.append(f'q 0 1 -1 0 {(x0 + (i + 1) * cw) * mm:.3f} {(y0 + j * ch) * mm:.3f} cm /E Do Q')
c.append('q 0 0 0 1 K 0.25 w')
linea = lambda a, b, e, g: c.append(f'{a * mm:.3f} {b * mm:.3f} m {e * mm:.3f} {g * mm:.3f} l S')
for i in range(COL):
    for x in (x0 + i * cw + B, x0 + (i + 1) * cw - B):
        linea(x, y0 - 7, x, y0 - 2); linea(x, PH - y0 + 2, x, PH - y0 + 7)
for j in range(FIL):
    for y in (y0 + j * ch + B, y0 + (j + 1) * ch - B):
        linea(x0 - 7, y, x0 - 2, y); linea(PW - x0 + 2, y, PW - x0 + 7, y)
c.append('Q'); p.Contents = d.make_stream('\n'.join(c).encode()); d.save('etiqueta-plancha-x10.pdf')
