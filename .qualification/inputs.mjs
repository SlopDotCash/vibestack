import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {execFileSync} from 'node:child_process'
import {sha,stamp} from './evidence.mjs'
export const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
export const save=(f,v)=>fs.writeFileSync(f,JSON.stringify(v,null,2)+'\n',{flag:'wx'})
export const sides=['reference','trial']
export const policy={schema:1,pairs:5,minIdle:0.60,windowMs:2000,windows:2,waitMs:120000,
  timeoutMs:1800000,main:10000,probe:2000,witness:200000,seed:1,ceiling:1.10,
  command:['pnpm','exec','node','packages/vibestack/src/spec.ts','check','<app>','--frozen','--timings']}
const bad=new Set(['.git','.spec-cache','.studio','node_modules','.cache','.vibe','.turbo','dist','gen'])
const inside=(parent,child)=>child===parent||child.startsWith(parent+path.sep)
const clean=(base,rel)=>{
  assert(/^[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(rel)&&!rel.split('/').some(x=>x==='.'||x==='..'||bad.has(x)),'Unsafe project path')
  const p=path.join(base,rel)
  assert.equal(fs.realpathSync(p),p,'Symlinked project path')
  return p
}
const digests=new Map()
function digest(file) {
  const id=stamp(file)
  if(!digests.has(id))digests.set(id,sha(fs.readFileSync(file)))
  return digests.get(id)
}
export function tree(root,source=false) {
  assert(fs.lstatSync(root).isDirectory(),'Missing or linked tree')
  const entries=[]
  function walk(rel) {
    const f=path.join(root,rel),s=fs.lstatSync(f)
    assert(!s.isSymbolicLink(),'Links are not allowed in pinned inputs: '+rel)
    if(s.isFile())entries.push([rel,s.mode&0o111,digest(f)])
    else{
      assert(s.isDirectory())
      for(const name of fs.readdirSync(f).sort()){
        if(source)assert(!bad.has(name),'Workload must be a clean source export: '+name)
        walk(path.join(rel,name))
      }
    }
  }
  walk('')
  assert(entries.length,'Empty input')
  return entries
}
export function config(file) {
  const c=read(file),base=path.dirname(path.resolve(file))
  const resolve=x=>fs.realpathSync(path.resolve(base,x))
  assert(Array.isArray(c.apps)&&c.apps.length&&c.apps.length===new Set(c.apps).size)
  for(const key of [...sides,'workload']){
    const r=c[key]
    assert(/^[a-f0-9]{40,64}$/.test(r.id),'Expected explicit immutable revision')
    r.root=resolve(r.root)
    for(const app of c.apps)clean(r.root,app)
  }
  for(const key of sides)assert(!inside(c[key].root,c[key===sides[0]?sides[1]:sides[0]].root),'Roots must be independent')
  if(c.apps.includes('packages/studio'))c.studioDist=resolve(c.studioDist)
  for(const k of ['dafny','z3'])assert(c.tools[k])
  c.tools=Object.fromEntries(Object.entries(c.tools).map(([k,v])=>[k,resolve(v)]))
  return c
}
function binary(name){
  for(const dir of process.env.PATH.split(path.delimiter)){
    const f=path.join(dir,name)
    if(path.isAbsolute(dir)&&fs.existsSync(f)&&fs.statSync(f).isFile()&&(fs.statSync(f).mode&0o111))return fs.realpathSync(f)
  }
  throw Error('Missing '+name)
}
const version=(cmd,args,cwd)=>execFileSync(cmd,args,{cwd,encoding:'utf8',timeout:30000}).trim()
export function seal(c) {
  assert.equal(process.versions.node.split('.')[0],'26')
  assert(['linux','darwin'].includes(process.platform))
  assert(!process.env.NODE_OPTIONS&&!process.env.NODE_PATH&&!process.env.QUINT_RETRY_NONDET_SMALLER_THAN,'Use unmodified production node and evaluator settings')
  const tools={...c.tools,time:'/usr/bin/time',node:process.execPath,pnpm:binary('pnpm')}
  const toolchain=Object.fromEntries(Object.entries(tools).map(([k,f])=>[k,digest(fs.realpathSync(f))]))
  const prepared={}
  for(const side of sides){
    const {root,id}=c[side],v=path.join(root,'packages/vibestack')
    const packages={}
    for(const k of ['@informalsystems/quint','typescript','lemmascript','vitest','vibelang']){
      const manifest=path.join(v,'node_modules',k,'package.json')
      packages[k]=[read(manifest).version,digest(manifest)]
    }
    const command=version('pnpm',['--version'],root)
    const node=version('pnpm',['exec','node','-p','process.execPath'],root)
    assert.equal(fs.realpathSync(node),fs.realpathSync(process.execPath))
    prepared[side]={id,packages,pnpm:command,systemFiles:Object.fromEntries(['package.json','pnpm-lock.yaml','pnpm-workspace.yaml','packages/vibestack/package.json'].map(k=>[k,digest(path.join(root,k))])),
      source:sha(tree(path.join(v,'src'))),build:sha(tree(path.join(v,'dist')))}
  }
  assert.equal(prepared.reference.packages['@informalsystems/quint'][0],'0.33.1')
  assert.deepEqual(prepared.reference.packages,prepared.trial.packages,'Different production dependencies')
  assert.equal(prepared.reference.pnpm,prepared.trial.pnpm)
  const apps={}
  for(const app of c.apps){
    const src=clean(c.workload.root,app)
    const files=tree(src,true)
    for(const side of sides)for(const [key,,hash] of files){
      if(/(^|\/)(package\.json|pnpm-lock\.yaml)$/.test(key))assert.equal(digest(path.join(c[side].root,app,key)),hash,'Mismatched prepared app dependency inputs')
    }
    apps[app]={count:files.length,source:sha(files)}
    if(app==='packages/studio')apps[app].dist=sha(tree(c.studioDist))
  }
  const script=sha(['inputs.mjs','qualify.mjs','evidence.mjs'].map(f=>digest(path.join(import.meta.dirname,f))))
  return {policy,script,prepared,toolchain,node:process.version,platform:process.platform,arch:process.arch,cpus:os.availableParallelism(),workload:c.workload.id,apps}
}
export function snapshot(c,side,app,dst,expected) {
  const src=clean(c.workload.root,app),root=c[side].root
  assert.equal(sha(tree(src,true)),expected.source)
  assert(!inside(root,dst)&&!inside(c.workload.root,dst))
  fs.mkdirSync(dst)
  const linkModules=(from,to)=>{
    fs.mkdirSync(to)
    for(const name of fs.readdirSync(from)){
      if(['.cache','.vite','.vite-temp','.turbo'].includes(name))continue
      fs.symlinkSync(path.join(from,name),path.join(to,name))
    }
  }
  const parts=app.split('/')
  let here=root,there=dst
  for(const part of parts){
    for(const name of fs.readdirSync(here)){
      if(name===part||['.git','.cache','.spec-cache','.turbo','.studio'].includes(name))continue
      const origin=path.join(here,name)
      if(name==='node_modules')linkModules(origin,path.join(there,name))
      else fs.symlinkSync(origin,path.join(there,name))
    }
    here=path.join(here,part); there=path.join(there,part)
    fs.mkdirSync(there)
  }
  fs.cpSync(src,there,{recursive:true,preserveTimestamps:true})
  assert.equal(sha(tree(there,true)),expected.source)
  const files=tree(src,true)
  const dirs=new Set([''])
  for(const [name] of files){
    let d=path.dirname(name)
    while(d!=='.'&&!dirs.has(d)){dirs.add(d);d=path.dirname(d)}
  }
  for(const d of dirs){
    const installed=path.join(here,d,'node_modules')
    if(fs.existsSync(installed))linkModules(installed,path.join(there,d,'node_modules'))
  }
  assert([...dirs].some(d=>fs.existsSync(path.join(there,d,'node_modules'))),'Missing prebuilt project dependencies')
  if(expected.dist)fs.cpSync(c.studioDist,path.join(there,'dist'),{recursive:true,preserveTimestamps:true})
  const verify=()=>{
    for(const [name,mode,id] of files){
      const f=path.join(there,name)
      assert.equal(fs.realpathSync(f),f)
      assert.equal(digest(f),id,'Source changed: '+name)
      assert.equal(fs.statSync(f).mode&0o111,mode)
    }
    if(expected.dist)assert.equal(sha(tree(path.join(there,'dist'))),expected.dist,'Studio dist drift')
  }
  verify()
  assert(!fs.existsSync(path.join(there,'.spec-cache')))
  return {project:there,verify}
}
