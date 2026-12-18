"""Rebuild compact facts from local 3.8.9 resonator Markdown snapshots, not their prose.

Usage: python scripts/import-resonator-reference.py /path/to/61-markdown-pages
Source pages: https://yuanaruru.com/wuwa-wiki/resonators/<project-id>.md
Each page cites the same client data commit; refuse different revisions or incomplete input.
"""
from pathlib import Path
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
SNAPSHOT = 'a96f6c6e87717d528a340de37374d9fc5a5ba563'
CHECKPOINTS = [(1, 0), (20, 0), (20, 1), (40, 1), (40, 2), (50, 2), (50, 3),
               (60, 3), (60, 4), (70, 4), (70, 5), (80, 5), (80, 6), (90, 6)]
SECTIONS = ['Normal Attack', 'Resonance Skill', 'Resonance Liberation', 'Forte Circuit']


def parse(slug, path):
    text = path.read_text(encoding='utf-8')
    if SNAPSHOT not in text or '3.8.9' not in text:
        raise ValueError(f'{slug}: wrong client revision')
    stats_section = text.split('## Base stats', 1)[1].split('## Skills', 1)[0]
    rows = [list(map(int, row)) for row in re.findall(
        r'^\| (\d+) \| (\d+) \| (\d+) \| (\d+) \| (\d+) \|$', stats_section, re.M)]
    if [tuple(row[:2]) for row in rows] != CHECKPOINTS:
        raise ValueError(f'{slug}: missing or reordered level/ascension checkpoint')
    er = int(re.search(r'^\| Energy Regen \| (\d+)% \|$', stats_section, re.M)[1])
    samples = []
    for group, section in enumerate(SECTIONS):
        match = re.search(r'^### ' + section + r':[^\n]*\n(.*?)(?=\n##|\Z)', text, re.S | re.M)
        if not match or '| Item | Lv. 1 | Lv. 10 |' not in match[1]:
            continue
        table = match[1].split('| Item | Lv. 1 | Lv. 10 |', 1)[1].strip().split('\n\n', 1)[0]
        for line in table.splitlines():
            cells = line.strip(' |').split(' | ')
            if len(cells) != 3 or '%' not in cells[1] or '%' not in cells[2]:
                continue
            if any(len(value) > 85 for value in cells):
                continue
            samples.append([group, *(v.replace(r'\*', '×') for v in cells)])
            break
    return {'base': [row[2:] for row in rows], 'er': er, 'samples': samples}


if __name__ == '__main__':
    source = Path(sys.argv[1])
    chars = (ROOT / 'src/data/characters.ts').read_text(encoding='utf-8')
    ids = sorted(set(re.findall(r"\bid: '([^']+)', name:", chars)))
    if len(ids) != 61:
        raise ValueError('This snapshot expects the 61 native 3.8 resonators')
    data = {slug: parse(slug, source / f'{slug}.md') for slug in ids}
    string = lambda value: json.dumps(value, ensure_ascii=False, separators=(',', ':'))
    header = """// Facts only; client 3.8.9 (Kuro data snapshot a96f6c6e87717d528a340de37374d9fc5a5ba563).
// Sources: https://yuanaruru.com/wuwa-wiki/resonators/<id>.md — pinned game-table links in every entry.
// Generated with scripts/import-resonator-reference.py. Base tuples: [HP, ATK, DEF] in checkpoint order.
// Skill samples: [type index, in-game effect, value at level 1, value at level 10]; not full rotations.
export interface ResonatorReference {
  base: [number, number, number][];
  er: number;
  samples: [number, string, string, string][];
}
"""
    output = header + 'export const LEVEL_CHECKPOINTS: [number, number][] = ' + string(CHECKPOINTS) + ';\n'
    output += 'export const RESONATOR_REFERENCE: Record<string, ResonatorReference | undefined> = {\n'
    output += ''.join('  ' + string(slug) + ':' + string(value) + ',\n' for slug, value in data.items()) + '};\n'
    (ROOT / 'src/data/resonatorReference.ts').write_text(output, encoding='utf-8')
    print(f'{len(data)} resonators; {sum(len(d["samples"]) for d in data.values())} skill samples')
