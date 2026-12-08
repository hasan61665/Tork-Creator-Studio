import json, pathlib, urllib.request, math
root=pathlib.Path("app/src/main/assets");root.mkdir(parents=True,exist_ok=True)
base="https://raw.githubusercontent.com/makehumancommunity/makehuman/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/"
def fetch(p):
    with urllib.request.urlopen(base+p,timeout=60) as r:return r.read().decode()
obj=fetch("makehuman/data/3dobjs/base.obj")
rig=json.loads(fetch("makehuman/data/rigs/default.mhskel"))
weights=json.loads(fetch("makehuman/data/rigs/default_weights.mhw"))
v=[];uv=[];faces=[];group=""
for line in obj.splitlines():
    a=line.split()
    if not a:continue
    if a[0]=="v":v.append(list(map(float,a[1:4])))
    elif a[0]=="vt":uv.append(list(map(float,a[1:3])))
    elif a[0]=="g":group=a[1] if len(a)>1 else ""
    elif a[0]=="f" and not group.startswith(("helper-","joint-")):
        f=[x.split("/") for x in a[1:]]
        for i in range(1,len(f)-1):faces.extend([f[0],f[i],f[i+1]])
assert len(faces)>10000 and len(v)>10000
used={int(x[0])-1 for x in faces};lo=min(v[i][1] for i in used);hi=max(v[i][1] for i in used);scale=1.75/(hi-lo)
def pos(a):return [a[0]*scale,(a[1]-lo)*scale,a[2]*scale]
bones=rig["bones"];joints=rig["joints"];names=list(bones)
def head(k):
    vs=joints[bones[k]["head"]]
    return pos([sum(v[i][d] for i in vs)/len(vs) for d in range(3)])
w=weights.get("weights",weights);by=[[] for _ in v]
for k,ls in w.items():
    if k not in bones or not isinstance(ls,list):continue
    for i,x in ls:
        if 0<=i<len(v) and x>0:by[i].append((names.index(k),x))
assert sum(bool(by[i]) for i in used)>len(used)*.95
p=[];u=[];si=[];sw=[];idx=[];lookup={}
for f in faces:
    i=int(f[0])-1;j=int(f[1])-1 if len(f)>1 and f[1] else -1
    key=(i,j)
    if key not in lookup:
        lookup[key]=len(p)//3;p+=pos(v[i]);u+=uv[j] if j>=0 else [0,0]
        a=sorted(by[i],key=lambda x:-x[1])[:4] or [(names.index("root") if "root" in names else 0,1)]
        s=sum(x[1] for x in a);si += [x[0] for x in a]+[0]*(4-len(a));sw += [round(x[1]/s,6) for x in a]+[0]*(4-len(a))
    idx.append(lookup[key])
data={"p":p,"uv":u,"i":idx,"si":si,"sw":sw,"bones":[{"name":k,"parent":bones[k].get("parent"),"head":head(k)} for k in names]}
(root/"human.json").write_text(json.dumps(data,separators=(",",":")))
lic=root/"licenses";lic.mkdir(exist_ok=True);(lic/"makehuman-cc0.txt").write_text(fetch("LICENSE.ASSETS.md"))
print("Packaged",len(p)//3,"vertices",len(idx)//3,"triangles",len(names),"bones")
