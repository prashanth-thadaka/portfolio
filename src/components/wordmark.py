"""Generate portable wordmarks and combined share assets. Requires fontTools and brotli."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

out = Path(__file__).resolve().parents[1] / 'assets'
font = instantiateVariableFont(TTFont(out/'manrope.woff2'), {'wght': 775})
glyphs = font.getGlyphSet()
scale = 39 / font['head'].unitsPerEm
x = 1
letters = []
for char in 'Veehoster':
    glyph = glyphs[font.getBestCmap()[ord(char)]]
    pen = SVGPathPen(glyphs, ntos=lambda n: str(round(n,2)))
    glyph.draw(TransformPen(pen,(scale,0,0,-scale,x,37.5)))
    letters.append(pen.getCommands())
    x += glyph.width * scale - (3.1 if char == 'V' else 1.76)
mark = (out/'mark.svg').read_text().split('>',1)[1].split('</svg>')[0]
for suffix, ink in [('', '#0b1d3f'), ('-light','#fff')]:
    text = f'<path fill="{ink}" d="{" ".join(letters)}"/>'
    for name, content, width in [
        ('wordmark',text,x+3),
        ('veehoster',mark+f'<g transform="translate(61 0)">{text}</g>',x+64)
    ]:
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width:.1f} 48" role="img" aria-label="Veehoster">{content}</svg>'
        (out/f'{name}{suffix}.svg').write_text(svg)
print(round(x+3,1))
