"""Shared chemistry helpers for the open-source chart renderer.

SMILES come from tools/amino_acids.json (the same 22 structures used by the site).
The zwitterion transformation is only for the illustration: alpha-NH3+ /
alpha-COO-, the acidic/basic side chains in their usual protonation state, and
Cys/Sec/Tyr side chains left neutral for this chapter-2 style drawing.
"""
import json
from pathlib import Path
import xml.etree.ElementTree as ET

from rdkit import Chem
from rdkit.Chem import rdDepictor

AA = json.loads((Path(__file__).with_name('amino_acids.json')).read_text(encoding='utf-8'))
BY_ID = {a['id']: a for a in AA}
ORDER = ['gly', 'ala', 'val', 'leu', 'ile', 'pro', 'ser', 'thr', 'cys', 'met', 'asn', 'gln', 'phe', 'tyr', 'trp', 'asp', 'glu', 'lys', 'arg', 'his', 'sec', 'pyl']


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
