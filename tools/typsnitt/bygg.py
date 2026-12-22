# Bygger spelets typsnitt (spel/fonts/PixGym-400.ttf och PixGym-700.ttf) ur Pixelify Sans (OFL 1.1).
#   python tools/typsnitt/bygg.py
# Varför (rapporten u1/p1, 2026-12-21):
#  - Pixelify Sans har en 2 med rundad hatt och en 5 formad som ett S. I 12–15 punkter med kant läses 219 som 819 och
#    $2.99 som $8.99. Här ritas 2 och 5 (och 3, 6, 9) om med raka kanter på typsnittets eget rutnät, med samma
#    linjetjocklek som de andra siffrorna.
#  - Typsnittet byter «fi» och «fl» mot ligaturer som i spelet ser ut som A («Det Anns», «Aytta»). Ligaturerna
#    (liga, dlig) tas bort, så att f och i alltid ritas som två tecken.
#  - Variabeltypsnittet delas i två fasta vikter (400 och 700), så att de omritade siffrorna inte behöver gvar-data.
# Kräver fontTools (pip install fonttools).
import os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools import subset

HIT = os.path.dirname(os.path.abspath(__file__))
ROT = os.path.abspath(os.path.join(HIT, '..', '..'))
KALLA = os.path.join(HIT, 'PixelifySans.ttf')
UT = os.path.join(ROT, 'spel', 'fonts')

# Linjerna per vikt, uppmätta ur typsnittets egna 3, 8 och B:
# L/R = yttre vänster/höger, s = lodrät linje, B/T = botten/topp, t = vågrät linje, M0/M1 = mittlinjen,
# cw/ch = hörnrutan (det som lämnas tomt i ett rundat hörn).
MATT = {
    400: dict(L=60, R=525, s=101, B=-12, T=631, t=100, M0=260, M1=359, cw=91, ch=90),
    700: dict(L=61, R=542, s=128, B=-11, T=638, t=136, M0=246, M1=381, cw=88, ch=85),
}

# 3 kolumner (v = vänster linje, c = mitten, h = höger linje) × 5 rader (bot, lag, mid, upp, top).
# Tomma hörn ger samma rundning som typsnittets andra siffror.
# 3, 6 och 9 har små krokar (som 2:ans) som med kanten runt texten når den andra linjen och gör dem till 8.
SIFFROR = {
    'two':   {'top': 'vc', 'upp': 'h', 'mid': 'c', 'lag': 'v', 'bot': 'vch'},
    'three': {'top': 'vc', 'upp': 'h', 'mid': 'c', 'lag': 'h', 'bot': 'vc'},
    'five':  {'top': 'vch', 'upp': 'v', 'mid': 'vc', 'lag': 'h', 'bot': 'vc'},
    'six':   {'top': 'ch', 'upp': 'v', 'mid': 'vc', 'lag': 'vh', 'bot': 'c'},
    'nine':  {'top': 'c', 'upp': 'vh', 'mid': 'ch', 'lag': 'h', 'bot': 'vc'},
    # B har rundade hörn till vänster som 8, så «Bygg» och «Butik» läses som «8ygg» och «Gutik». Rak rygg.
    'B':     {'top': 'vc', 'upp': 'vh', 'mid': 'vc', 'lag': 'vh', 'bot': 'vc'},
    # C och G har krokar som med kanten sluter bokstaven, så «Club» läses som «Olub» och «Gym» som «8ym» (omritningen).
    # Raka ändar utan krok. I raden 'mid' betyder V/H en lodrät linje som fortsätter, inte en vågrät.
    # S och Z: samma sak («Sara» och «Zara» lästes som «8ara»). S är 5:an med rundat hörn, Z har hel topplinje.
    'S':     {'top': 'ch', 'upp': 'v', 'mid': 'c', 'lag': 'h', 'bot': 'vc'},
    'Z':     {'top': 'vch', 'upp': 'h', 'mid': 'c', 'lag': 'v', 'bot': 'vch'},
    'C':     {'top': 'ch', 'upp': 'v', 'mid': 'V', 'lag': 'v', 'bot': 'ch'},
    'G':     {'top': 'ch', 'upp': 'v', 'mid': 'VH', 'lag': 'vh', 'bot': 'ch'},
}


