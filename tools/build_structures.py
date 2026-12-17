"""Textbook-style, self-drawn structural formulas for the 22 amino acids.

RDKit is used only for trustworthy 2D geometry, bond orders and atom data.
The drawing itself is ours: a fixed zwitterionic backbone
(COO- / H3N+-C-H), condensed CH2/CH3 labels in black ink, and one cyan block
behind the R group.  The R-only SVG is made from the same geometry.

Run from the project root:  python tools/build_structures.py
Requires RDKit (see tools/requirements.txt).  Tested with RDKit 2026.9.3.
"""
from __future__ import annotations

import math
import statistics
from pathlib import Path

from rdkit import Chem
from rdkit.Chem import rdDepictor

from chem_core import BY_ID, ORDER, find_backbone, r_atoms, zwitterion

INK = '#173C34'
CYAN = '#9BE3D4'
FS = 20.0
TARGET_BL = 52.0
BOND = 2.6
MARGIN = 16.0
CA_X, CA_Y = 180.0, 104.0
COO_Y = 42.0

SUB = str.maketrans('0123456789', '₀₁₂₃₄₅₆₇₈₉')


# ---------------------------------------------------------------- label metrics
def text_width(label: str, fs: float = FS) -> float:
    w = 0.0
    for ch in label:
        if ch in '⁺⁻':
            w += 0.36
        elif ch in '₀₁₂₃₄₅₆₇₈₉':
            w += 0.43
        elif ch.isdigit():
            w += 0.56
        elif ch in 'CHNO':
            w += 0.72
        elif ch == 'S':
            w += 0.65
        elif ch == 'e':
            w += 0.55
        elif ch in 'l':
            w += 0.24
        elif ch in 'y':
            w += 0.50
        elif ch in 'P':
            w += 0.62
        elif ch in ' ':
            w += 0.30
        else:
            w += 0.58
    return w * fs


def dims(label: str) -> tuple[float, float]:
    return text_width(label) + 4.0, FS * 1.04 + 4.0


def atom_label(a) -> str | None:
    sym = a.GetSymbol()
    h = int(a.GetTotalNumHs())
    q = int(a.GetFormalCharge())
    if sym == 'C':
        if a.IsInRing():
            return None
        if h == 0:
            return 'C'
        return 'CH' + (str(h).translate(SUB) if h > 1 else '')
    sub = str(h).translate(SUB) if h > 1 else ''
    if sym == 'N':
        s = 'N' + (('H' + sub) if h else '') + ('⁺' if q > 0 else '⁻' if q < 0 else '')
        return s
    if sym == 'O':
        return ('OH' if h == 1 else 'O') + ('⁻' if q < 0 else '⁺' if q > 0 else '')
    if sym == 'S':
        return ('SH' if h == 1 else 'S') + ('⁻' if q < 0 else '⁺' if q > 0 else '')
    if sym == 'Se':
        return ('SeH' if h == 1 else 'Se') + ('⁻' if q < 0 else '⁺' if q > 0 else '')
    return sym + ('⁺' if q > 0 else '⁻' if q < 0 else '')


# ---------------------------------------------------------------- geometry helpers
def _rot(x, y, deg):
    a = math.radians(deg)
    c, s = math.cos(a), math.sin(a)
    return x * c - y * s, x * s + y * c


def _fit_side(mol, aa):
    """Return (coords, scale, side_atoms) for non-proline side chains.

    Side-chain drawing geometry comes from RDKit's 2D conformer.  We rotate the
    side-chain centroid so that it sits under the alpha carbon, and scale bond
    lengths to a common 38 px.  This is a new drawing, not a copy of a textbook
    page.
    """
    conf = mol.GetConformer()
    c, ca, n_a = find_backbone(mol)
    ca_i = ca.GetIdx()
    back = {c.GetIdx(), ca_i, n_a.GetIdx()} | {o.GetIdx() for o in c.GetNeighbors() if o.GetSymbol() == 'O'}
    side = [a.GetIdx() for a in mol.GetAtoms() if a.GetIdx() not in back]
    if not side:
        return {}, 0.0, []
    pts = {}
    for a in mol.GetAtoms():
        p = conf.GetAtomPosition(a.GetIdx())
        pts[a.GetIdx()] = (p.x, -p.y)  # y down like SVG
    vx = sum(pts[i][0] for i in side) / len(side) - pts[ca_i][0]
    vy = sum(pts[i][1] for i in side) / len(side) - pts[ca_i][1]
    rot = math.degrees(math.atan2(1.0, 0.0) - math.atan2(vy, vx))  # centroid points straight down
    bl = [math.dist(pts[b.GetBeginAtomIdx()], pts[b.GetEndAtomIdx()]) for b in mol.GetBonds()]
    s = TARGET_BL / statistics.median(bl)
    out = {}
    for i in side:
        dx, dy = pts[i][0] - pts[ca_i][0], pts[i][1] - pts[ca_i][1]
        rx, ry = _rot(dx, dy, rot)
        out[i] = (CA_X + rx * s, CA_Y + ry * s)
    return out, s, side


