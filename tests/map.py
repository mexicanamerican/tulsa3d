"""Rebuild the map and check that the committed one has the same buildings and recipes. Compressed bytes can differ between machines, so compare what's inside."""
import gzip,json,subprocess,sys
buildings=lambda b:json.loads(gzip.decompress(b))['B']
was=buildings(open('cities/tulsa/city.gz','rb').read()); page=json.load(open('site/city.json'))['b']
subprocess.run('npm run map',shell=True,check=True,stdout=subprocess.DEVNULL)
now=buildings(open('cities/tulsa/city.gz','rb').read()); page2=json.load(open('site/city.json'))['b']
if was!=now or page!=page2: sys.exit('The map is out of date. Run "npm run map" and commit cities/tulsa/city.gz, site/city.json and data/ids.json.')
print('PASS the map matches the recipes:',len(now),'buildings')
