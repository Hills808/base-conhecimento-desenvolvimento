"""Build the downloadable practice kit from an explicit list of teaching files."""
from io import BytesIO
from pathlib import Path
import sys
from zipfile import ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1] / 'public/lab/api'
archive = root / 'plantao-bruno.zip'
files = ['Chamados.cs', 'openapi.json', 'caderno-api.md', 'LEIA-ME.md', 'Bruno/bruno.json']
files += [f'Bruno/0{case}-{side}.bru' for case in range(1, 4) for side in 'AB']
out = BytesIO()
with ZipFile(out, 'w') as kit:
    for name in files:
        kit.writestr(ZipInfo('plantao-api/' + name), (root / name).read_bytes())
if '--check' in sys.argv:
    if not archive.exists() or archive.read_bytes() != out.getvalue():
        raise SystemExit('Kit desatualizado. Execute python site/scripts/package-desk.py.')
else:
    archive.write_bytes(out.getvalue())
print(f'Kit do plantão conferido com {len(files)} arquivos.')
