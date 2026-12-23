"""Rebuild js/data.js from the master list.

1. Open the Sheet, download it as .xlsx.
2. python3 tools/build_data.py path/to/sheet.xlsx
Needs: pip install openpyxl

Everything on the site comes from the sheet. This script adds only four readings of
the sheet's own words, each marked below: finish year, expected year, whether a building
permit is on file, and whether the unit count is still in question.
"""
import json, re, sys, os, openpyxl
HERE = os.path.dirname(os.path.abspath(__file__))
wb = openpyxl.load_workbook(sys.argv[1], data_only=True)
links = json.load(open(os.path.join(HERE, 'links.json')))
NF = lambda v: None if v is None or str(v).strip() in ('', 'Not found') else (v if isinstance(v, str) else str(int(v)))

# Reading 1: projects whose notes leave the unit count open, or where another current
# source or definition gives a figure at least 5% different.
COUNT_OPEN = ['Centre Square', '2301 JFK', 'The Ledger', 'Harper Square', 'Via Callowhill', 'Willow Street Steam',
  'The Fairman', 'The Isaac', '17th Street development', 'Frankford Plaza', '448-56 Rhawn', 'Five on Canal',
  'Former Germantown High', '3900 Main St', 'ParkLine', '2201 E. Somerset', '2620 Castor', '1640-48 N. Hancock',
  '1601 Washington Ave', '1520-30 Washington', 'The Mark Philadelphia', 'Wynnefield Heights Square', 'The Felix',
  '3935-47 Ogden', '4050 Ludlow', '4400 Market St', '3620 Haverford']
# Reading 2: "Permitted or financed" projects whose permit notes show a building permit.
HAS_BP = ['Penn Hall', '219-25 N. Broad', '2221 N. Front', '9916 Bustleton', '9122 Dewees', '4889 Umbria', '201 W. Johnson', 'Shiloh Baptist']
hit = lambda n, L: any(n.startswith(x) for x in L)

ws = wb['Projects 50+']
out = []
for r in ws.iter_rows(min_row=2, max_col=15, values_only=True):
    if not r[0]: continue
    n, u, s, f, w, a, a2, d, t, b, af, c, q, p, src = r
    m = re.match(r'^(.+?), (.+)$', n)
    short, addr = (m[1], m[2]) if m and not re.match(r'^(Ave|St)\b', m[2]) else (n, '')
    if short == 'PHA senior apartments': short += ', Clearfield St.' if 'Clearfield' in n else ''
    yrs = [int(y) for y in re.findall(r'20[23]\d', str(w))]
    done = s == 'Completed'
    # Reading 3: a finished project counts in the last year its dates mention; two that are
    # "now leasing" with no year had their systems signed off in 2026.
    y = (max(yrs) if yrs else 2026) if done else None
    if n.startswith('One Thousand One'): y = 2025
    exp = max(yrs) if '(expected)' in str(w) and yrs else None
    bp = s in ('Completed', 'Partly open', 'Under construction') or hit(n, HAS_BP)
    labels = [x.strip() for x in str(src or '').split(';')]
    L = links.get(n, [])
    if [x[0] for x in L] != labels: print('check source links:', n, labels, [x[0] for x in L])
    out.append(dict(id=len(out), n=n, short=short, addr=addr, u=int(u), s=s, flag=NF(f), when=NF(w), area=a, area2=NF(a2),
        dev=NF(d), type=t, beds=NF(b), aff=NF(af), conf=c, q=NF(q), permit=NF(p), src=L or [[x, None] for x in labels],
        year=y, exp=exp, bp=bp, open=hit(n, COUNT_OPEN), conv='onversion' in t))

# Plans on the "Left out" tab that stalled, were dropped or show no activity. They are never counted. Areas are placed by address.
AREA = {'31 E. Col':'Fishtown','2 W. Gir':'Fishtown','1730-54':'South Kensington','WCAU':'Center City','Landmark':'Lower North','1600 N.':'Lower North',
 '120-26':'Northwest','1101-33':'South Philadelphia','2750R':'Port Richmond','2740':'Kensington','8400':'Northeast','1708':'Upper North','4601':'West Philadelphia',
 'Village':'West Philadelphia','4219':'West Philadelphia','Diamond':'Lower North','One Thous':'South Philadelphia','Venice':'Northwest'}
gone = []
for r in wb['Left out'].iter_rows(min_row=2, max_col=4, values_only=True):
    if r[0] and re.search('inactive|stalled|superseded|dropped', str(r[2])):
        ar = next((v for k, v in AREA.items() if r[0].startswith(k)), None)
        if not ar: print('needs an area:', r[0])
        gone.append(dict(id=1000+len(gone), n=r[0], short=r[0].split(', ')[0], u=int(r[1]), s='Left out', area=ar, why=r[2], srcText=r[3]))

T, U = len(out), sum(x['u'] for x in out)
tot = [r for r in wb['Totals'].iter_rows(min_row=2, max_col=3, values_only=True) if r[0] and str(r[0]).startswith('Citywide')]
fl = [x for x in out if x['flag']]
if all(isinstance(v, (int, float)) for r in tot for v in r[1:]):
    assert (T, U) == tuple(map(int, tot[0][1:])), 'citywide total does not match the Totals tab'
    assert (T-len(fl), U-sum(x['u'] for x in fl)) == tuple(map(int, tot[1][1:])), 'unflagged total does not match the Totals tab'
for k in COUNT_OPEN + HAS_BP:
    assert sum(x['n'].startswith(k) for x in out) == 1, k
with open(os.path.join(HERE, '..', 'js', 'data.js'), 'w') as fh:
    fh.write('// Built by tools/build_data.py from the master list. Do not edit by hand.\nwindow.PHL={asOf:"December 22, 2026",projects:[\n')
    fh.write(',\n'.join(json.dumps(x, ensure_ascii=False) for x in out) + '\n],gone:[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False) for x in gone) + '\n]};\n')
print(T, U, '| without flagged', T-len(fl), U-sum(x['u'] for x in fl), '| stalled', len(gone), sum(x['u'] for x in gone))
