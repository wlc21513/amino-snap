"""Build the open-source amino-acid structural diagrams with RDKit.

Inputs are the canonical SMILES already carried in the project data. The
depictions are generated here, not taken from any textbook figure. A cyan
highlight marks the R group; a second SVG is filtered from the same drawing
for the R-only view.

Run from anywhere:
    python tools/build_structures.py
Requires rdkit (see tools/requirements.txt).
"""
import json, re
from pathlib import Path
import xml.etree.ElementTree as ET

from rdkit import Chem
from rdkit.Chem import rdDepictor
from rdkit.Chem.Draw import rdMolDraw2D

ROOT = Path(__file__).resolve().parent.parent
AA = json.loads((Path(__file__).with_name('amino_acids.json')).read_text(encoding='utf-8'))
BY_ID = {a['id']: a for a in AA}
ORDER = ['gly', 'ala', 'val', 'leu', 'ile', 'pro', 'ser', 'thr', 'cys', 'met', 'asn', 'gln', 'phe', 'tyr', 'trp', 'asp', 'glu', 'lys', 'arg', 'his', 'sec', 'pyl']
CYAN = (0.61, 0.89, 0.83, 1.0)


def find_backbone(m):
    """Find alpha carboxyl C, alpha C and alpha N in a neutral amino acid."""
    carboxyls = []
    for c in m.GetAtoms():
        if c.GetSymbol() != 'C':
            continue
        oxy = [n for n in c.GetNeighbors() if n.GetSymbol() == 'O']
        if len(oxy) == 2 and len(c.GetNeighbors()) == 3:
            carboxyls.append(c)
    for c in carboxyls:
        for ca in c.GetNeighbors():
            if ca.GetSymbol() == 'C' and any(n.GetSymbol() == 'N' for n in ca.GetNeighbors()):
                n_alpha = [n for n in ca.GetNeighbors() if n.GetSymbol() == 'N'][0]
                return c, ca, n_alpha
    raise ValueError('no amino-acid alpha backbone found')


def zwitterion(aa, smiles):
    """Turn the neutral SMILES into the main ionic form drawn in biochem courses.

    alpha-NH3+ / alpha-COO-; Asp/Glu side-chain COO-; Lys side-chain NH3+;
    Arg/Pyl imine N protonated; His pyridine N protonated.  Cys/Sec/Tyr stay
    in their neutral protonation state (as in the previous chapter-2 drawings).
    """
    m = Chem.MolFromSmiles(smiles)
    c, ca, n_alpha = find_backbone(m)
    # protonate the alpha amine
    n_alpha.SetFormalCharge(1)
    n_alpha.SetNumExplicitHs(n_alpha.GetTotalNumHs() + 1)
    n_alpha.SetNoImplicit(True)
    # deprotonate the alpha carboxyl (its single-bonded O)
    for o in c.GetNeighbors():
        if o.GetSymbol() == 'O' and m.GetBondBetweenAtoms(c.GetIdx(), o.GetIdx()).GetBondType() == Chem.BondType.SINGLE:
            o.SetFormalCharge(-1)
            o.SetNumExplicitHs(0)
            o.SetNoImplicit(True)
    # acidic side chains
    if aa in ('asp', 'glu'):
        for c2 in m.GetAtoms():
            if c2.GetIdx() == c.GetIdx() or c2.GetSymbol() != 'C':
                continue
            oxy = [n for n in c2.GetNeighbors() if n.GetSymbol() == 'O']
            if len(oxy) == 2 and len(c2.GetNeighbors()) == 3:
                for o in oxy:
                    if m.GetBondBetweenAtoms(c2.GetIdx(), o.GetIdx()).GetBondType() == Chem.BondType.SINGLE:
                        o.SetFormalCharge(-1)
                        o.SetNumExplicitHs(0)
                        o.SetNoImplicit(True)
    # Lys epsilon amine
    if aa == 'lys':
        for n in m.GetAtoms():
            if n.GetIdx() != n_alpha.GetIdx() and n.GetSymbol() == 'N' and n.GetDegree() == 1 and not any(b.GetBondType() == Chem.BondType.DOUBLE for b in n.GetBonds()):
                n.SetFormalCharge(1)
                n.SetNumExplicitHs(n.GetTotalNumHs() + 1)
                n.SetNoImplicit(True)
    # Arg guanidinium / Pyl pyrroline iminium
    if aa in ('arg', 'pyl'):
        for n in m.GetAtoms():
            if n.GetIdx() != n_alpha.GetIdx() and n.GetSymbol() == 'N' and any(b.GetBondType() == Chem.BondType.DOUBLE for b in n.GetBonds()):
                n.SetFormalCharge(1)
                n.SetNumExplicitHs(n.GetTotalNumHs() + 1)
                n.SetNoImplicit(True)
    # His imidazolium: protonate the pyridine-like N (the one without H)
    if aa == 'his':
        for n in m.GetAtoms():
            if n.GetIdx() != n_alpha.GetIdx() and n.GetSymbol() == 'N' and n.GetIsAromatic() and n.GetTotalNumHs() == 0:
                n.SetFormalCharge(1)
                n.SetNumExplicitHs(1)
                n.SetNoImplicit(True)
    Chem.SanitizeMol(m)
    return m