def _fit_pro(mol):
    """Align proline so carboxyl points up, ring is below, N is on the left."""
    conf = mol.GetConformer()
    c, ca, n_a = find_backbone(mol)
    def screen(i):
        p = conf.GetAtomPosition(i); return p.x, -p.y
    cx, cy = screen(ca.GetIdx()); tx, ty = screen(c.GetIdx())
    vx, vy = tx - cx, ty - cy
    rot = math.degrees(math.atan2(-1.0, 0.0) - math.atan2(vy, vx))
    bl = [math.dist(screen(b.GetBeginAtomIdx()), screen(b.GetEndAtomIdx())) for b in mol.GetBonds()]
    s = TARGET_BL / statistics.median(bl)
    ring = r_atoms(mol, 'pro')  # alpha C + ring N + three ring carbons
    out = {}
    for i in ring:
        x, y = screen(i)
        rx, ry = _rot(x - cx, y - cy, rot)
        out[i] = (rx * s, ry * s)
    # after the rotation N should be left and ring below; mirror if not
    if out[n_a.GetIdx()][0] > 0:
        out = {i: (-x, y) for i, (x, y) in out.items()}
    out = {i: (CA_X + x, CA_Y + y) for i, (x, y) in out.items()}
    return out, s, ring


# ---------------------------------------------------------------- layout
def plan(aa):
    mol = zwitterion(aa, BY_ID[aa]['smiles'])
    rdDepictor.SetPreferCoordGen(True)
    rdDepictor.Compute2DCoords(mol)
    c, ca, n_a = find_backbone(mol)
    ca_i = ca.GetIdx()
    kek = Chem.Mol(mol); Chem.Kekulize(kek, clearAromaticFlags=True)
    rings = [list(r) for r in Chem.GetSymmSSSR(mol)]

    atoms = {}          # key -> {'x','y','text'}
    highlights = set()  # atom keys included in the cyan block
    bonds = []          # dicts a,b,order,ringcenter

    # fixed backbone labels (non-pro, and shared top/right-H for pro)
    atoms['coo'] = {'x': CA_X, 'y': COO_Y, 'text': 'COO⁻'}
    atoms['h_right'] = {'x': CA_X + 88.0, 'y': CA_Y, 'text': 'H'}
    if aa != 'pro':
        atoms['n_alpha'] = {'x': CA_X - 99.0, 'y': CA_Y, 'text': 'H₃N⁺'}
        atoms['ca'] = {'x': CA_X, 'y': CA_Y, 'text': 'C'}
        bonds.append({'a': 'n_alpha', 'b': 'ca', 'order': 1})
    else:
        atoms['ca'] = {'x': CA_X, 'y': CA_Y, 'text': 'C'}
    bonds.append({'a': 'ca', 'b': 'coo', 'order': 1})
    bonds.append({'a': 'ca', 'b': 'h_right', 'order': 1})

    if aa == 'pro':
        sidepos, s, side_idx = _fit_pro(mol)
        for i in side_idx:
            atoms[i] = {'x': sidepos[i][0], 'y': sidepos[i][1], 'text': atom_label(mol.GetAtomWithIdx(i))}
            highlights.add(i)
        # ring bonds only
        sset = set(side_idx)
        for b in kek.GetBonds():
            i, j = b.GetBeginAtomIdx(), b.GetEndAtomIdx()
            if i in sset and j in sset:
                bonds.append({'a': i, 'b': j, 'order': int(b.GetBondTypeAsDouble()), 'ring': True})
    else:
        sidepos, s, side_idx = _fit_side(mol, aa)
        sset = set(side_idx)
        if aa == 'gly':
            atoms['r_h'] = {'x': CA_X, 'y': CA_Y + 55.0, 'text': 'H'}
            highlights.add('r_h')
            bonds.append({'a': 'ca', 'b': 'r_h', 'order': 1})
        else:
            for i in side_idx:
                atoms[i] = {'x': sidepos[i][0], 'y': sidepos[i][1], 'text': atom_label(mol.GetAtomWithIdx(i))}
                highlights.add(i)
            for b in kek.GetBonds():
                i, j = b.GetBeginAtomIdx(), b.GetEndAtomIdx()
                if i in sset and j in sset:
                    bonds.append({'a': i, 'b': j, 'order': int(b.GetBondTypeAsDouble()), 'ring': b.IsInRing()})
            # attach first side atom to alpha carbon
            root = min(side_idx, key=lambda i: math.dist((sidepos[i][0], sidepos[i][1]), (CA_X, CA_Y)))
            bonds.append({'a': 'ca', 'b': root, 'order': 1})
            # make sure the R block does not invade the backbone C-H row
            topmost = min(CA_Y + 24.0, min(sidepos[i][1] - dims(atoms[i]['text'])[1] / 2 for i in side_idx if atoms[i]['text']))
            if topmost < CA_Y + 24.0:
                dy = CA_Y + 24.0 - topmost
                for i in side_idx:
                    atoms[i]['y'] += dy

    # resolve ring double-bond offsets toward a ring centre
    for b in bonds:
        if b.get('ring') and b['order'] == 2:
            a, c2 = b['a'], b['b']
            cand = [r for r in rings if a in r and c2 in r]
            if cand:
                ring = min(cand, key=len)
                b['ringcenter'] = (sum(atoms[i]['x'] for i in ring) / len(ring),
                                    sum(atoms[i]['y'] for i in ring) / len(ring))
    return mol, atoms, bonds, highlights


