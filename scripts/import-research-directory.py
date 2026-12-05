"""Import government vehicle identities. Does not generate editorial ratings.
Run with --cache-dir /path to use downloaded snapshots, otherwise download official data.
No refresh runs inside the normal site build. Review changes before committing.
"""
import argparse,csv,io,json,re,urllib.request,zipfile,datetime,pathlib
parser=argparse.ArgumentParser();parser.add_argument('--cache-dir');parser.add_argument('--checked',default=datetime.date.today().isoformat());args=parser.parse_args()
root=pathlib.Path(__file__).resolve().parents[1]
package='https://open.canada.ca/data/api/action/package_show?id=98f1a129-f628-4ce4-b24d-6f16bf24dd64'
epa_url='https://www.fueleconomy.gov/feg/epadata/vehicles.csv.zip'
ids=['9df1b18d-d036-4783-a61c-99f1f75b3ac5','026e45b4-eb63-451f-b34f-d9308ea3a3d9','8812228b-a6aa-4303-b3d0-66489225120d']
def download(url):return urllib.request.urlopen(url,timeout=60).read()
if args.cache_dir:
 cache=pathlib.Path(args.cache_dir);epa=json.loads((cache/'epa-current.json').read_text());metadata=json.loads((cache/'nrcan-package.json').read_text())
else:
 archive=zipfile.ZipFile(io.BytesIO(download(epa_url)));epa=list(csv.DictReader(io.StringIO(archive.read(archive.namelist()[0]).decode('utf-8-sig'))));metadata=json.loads(download(package))['result']
sources={'epa':{'name':'FuelEconomy.gov vehicle data','url':epa_url,'about':'https://www.fueleconomy.gov/feg/ws/index.shtml','market':'US'}}
rows=[]
def brand(name):return {'Fiat':'FIAT','Mini':'MINI','Vinfast':'VinFast','INEOS Automotive':'INEOS'}.get(name.strip(),name.strip())
for r in epa:
 if r['year'] not in ['2026','2027']:continue
 rows.append(['US',int(r['year']),brand(r['make']),r['model'],r['VClass'],r.get('atvType') or r['fuelType'],'epa',r['id']])
for rid in ids:
 resource=next(x for x in metadata['resources'] if x['id']==rid);key='ca-'+rid[:8]
 sources[key]={'name':resource['name'],'url':resource['url'],'about':'https://open.canada.ca/data/en/dataset/98f1a129-f628-4ce4-b24d-6f16bf24dd64','market':'CA','licence':'https://open.canada.ca/en/open-government-licence-canada'}
 raw=(cache/('nrcan-'+rid+'.csv')).read_text() if args.cache_dir else download(resource['url']).decode('utf-8-sig')
 for i,r in enumerate(csv.DictReader(io.StringIO(raw))):
  if r.get('Model year') not in ['2026','2027']:continue
  power='Electric' if rid==ids[1] else 'Plug-in Hybrid' if rid==ids[2] else r.get('Fuel type','')
  rows.append(['CA',int(r['Model year']),brand(r['Make']),r['Model'],r['Vehicle class'],power,key,str(i+2)])
assert len(rows)>2000,'Unexpected incomplete government snapshot'
assert all(len(r)==8 and r[2] and r[3] and r[6] in sources for r in rows)
# Preserve each distinct government configuration; do not pretend these are model-family counts.
out={'version':1,'checked':args.checked,'fields':['market','year','make','model','vehicleClass','powertrain','source','record'],'sources':sources,'rows':sorted(rows,key=lambda r:(r[2],r[1],r[3],r[0],r[7]))}
(root/'data/research-directory.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
print(json.dumps({'configurations':len(rows),'brands':len(set(r[2] for r in rows)),'marketYears':{f'{m}-{y}':sum(r[0]==m and r[1]==y for r in rows) for m in ['CA','US'] for y in [2026,2027]}}))