def r_atoms(m, aa):
    c, ca, n_alpha = find_backbone(m)
    backbone = {c.GetIdx(), ca.GetIdx(), n_alpha.GetIdx()}
    backbone |= {n.GetIdx() for n in c.GetNeighbors() if n.GetSymbol() == 'O'}
    side = set(a.GetIdx() for a in m.GetAtoms()) - backbone
    if aa == 'pro':
        # Proline's side-chain ring closes through the alpha carbon, so keep the
        # alpha carbon and ring N inside the highlighted ring region.
        side.add(n_alpha.GetIdx())
        side.add(ca.GetIdx())
    return sorted(side)


def draw(aa, mol=None, width=360, height=252, fill=True):
    if mol is None:
        mol = zwitterion(aa, BY_ID[aa]['smiles'])
    # Glycine's R group is just H.  Add the two alpha hydrogens explicitly so
    # one can be highlighted (otherwise RDKit would draw them implicitly).
    if aa == 'gly':
        ca = find_backbone(mol)[1]
        if not any(a.GetSymbol() == 'H' for a in mol.GetAtoms()):
            mol = Chem.AddHs(mol, onlyOnAtoms=[ca.GetIdx()], addCoords=False)
    rdDepictor.SetPreferCoordGen(True)
    rdDepictor.Compute2DCoords(mol)
    d = rdMolDraw2D.MolDraw2DSVG(width, height)
    o = d.drawOptions()
    if fill:
        # Let each molecule use the frame fully, while keeping atom-label size in
        # a narrow readable band.  Geometry itself is generated by RDKit.
        o.minFontSize = 15
        o.maxFontSize = 24
        o.padding = 0.07
    else:
        o.fixedBondLength = 40
        o.minFontSize = 15
        o.maxFontSize = 24
        o.padding = 0.06
    o.bondLineWidth = 2.8
    o.explicitMethyl = True
    o.additionalAtomLabelPadding = 0.08
    o.fillHighlights = True
    o.highlightRadius = 0.33
    o.continuousHighlight = True
    o.setBackgroundColour((1, 1, 1, 0))
    o.clearBackground = False
    if aa == 'gly':
        res = [a.GetIdx() for a in mol.GetAtoms() if a.GetSymbol() == 'H'][:1]
    else:
        res = r_atoms(mol, aa)
    if res:
        colors = {i: CYAN for i in res}
        bonds = [b.GetIdx() for b in mol.GetBonds() if b.GetBeginAtomIdx() in res and b.GetEndAtomIdx() in res]
        d.DrawMolecule(mol, highlightAtoms=res, highlightAtomColors=colors,
                       highlightBonds=bonds, highlightBondColors={i: CYAN for i in bonds})
    else:
        d.DrawMolecule(mol)
    d.FinishDrawing()
    return d, d.GetDrawingText()