# ---------------------------------------------------------------- svg drawing
def _exit_dist(at, dx, dy):
    """Distance from an atom label centre to the label's box along a unit ray."""
    txt = at.get('text')
    if not txt:
        return 0.0
    w, h = dims(txt)
    tx = (w / 2 + 1.5) / abs(dx) if abs(dx) > 1e-7 else 1e9
    ty = (h / 2 + 1.5) / abs(dy) if abs(dy) > 1e-7 else 1e9
    return min(tx, ty)


def _trim(p1, p2, a1, a2):
    x1, y1 = p1; x2, y2 = p2
    dx, dy = x2 - x1, y2 - y1
    ln = math.hypot(dx, dy)
    if ln < 1e-6:
        return p1, p2
    ux, uy = dx / ln, dy / ln
    t1 = _exit_dist(a1, ux, uy)
    t2 = _exit_dist(a2, -ux, -uy)
    if t1 + t2 > ln - 2:
        t1 = t2 = 0.0
    return (x1 + ux * t1, y1 + uy * t1), (x2 - ux * t2, y2 - uy * t2)


def _highlight_box(atoms, highlights, pad=10.0):
    xs, ys = [], []
    for k in highlights:
        at = atoms[k]
        w, h = dims(at['text']) if at.get('text') else (7.0, 7.0)
        xs += [at['x'] - w / 2, at['x'] + w / 2]
        ys += [at['y'] - h / 2, at['y'] + h / 2]
    x0, x1, y0, y1 = min(xs) - pad, max(xs) + pad, min(ys) - pad, max(ys) + pad
    return x0, y0, x1, y1


