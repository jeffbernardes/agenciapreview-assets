import json,re,sys,os,hashlib
src,out=sys.argv[1],sys.argv[2]
a=json.load(open(src))
SKIP_NAME=re.compile(r'FORM|WhatsApp|formulario|CONTATO|Pixel|CSS global|json-ld|Google Tag|consent|GTM',re.I)
GROUPS=[('post',r'^PV-POST [1-4]/4'),('perf-ce',r'^PV-PERF CE'),('ph',r'^PV-PH [1-3] '),('perf-rc',r'^PV-PERF RC'),('perf-pc',r'^PV-PERF PC')]
def other_len(h):
    return len(re.sub(r'<style[\s\S]*?</style>|<script[\s\S]*?</script>|<!--[\s\S]*?-->','',h,flags=re.I).strip())
def slug(s): return re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')[:60]
plan=[];skip=[]
for x in a:
    h=x['content']['html']; n=x['name']
    why=None
    if SKIP_NAME.search(n): why='nome sensivel'
    elif re.search(r'<script[^>]*type=.application/(ld\+)?json',h,re.I): why='json-ld'
    elif other_len(h)>300: why='html visivel'
    elif len(h)<2000 and not any(re.search(r,n) for k,r in GROUPS): why='pequeno'
    if why: skip.append((n,len(h),why)); continue
    g=next((k for k,r in GROUPS if re.search(r,n)),None)
    plan.append(dict(id=x['id'],name=n,pos=x['position'],pages=x.get('pages'),html=h,group=g))
# order within group by name
files={}
for p in plan:
    key=p['group'] or slug(p['name'])
    files.setdefault(key,[]).append(p)
os.makedirs(out,exist_ok=True)
manifest=[]
for key,items in files.items():
    items.sort(key=lambda p:p['name'])
    pages={json.dumps(i['pages'],sort_keys=True) for i in items}; pos={i['pos'] for i in items}
    assert len(pages)==1 and len(pos)==1,(key,pages,pos)
    html=''.join(i['html'] for i in items)
    target='document.head' if items[0]['pos']=='head' else 'document.body'
    js=("/* PREVIEW 360 - %s. Gerado de Codigo personalizado do Wix em 07/12/2026. Nao editar a mao. */\n"
        "(function(){var h=%s;\n"
        "if(document.readyState==='loading'){document.write(h);return;}\n"
        "var t=document.createElement('template');t.innerHTML=h;var p=%s;\n"
        "Array.prototype.forEach.call(t.content.childNodes,function(n){\n"
        "if(n.nodeName==='SCRIPT'){var s=document.createElement('script');for(var i=0;i<n.attributes.length;i++){s.setAttribute(n.attributes[i].name,n.attributes[i].value);}s.text=n.textContent;p.appendChild(s);}\n"
        "else{p.appendChild(document.importNode(n,true));}});})();\n") % (key, json.dumps(html,ensure_ascii=True).replace('</','<\\/'), target)
    fn='codigo/%s.js'%key
    open(os.path.join(out,fn) if False else os.path.join(out,key+'.js'),'w').write(js)
    manifest.append(dict(file=fn,ids=[i['id'] for i in items],names=[i['name'] for i in items],bytes=len(html)))
json.dump(manifest,open(os.path.join(out,'..','manifest-0712.json'),'w'),ensure_ascii=False,indent=1)
moved=sum(m['bytes'] for m in manifest)
print('arquivos',len(manifest),'trechos',sum(len(m['ids']) for m in manifest),'KB movidos',moved//1024)
print('pulados',len(skip),'KB',sum(s[1] for s in skip)//1024)
for s in skip: print('  ',s[2],s[1],s[0][:60])