def _path_bounds(d):
    """Extract coordinate pairs from an RDKit path (absolute M/L/C commands)."""
    nums = [float(x) for x in re.findall(r'-?\d+(?:\.\d+)?', d)]
    xs, ys = nums[0::2], nums[1::2]
    return xs, ys


def _strip_svg(svg, keep):
    """Remove atoms/bonds that are not part of the R group and zoom to fit.

    RDKit writes every element with `class='atom-N'` or
    `class='bond-N atom-A atom-B'`, so we can drop all non-R atoms precisely
    (instead of relying on a crop that leaks half of the backbone).
    """
    root = ET.fromstring(svg)
    for parent in list(root.iter()):
        for child in list(parent):
            cls = child.attrib.get('class', '')
            tokens = cls.split()
            atom_ids = [int(t[5:]) for t in tokens if t.startswith('atom-')]
            if atom_ids and any(i not in keep for i in atom_ids):
                parent.remove(child)
    xs, ys = [], []
    for el in root.iter():
        cls = el.attrib.get('class', '')
        if not cls:
            continue
        tag = el.tag.split('}')[-1]
        if tag == 'ellipse':
            cx, cy, rx, ry = (float(el.attrib[k]) for k in ('cx', 'cy', 'rx', 'ry'))
            xs += [cx - rx, cx + rx]; ys += [cy - ry, cy + ry]
        elif tag == 'path' and el.attrib.get('d'):
            px, py = _path_bounds(el.attrib['d'])
            if px:
                xs += px; ys += py
    if not xs:
        raise ValueError('nothing left after R-only filtering')
    pad = 10.0
    x0, y0, x1, y1 = min(xs) - pad, min(ys) - pad, max(xs) + pad, max(ys) + pad
    w, h = x1 - x0, y1 - y0
    root.set('width', '%dpx' % round(w))
    root.set('height', '%dpx' % round(h))
    root.set('viewBox', '%.2f %.2f %.2f %.2f' % (x0, y0, w, h))
    ET.register_namespace('', 'http://www.w3.org/2000/svg')
    ET.register_namespace('rdkit', 'http://www.rdkit.org/xml')
    ET.register_namespace('xlink', 'http://www.w3.org/1999/xlink')
    return ET.tostring(root, encoding='unicode')


def r_only(aa, mol, d, svg):
    res = r_atoms(mol, aa)
    if aa == 'gly':
        # R = H for glycine (the graph has no side-chain heavy atom to zoom).
        return ("<svg xmlns='http://www.w3.org/2000/svg' width='150' height='150' viewBox='0 0 150 150'>"
                "<rect x='14' y='14' width='122' height='122' rx='20' fill='#9BE3D4'/>"
                "<text x='75' y='93' text-anchor='middle' font-family='Arial, Helvetica, sans-serif' font-size='50' font-weight='700' fill='#173C34'>H</text></svg>")
    return _strip_svg(svg, set(res))


def main():
    out_full = ROOT / 'assets' / 'structures'
    out_r = ROOT / 'assets' / 'r-groups'
    out_full.mkdir(parents=True, exist_ok=True)
    out_r.mkdir(parents=True, exist_ok=True)
    for aa in ORDER:
        mol = zwitterion(aa, BY_ID[aa]['smiles'])
        drawer, svg = draw(aa, mol)
        (out_full / (aa + '.svg')).write_text(svg, encoding='utf-8')
        (out_r / (aa + '.svg')).write_text(r_only(aa, mol, drawer, svg), encoding='utf-8')
    print('Wrote %d full structures and %d R-group views.' % (len(ORDER), len(ORDER)))


if __name__ == '__main__':
    main()