def render(aa, ro_only=False):
    mol, atoms, bonds, highlights = plan(aa)
    hb = _highlight_box(atoms, highlights)
    if ro_only and aa == 'gly':
        return ("<svg xmlns='http://www.w3.org/2000/svg' width='150' height='150' viewBox='0 0 150 150'>"
                "<rect x='14' y='14' width='122' height='122' rx='20' fill='%s'/>"
                "<text x='75' y='93' text-anchor='middle' font-family='Arial, Helvetica, sans-serif' "
                "font-size='50' font-weight='700' fill='%s'>H</text></svg>" % (CYAN, INK))
    hide = set()
    if ro_only:
        # keep only R-group atoms/bonds; backbone labels and bonds disappear
        hide = set(atoms) - set(highlights)
    visible = {k: at for k, at in atoms.items() if k not in hide}
    vb = (0.0, 0.0, 360.0, 252.0)
    if ro_only:
        vb = (max(0.0, hb[0] - 2), max(0.0, hb[1] - 2), hb[2] - hb[0] + 4, hb[3] - hb[1] + 4)
    else:
        # Crop tightly to the drawing so the formula can use the available
        # card space; object-fit handles the final scaling.
        xs, ys = [], []
        for at in visible.values():
            w, h = dims(at['text']) if at.get('text') else (7.0, 7.0)
            xs += [at['x'] - w / 2, at['x'] + w / 2]
            ys += [at['y'] - h / 2, at['y'] + h / 2]
        xs += [hb[0], hb[2]]; ys += [hb[1], hb[3]]
        pad = 9.0
        x0, x1, y0, y1 = min(xs) - pad, max(xs) + pad, min(ys) - pad, max(ys) + pad
        vb = (x0, y0, x1 - x0, y1 - y0)

    def fmt(v): return ('%.1f' % v).rstrip('0').rstrip('.')
    out = []
    out.append("<svg xmlns='http://www.w3.org/2000/svg' width='%spx' height='%spx' viewBox='%s %s %s %s'>" %
               (fmt(vb[2]), fmt(vb[3]), fmt(vb[0]), fmt(vb[1]), fmt(vb[2]), fmt(vb[3])))
    out.append("<defs><clipPath id='c'><rect x='%s' y='%s' width='%s' height='%s'/></clipPath></defs>" %
               (fmt(vb[0]), fmt(vb[1]), fmt(vb[2]), fmt(vb[3])))
    out.append("<g clip-path='url(#c)'>")
    out.append("<rect x='%s' y='%s' width='%s' height='%s' rx='14' fill='%s'/>" %
               (fmt(hb[0]), fmt(hb[1]), fmt(hb[2] - hb[0]), fmt(hb[3] - hb[1]), CYAN))
    # bonds
    for b in bonds:
        ka, kb = b['a'], b['b']
        if ka in hide or kb in hide:
            continue
        a1, a2 = visible[ka], visible[kb]
        p1, p2 = _trim((a1['x'], a1['y']), (a2['x'], a2['y']), a1, a2)
        dx, dy = p2[0] - p1[0], p2[1] - p1[1]
        ln = math.hypot(dx, dy)
        if ln < 0.5:
            continue
        ux, uy = dx / ln, dy / ln
        nx, ny = -uy, ux
        if b['order'] == 1:
            out.append("<path d='M %.2f %.2f L %.2f %.2f' stroke='%s' stroke-width='%.2f' fill='none' stroke-linecap='round'/>" % (p1[0], p1[1], p2[0], p2[1], INK, BOND))
        elif b['order'] == 2 and b.get('ringcenter'):
            cx, cy = b['ringcenter']; mx, my = (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2
            if nx * (cx - mx) + ny * (cy - my) < 0:
                nx, ny = -nx, -ny
            off = 3.0
            q1 = (p1[0] + ux * ln * .15 + nx * off, p1[1] + uy * ln * .15 + ny * off)
            q2 = (p2[0] - ux * ln * .15 + nx * off, p2[1] - uy * ln * .15 + ny * off)
            out.append("<path d='M %.2f %.2f L %.2f %.2f' stroke='%s' stroke-width='%.2f' fill='none' stroke-linecap='round'/>" % (p1[0], p1[1], p2[0], p2[1], INK, BOND))
            out.append("<path d='M %.2f %.2f L %.2f %.2f' stroke='%s' stroke-width='%.2f' fill='none' stroke-linecap='round'/>" % (q1[0], q1[1], q2[0], q2[1], INK, BOND * .9))
        elif b['order'] == 2:
            off = 3.0
            for sg in (-1, 1):
                out.append("<path d='M %.2f %.2f L %.2f %.2f' stroke='%s' stroke-width='%.2f' fill='none' stroke-linecap='round'/>" % (p1[0] + nx * off * sg, p1[1] + ny * off * sg, p2[0] + nx * off * sg, p2[1] + ny * off * sg, INK, BOND * .9))
        else:
            # triple (not currently needed by the 22 amino acids, kept for completeness)
            off = 3.2
            out.append("<path d='M %.2f %.2f L %.2f %.2f' stroke='%s' stroke-width='%.2f' fill='none'/>" % (p1[0], p1[1], p2[0], p2[1], INK, BOND))
            for sg in (-1, 1):
                out.append("<path d='M %.2f %.2f L %.2f %.2f' stroke='%s' stroke-width='%.2f' fill='none' stroke-linecap='round'/>" % (p1[0] + nx * off * sg, p1[1] + ny * off * sg, p2[0] + nx * off * sg, p2[1] + ny * off * sg, INK, BOND * .9))
    # labels last
    for k, at in visible.items():
        txt = at.get('text')
        if not txt:
            continue
        out.append("<text x='%.2f' y='%.2f' text-anchor='middle' font-family='Arial, Helvetica, sans-serif' font-size='%.1f' font-weight='600' fill='%s'>%s</text>" % (at['x'], at['y'] + FS * 0.35, FS, INK, txt))
    out.append('</g></svg>')
    return ''.join(out)


def main():
    root = Path(__file__).resolve().parent.parent
    out_full = root / 'assets' / 'structures'
    out_r = root / 'assets' / 'r-groups'
    out_full.mkdir(parents=True, exist_ok=True)
    out_r.mkdir(parents=True, exist_ok=True)
    for aa in ORDER:
        (out_full / (aa + '.svg')).write_text(render(aa, False), encoding='utf-8')
        (out_r / (aa + '.svg')).write_text(render(aa, True), encoding='utf-8')
    print('Wrote %d full structures and %d R-group views.' % (len(ORDER), len(ORDER)))


if __name__ == '__main__':
    main()
