"""Annotate a failing card with the numbers the gate reported for it.

One image per card: the card as rendered, the failing block's box outlined, the
overlap or the overflow edge marked, and the reported figures written on it.
"""
import json, sys, os
from PIL import Image, ImageDraw, ImageFont

OUT = 'out/text-gate'

def load(card):
    with open(os.path.join(OUT, 'slides', card + '.json')) as f:
        return json.load(f)

def font(sz):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
              '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']:
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()

def main():
    cards = sys.argv[1:]
    os.makedirs(os.path.join(OUT, 'images'), exist_ok=True)
    for card in cards:
        rec = load(card)
        src = os.path.join(OUT, 'images', card + '.png')
        if not os.path.exists(src):
            print('missing card image', src)
            continue
        im = Image.open(src).convert('RGB')
        d = ImageDraw.Draw(im)
        f = font(34)
        lines = []
        for fail in rec['fails']:
            n = fail['numbers']
            box = fail['box']
            if fail['assertion'] == 'text-over-device':
                o = n['overlap']
                d.rectangle([o['x'], o['y'], o['x'] + o['w'], o['y'] + o['h']], outline=(255, 214, 0), width=6)
                lines.append('text-over-device: %s over device %d, %d px2' % (fail['element'], n['device'], n['overlapPx2']))
            elif fail['assertion'] == 'clipping':
                edges = n['overflowPx']
                d.rectangle([box['x'], box['y'], box['x'] + box['w'], box['y'] + box['h']], outline=(255, 60, 60), width=6)
                txt = ', '.join('%s %+.0fpx' % (k, v) for k, v in edges.items())
                lines.append('clipping: %s leaves its box - %s' % (fail['element'], txt))
            elif fail['assertion'] == 'duplication':
                o = n['overlap']
                d.rectangle([o['x'], o['y'], o['x'] + o['w'], o['y'] + o['h']], outline=(0, 220, 255), width=6)
                for b in n['boxes']:
                    d.rectangle([b['x'], b['y'], b['x'] + b['w'], b['y'] + b['h']], outline=(255, 60, 60), width=4)
                lines.append('duplication: %s overlap %d px2' % (' / '.join(n['pair']), n['overlapPx2']))
            elif fail['assertion'] == 'safe-margin':
                for e in n['edges']:
                    lines.append('safe-margin: %s crosses the %s margin by %.0fpx' % (fail['element'], e['edge'], e['byPx']))
                d.rectangle([box['x'], box['y'], box['x'] + box['w'], box['y'] + box['h']], outline=(255, 60, 60), width=6)
            elif fail['assertion'] == 'repetition':
                lines.append('repetition: "%s" twice in %s' % (n['phrase'], fail['element']))
            elif fail['assertion'] == 'placeholder':
                lines.append('placeholder: %s - %s' % (fail['element'], n['reason']))
        # a band at the top with the figures
        band = 30 + 40 * max(1, len(lines))
        d.rectangle([0, 0, im.width, band], fill=(12, 12, 12))
        for i, t in enumerate(lines[:6]):
            d.text((16, 12 + i * 40), t, fill=(255, 255, 255), font=f)
        out = os.path.join(OUT, 'images', card + '-annotated.png')
        im.save(out)
        print(out)

main()
