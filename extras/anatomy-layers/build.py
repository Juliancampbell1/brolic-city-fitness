# Joins shell.html + engine.js + tests.js + app.js into one page. Run from this folder: python3 build.py
import os
d=os.path.dirname(os.path.abspath(__file__))+os.sep
s=open(d+'shell.html',encoding='utf-8').read()
for a,b in (('\\u2019','\u2019'),('\\u2026','\u2026'),('\\u2013','\u2013')): s=s.replace(a,b)
for k,f in (('ENGINE','engine.js'),('TESTS','tests.js'),('APP','app.js')): s=s.replace('/*'+k+'*/',open(d+f,encoding='utf-8').read())
open(d+'demo-with-layers.html','w',encoding='utf-8').write(s); print(len(s))