def rektanglar(m, ritning):
    # som i typsnittets egna siffror: de vågräta linjerna slutar vid hörnrutan, de lodräta går in en bit i dem
    L, R, e = m['L'], m['R'], m['t'] - m['ch']
    bar = {'v': (L, L + m['cw']), 'c': (L + m['cw'], R - m['cw']), 'h': (R - m['cw'], R)}
    lod = {'v': (L, L + m['s']), 'h': (R - m['s'], R)}
    ys = {'bot': (m['B'], m['B'] + m['t']), 'lag': (m['B'] + m['ch'], m['M0'] + e), 'mid': (m['M0'], m['M1']),
          'upp': (m['M1'] - e, m['T'] - m['ch']), 'top': (m['T'] - m['t'], m['T'])}
    ut = []
    for rad, kol in ritning.items():
        y0, y1 = ys[rad]
        if kol.isupper():
            for k in kol.lower():
                ut.append((lod[k][0], y0, lod[k][1], y1))
        elif rad in ('bot', 'mid', 'top'):
            # sammanhängande rutor i raden blir en enda rektangel (inga skarvar)
            x0 = x1 = None
            for k in 'vch':
                if k in kol:
                    a, b = bar[k]
                    if x0 is None: x0 = a
                    x1 = b
                elif x0 is not None:
                    ut.append((x0, y0, x1, y1)); x0 = None
            if x0 is not None: ut.append((x0, y0, x1, y1))
        else:
            for k in kol:
                ut.append((lod[k][0], y0, lod[k][1], y1))
    return ut


def ritaGlyf(rekt):
    # varje ruta är en egen kontur (medurs, TrueType); överlapp och delade kanter fylls ändå med nonzero
    pen = TTGlyphPen(None)
    for x0, y0, x1, y1 in rekt:
        pen.moveTo((x0, y0)); pen.lineTo((x0, y1)); pen.lineTo((x1, y1)); pen.lineTo((x1, y0)); pen.closePath()
    return pen.glyph()


def bygg(vikt):
    f = instantiateVariableFont(TTFont(KALLA), {'wght': vikt})
    m = MATT[vikt]
    glyf = f['glyf']
    for namn, ritning in SIFFROR.items():
        g = ritaGlyf(rektanglar(m, ritning))
        g.recalcBounds(glyf)
        glyf[namn] = g
        aw, _ = f['hmtx'][namn]
        f['hmtx'][namn] = (aw, g.xMin)
    # bort med ligaturerna (fi, fl, ff, st) men behåll allt annat
    opt = subset.Options()
    opt.layout_features = ['*']
    opt.drop_tables = []
    opt.name_IDs = ['*']
    opt.name_languages = ['*']
    opt.notdef_outline = True
    opt.glyph_names = True
    opt.hinting = True
    opt.layout_features = [t for t in ['aalt', 'case', 'ccmp', 'frac', 'locl', 'ordn', 'sinf', 'subs', 'sups', 'kern', 'mark', 'mkmk']]
    s = subset.Subsetter(opt)
    s.populate(unicodes=f.getBestCmap().keys())
    s.subset(f)
    # eget namn: ett ändrat OFL-typsnitt ska inte heta som originalet
    stil = 'Regular' if vikt == 400 else 'Bold'
    for r in f['name'].names:
        if r.nameID in (1, 16):
            r.string = 'Pix Gym'
        elif r.nameID in (2, 17):
            r.string = stil
        elif r.nameID == 4:
            r.string = 'Pix Gym ' + stil
        elif r.nameID == 6:
            r.string = 'PixGym-' + stil
        elif r.nameID == 3:
            r.string = 'PixGym-' + stil + ';8bitcat'
    f['OS/2'].usWeightClass = vikt
    if vikt == 700:
        f['OS/2'].fsSelection = (f['OS/2'].fsSelection & ~0x40) | 0x20
        f['head'].macStyle |= 1
    ut = os.path.join(UT, 'PixGym-%d.ttf' % vikt)
    f.save(ut)
    print('skrev', os.path.relpath(ut, ROT), os.path.getsize(ut), 'byte')


if __name__ == '__main__':
    os.makedirs(UT, exist_ok=True)
    for v in MATT:
        bygg(v)
