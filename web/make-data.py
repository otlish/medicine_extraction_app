"""Makes medicines.json from the CSV files. Run from the project folder: python web/make-data.py"""
import csv, json, re

def clean(s):
    s = re.sub(r'\s+', ' ', s.replace('\ufffd', '-')).strip(' :;')
    return re.sub(r'\s*Patient information:.*', '', s)

out = {}
for i in (1, 2, 3, 4):
    raw = open(f'CSV/{i}.csv', 'rb').read()
    try: text = raw.decode('utf-8-sig')
    except UnicodeDecodeError: text = raw.decode('cp1252')
    for row in csv.reader(text.splitlines(keepends=True)):
        if len(row) != 7 or row[0].strip().lower() == 'drug name': continue
        name = re.sub(r'\s+', ' ', row[0]).strip(' :;.').capitalize()
        form, uses, care, dose, effects, mixes = map(clean, row[1:])
        if len(name) < 4 or not uses: continue
        # Some rows have the dose in the wrong column. Side effects that talk about doses are left out, and doses are never shown.
        if not dose or re.search(r'\d\s*(mg|mcg|microgram|ml|g/kg)|daily', effects, re.I): effects = mixes = ''
        new = dict(name=name, form=form, uses=uses, care=care, effects=effects, mixes=mixes)
        old = out.get(name.lower())
        if not old or sum(map(len, new.values())) > sum(map(len, old.values())): out[name.lower()] = new
items = sorted(out.values(), key=lambda d: d['name'])
assert len(items) > 200
json.dump(items, open('web/medicines.json', 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=0)
print(len(items))
