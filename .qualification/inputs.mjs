import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {execFileSync} from 'node:child_process'
import {sha,stamp} from './evidence.mjs'
export const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
export const save=(f,v)=>fs.writeFileSync(f,JSON.stringify(v,null,2)+'\n',{flag:'wx'})
export const sides=['reference','trial']
export const policy={schema:2,pairs:5,minIdle:0.60,windowMs:2000,windows:2,waitMs:600000,
  timeoutMs:1800000,main:10000,probe:2000,witness:200000,seed:1,ceiling:1.10,
  command:['pnpm','exec','node','--import','<observer>','packages/vibestack/src/spec.ts','check','<app>','--frozen','--timings']}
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
const fullstackDigests=dir=>{
  const entries=tree(dir).filter(([file])=>file!=="stories/.cache/manifest.json")
  assert.equal(entries.length,16,'Incomplete fullstack public assets')
  assert.equal(sha(entries),'2fbd6a1aa97e6bff3bbb7780584ec2c858ef2eef71e5e8f84e5e1833f3c807cb','Fullstack generated sources changed')
  return entries
}
const publicRoot=(c,side)=>path.join(c[side].root,"examples/fullstack/generated")
function studioBundle(dist){
  const files=tree(dist)
  const required=['server.mjs','lemmascript.mjs','machine.ts','conformance.ts','std/machine.md','page.files.json','page/index.html']
  for(const name of required){
    assert(files.some(([key])=>key===name)&&fs.statSync(path.join(dist,name)).size>0,'Missing Studio input '+name)
  }
  fs.accessSync(path.join(dist,'server.mjs'),fs.constants.X_OK)
  const publicFiles=files.map(([name])=>name).filter(f=>f.startsWith('page/')).map(f=>f.slice(5)).sort()
  assert.deepEqual(publicFiles,read(path.join(dist,'page.files.json')),'Studio page manifest mismatch')
  const server=files.filter(([name])=>name!=='page.files.json'&&!name.startsWith('page/'))
  return {bundle:sha(files),server:sha(server),page:sha(files.filter(([name])=>name.startsWith('page/')))}
}
export function seal(c) {
  assert.equal(process.versions.node.split('.')[0],'26')
  assert(['linux','darwin'].includes(process.platform))
  assert(!process.env.NODE_OPTIONS&&!process.env.NODE_PATH&&!process.env.QUINT_RETRY_NONDET_SMALLER_THAN,'Use unmodified production node and evaluator settings')
  const evaluator=path.join(os.homedir(),".quint/rust-evaluator-v0.7.1/quint_evaluator")
  assert.equal(fs.realpathSync(evaluator),evaluator)
  assert(fs.statSync(evaluator).mode&0o111)
  assert.equal(process.env.NO_COLOR,"1")
  assert.equal(process.env.FORCE_COLOR,"0")
  const tools={...c.tools,evaluator,time:'/usr/bin/time',node:process.execPath,pnpm:binary('pnpm')}
  const toolchain=Object.fromEntries(Object.entries(tools).map(([k,f])=>[k,digest(fs.realpathSync(f))]))
  const prepared={}
  const worker={reference:"65ebb0fd116758b8b162cb91403d32a667224986f101c3ed5ba000fa2c7d6bb6",trial:"828b405f8a4d039fb017f1cd47361c67e0bdd0b3a13ccbffb54cc0246efb60e8"}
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
    const source=tree(path.join(v,'src'))
    const executor=source.filter(([file])=>file==="simulator.ts")
    assert.equal(executor.length,1)
    assert.equal(executor[0][2],worker[side],"Wrong evaluator execution code")
    prepared[side]={id,worker:worker[side],neutral:sha(source.filter(([file])=>file!=="simulator.ts")),packages,pnpm:command,systemFiles:Object.fromEntries(['package.json','pnpm-lock.yaml','pnpm-workspace.yaml','packages/vibestack/package.json'].map(k=>[k,digest(path.join(root,k))])),
      source:sha(source),build:sha(tree(path.join(v,'dist')))}
  }
  assert.equal(prepared.reference.packages['@informalsystems/quint'][0],'0.33.1')
  assert.deepEqual(prepared.reference.packages,prepared.trial.packages,'Different production dependencies')
  assert.equal(prepared.reference.pnpm,prepared.trial.pnpm)
  assert.equal(prepared.reference.neutral,prepared.trial.neutral)
  assert.deepEqual(prepared.reference.systemFiles,prepared.trial.systemFiles)
  assert.notEqual(prepared.reference.build,prepared.trial.build)
  assert.notEqual(prepared.reference.source,prepared.trial.source)
  const apps={}
  for(const app of c.apps){
    const src=clean(c.workload.root,app)
    const files=tree(src,true)
    for(const side of sides)for(const [key,,hash] of files){
      if(/(^|\/)(package\.json|pnpm-lock\.yaml)$/.test(key))assert.equal(digest(path.join(c[side].root,app,key)),hash,'Mismatched prepared app dependency inputs')
    }
    apps[app]={count:files.length,source:sha(files)}
    if(app==='packages/studio'){
      const outputs={}
      for(const side of sides){
        const source=path.join(c[side].root,app)
        for(const [name,,hash] of files)assert.equal(digest(path.join(source,name)),hash,'Studio input drift: '+name)
        outputs[side]=studioBundle(path.join(source,'dist'))
      }
      assert.equal(outputs.reference.page,outputs.trial.page,'Prepared Studio pages differ')
      apps[app].studio=outputs
    }
    if(app==='examples/fullstack'){
      const digests=sides.map(side=>sha(fullstackDigests(publicRoot(c,side))))
      assert.equal(digests[0],digests[1])
      apps[app].publicAssets=digests[0]
    }
  }
  const script=sha(['inputs.mjs','qualify.mjs','evidence.mjs','native.mjs'].map(f=>digest(path.join(import.meta.dirname,f))))
  return {policy,script,prepared,toolchain,node:process.version,platform:process.platform,arch:process.arch,cpus:os.availableParallelism(),workload:c.workload.id,apps}
}
export function snapshot(c,side,app,dst,expected) {
  const src=clean(c.workload.root,app),root=c[side].root
  assert.equal(sha(tree(src,true)),expected.source)
  assert(!inside(root,dst)&&!inside(c.workload.root,dst))
  fs.mkdirSync(dst)
  const studio=app==='packages/studio'
  const linkModules=(from,to)=>{
    fs.mkdirSync(to)
    for(const name of fs.readdirSync(from)){
      if(['.cache','.vite','.vite-temp','.turbo'].includes(name))continue
      if(studio&&name==='@repo'){
        fs.mkdirSync(path.join(to,name))
        for(const pkg of fs.readdirSync(path.join(from,name))){
          const dir=fs.realpathSync(path.join(from,name,pkg))
          const rel=path.relative(root,dir)
          assert(['template/packages/design-system','template/packages/ui'].includes(rel))
          fs.symlinkSync(path.join(dst,rel),path.join(to,name,pkg))
        }
      }else fs.symlinkSync(path.join(from,name),path.join(to,name))
    }
  }
  const parts=app.split('/')
  let here=root,there=dst
  for(const part of parts){
    for(const name of fs.readdirSync(here)){
      if(name===part||['.git','.cache','.spec-cache','.turbo','.studio'].includes(name))continue
      const origin=path.join(here,name)
      if(name==='node_modules')linkModules(origin,path.join(there,name))
      else if(studio&&here===root&&name==='template'){
        const packages=['design-system','ui']
        const target=path.join(there,name,'packages')
        fs.mkdirSync(target,{recursive:true})
        for(const item of fs.readdirSync(origin,{withFileTypes:true})){
          if(item.isFile())fs.copyFileSync(path.join(origin,item.name),path.join(there,name,item.name))
        }
        for(const pkg of packages){
          const src=path.join(origin,'packages',pkg),dest=path.join(target,pkg)
          fs.cpSync(src,dest,{recursive:true,preserveTimestamps:true,filter:one=>!bad.has(path.basename(one))})
          linkModules(path.join(src,'node_modules'),path.join(dest,'node_modules'))
        }
      }
      else if(fs.lstatSync(origin).isFile())fs.copyFileSync(origin,path.join(there,name))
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
  if(studio){
    const from=path.join(here,'dist'),to=path.join(there,'dist')
    assert(!fs.existsSync(to),'Studio source export includes output')
    assert.deepEqual(studioBundle(from),expected.studio[side],'Prepared Studio package drift')
    fs.cpSync(from,to,{recursive:true,preserveTimestamps:true,force:false,errorOnExist:true})
  }
  const publicAssets=path.join(there,'generated')
  if(app==='examples/fullstack'){
    const from=publicRoot(c,side)
    const entries=fullstackDigests(from)
    assert.equal(sha(entries),expected.publicAssets)
    assert(!fs.existsSync(publicAssets))
    for(const [name] of entries){
      const dest=path.join(publicAssets,name)
      fs.mkdirSync(path.dirname(dest),{recursive:true})
      fs.copyFileSync(path.join(from,name),dest,fs.constants.COPYFILE_EXCL)
    }
    assert.deepEqual(tree(publicAssets,true),entries)
  }
  let built
  const verify=(after=false)=>{
    for(const [name,mode,id] of files){
      const f=path.join(there,name)
      assert.equal(fs.realpathSync(f),f)
      assert.equal(digest(f),id,'Source changed: '+name)
      assert.equal(fs.statSync(f).mode&0o111,mode)
    }
    if(studio){
      const digest=studioBundle(path.join(there,'dist'))
      assert.equal(digest.server,expected.studio[side].server,'Studio server drift')
      if(after||built){
        built??=digest.bundle
        assert.equal(digest.bundle,built,'Studio output changed between cold and warm runs')
      }else assert.deepEqual(digest,expected.studio[side],'Studio cold build prerequisite drift')
    }
    if(app==='examples/fullstack'){
      built=sha(fullstackDigests(publicAssets))
      assert.equal(built,expected.publicAssets)
    }
    return built
  }
  verify()
  assert(!fs.existsSync(path.join(there,'.spec-cache')))
  return {project:there,verify}
}
