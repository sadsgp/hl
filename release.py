"""Build the next ZIP: python release.py /path/to/output-directory (requires Node.js)."""
import re, subprocess, sys, zipfile
from pathlib import Path
root = Path(__file__).resolve().parent
out = Path(sys.argv[1]).resolve()
out.mkdir(parents=True, exist_ok=True)
files = [root / 'start.html', root / 'auth.js']
pattern = re.compile(r'نسخهٔ ([۰-۹]+) · <bdi dir="ltr">([۰-۹/]+)</bdi>')
texts = [f.read_text(encoding='utf8') for f in files]
versions = [int(pattern.search(t)[1]) for t in texts]
versions += [int(m[1]) for p in out.glob('housing-navy-v*.zip') if (m := re.match(r'housing-navy-v(\d+)', p.name))]
v = max(versions) + 1
day = subprocess.check_output(['node','-p',"new Intl.DateTimeFormat('fa-IR-u-ca-persian',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())"],text=True).strip()
label = str(v).translate(str.maketrans('0123456789','۰۱۲۳۴۵۶۷۸۹'))
archive = out / f'housing-navy-v{v}.zip'
for f,t in zip(files,texts):
    f.write_text(pattern.sub(f'نسخهٔ {label} · <bdi dir="ltr">{day}</bdi>',t),encoding='utf8')
with zipfile.ZipFile(archive,'x',zipfile.ZIP_DEFLATED) as z:
    for f in root.rglob('*'):
        if f.is_file() and f.suffix != '.zip': z.write(f,Path('v306-work/v306-work') / f.relative_to(root))
print(archive, day)
