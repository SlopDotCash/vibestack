import {rounds,verifyRuns} from './native.mjs'
import {spawn,spawnSync} from 'node:child_process'
import {setTimeout as sleep} from 'node:timers/promises'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {isDeepStrictEqual as equal,stripVTControlCharacters} from 'node:util'
import {policy,sides,config,read,save,seal,snapshot} from './inputs.mjs'
import {audit,inventory,resources,sha,summary} from './evidence.mjs'
const now=()=>new Date().toISOString()
const total=xs=>xs.reduce((a,b)=>a+b,0)
function cpu(){
  const a=os.cpus().map(c=>c.times)
  return {idle:total(a.map(c=>c.idle)),all:total(a.map(c=>total(Object.values(c))))}
}
const fraction=(a,b)=>(b.idle-a.idle)/(b.all-a.all)
function slots(){
  const dir=path.join(process.env.XDG_CACHE_HOME||path.join(os.homedir(),'.cache'),'vibestack','slots')
  const counts={active:0,waiter:0,slot:0}
  if(fs.existsSync(dir))for(const name of fs.readdirSync(dir)){
    const m=name.match(/^(slot|waiter|active)-(\d+)(?:\.lock)?$/)
    if(!m)continue
    try{
      const pid=+(m[1]==='slot'?fs.readFileSync(path.join(dir,name),'utf8').trim():m[2])
      if(Number.isSafeInteger(pid)&&pid>0)process.kill(pid,0)
      counts[m[1]]++
    }catch(e){if(!['ENOENT','ESRCH'].includes(e.code))counts[m[1]]++}
  }
  return counts
}
export function admitted(probes,cores){
  return probes.length>=policy.windows && probes.slice(-policy.windows).every(p=>p.ms>=policy.windowMs
    && p.hostCpus===cores&&p.idle>=policy.minIdle&&p.idle<=1&&p.load<=cores
    && [p.before,p.after].every(s=>s.active===0&&s.waiter===0&&s.slot===0))
}
async function waitForQuiet(file,cores){
  const start=performance.now(),probes=[]
  do{
    const before=slots(),a=cpu(),t=performance.now()
    await sleep(policy.windowMs+5)
    const p={at:now(),ms:performance.now()-t,before,after:slots(),idle:fraction(a,cpu()),load:os.loadavg()[0],hostCpus:os.cpus().length}
    probes.push(p)
    fs.appendFileSync(file,JSON.stringify(p)+'\n')
  }while(!admitted(probes,cores)&&performance.now()-start<policy.waitMs)
  return {waitMs:performance.now()-start,probes,available:admitted(probes,cores)}
}
function leases(dir){
  if(!fs.existsSync(dir))return []
  const waiting=[]
  for(const f of fs.readdirSync(dir,{recursive:true}).filter(f=>f.endsWith('.json'))){
    try{
      const v=read(path.join(dir,f))
      if(v.waiting&&Number.isSafeInteger(v.since))waiting.push({file:sha(f),waitMs:Date.now()-v.since})
    }catch(e){if(e.code!=='ENOENT')throw e}
  }
  return waiting
}
async function timed(root,app,dir,memory){
  const args=policy.command.map(s=>s==='<app>'?app:s==='<observer>'?new URL('./native.mjs',import.meta.url).href:s)
  const flags=process.platform==='darwin'?['-l']:['-f','Q02_TIME %e %U %S %M %w %c']
  const command=['/usr/bin/time',...flags,...args]
  const queue=[],out=fs.openSync(dir+'.stdout','wx'),err=fs.openSync(dir+'.stderr','wx')
  const load=os.loadavg(),a=cpu(),start=Date.now(),t=performance.now()
  const child=spawn(command[0],command.slice(1),{cwd:root,detached:true,stdio:['ignore',out,err],
    env:{...process.env,LC_NUMERIC:'C',VIBESTACK_MEMORY_DIR:memory,Q02_NATIVE:dir+'.native.jsonl'}})
  fs.closeSync(out);fs.closeSync(err)
  let launchMs,stopped
  const stop=why=>{
    stopped??=why
    if(child.pid)try{process.kill(-child.pid,'SIGTERM')}catch(e){if(e.code!=='ESRCH')throw e}
  }
  const interrupt=()=>stop('interrupted')
  const timer=setTimeout(()=>stop('timeout'),policy.timeoutMs)
  const poll=setInterval(()=>{
    try {queue.push({ms:performance.now()-t,...slots(),leases:leases(path.join(memory,'leases'))})}
    catch{stop('queue observation failed')}
  },250)
  process.once('SIGINT',interrupt);process.once('SIGTERM',interrupt)
  const status=await new Promise(resolve=>{
    child.once('spawn',()=>{launchMs=performance.now()-t})
    child.once('error',e=>{stopped=e.message})
    child.once('close',(code,signal)=>resolve({code,signal}))
  })
  const wall=(performance.now()-t)/1000,end=Date.now()
  clearInterval(poll);clearTimeout(timer)
  process.off('SIGINT',interrupt);process.off('SIGTERM',interrupt)
  const processRecord={command,start,end,wall,launchMs,load,after:os.loadavg(),idleDuring:fraction(a,cpu()),...status,stopped}
  save(dir+'.process.json',processRecord)
  save(dir+'.queue.json',queue)
  assert(!stopped&&!status.signal&&status.code===0&&Number.isFinite(launchMs),'Check did not finish successfully')
  const stdout=fs.readFileSync(dir+'.stdout','utf8'),stderr=fs.readFileSync(dir+'.stderr','utf8')
  const raw=stdout+'\n'+stderr, metrics=resources(stderr,process.platform)
  assert(Math.abs(metrics.elapsed-wall)<Math.max(1,wall*0.05),'Wall clock disagreement')
  const report=summary(stripVTControlCharacters(raw))
  const waiters=queue.map(q=>q.waiter),leaseWait=queue.flatMap(q=>q.leases.map(l=>l.waitMs))
  return {processRecord,metrics,report,logHash:sha(raw),queueHash:sha(queue),
    wait:{polls:queue.length,peakWaiters:Math.max(0,...waiters),peakSlots:Math.max(0,...queue.map(q=>q.slot)),
      observedMemoryWaitMs:leaseWait.length?Math.max(...leaseWait):null}}
}
export function schedule(apps){
  const jobs=[]
  for(let pair=1;pair<=policy.pairs;pair++)for(const [i,app] of apps.entries()){
    for(const side of (pair+i)%2===1?sides:sides.toReversed())for(const kind of ['cold','warm'])jobs.push({pair,app,side,kind})
  }
  return jobs
}
function range(xs){
  assert(xs.length&&xs.every(Number.isFinite))
  const v=xs.toSorted((a,b)=>a-b)
  return {min:v[0],median:v[Math.floor(v.length/2)],max:v.at(-1)}
}
export function compare(rows,controls){
  const expected=schedule(Object.keys(controls.apps))
  assert.deepEqual(rows.map(r=>r.job),expected,'Missing, duplicate or out-of-order observation')
  const first=new Map(),risks=[]
  for(const [i,r] of rows.entries()){
    const {app,kind,side}=r.job
    assert(admitted(r.admission.probes,controls.cpus)&&r.admission.available&&r.control===sha(controls),'Unadmitted or stale observation')
    assert(r.status===0 && r.elapsed>0 && r.cpu>0 && r.maxRSSBytes>0 && r.wall>0 && r.start<r.end && (!i||r.start>=rows[i-1].end),'Invalid process receipt')
    const key=app+':'+side, prior=first.get(key)
    if(!prior)first.set(key,r)
    else assert.deepEqual(prior.identity,r.identity,'Program or evaluator changed')
    if(app==='examples/fullstack')assert.equal(r.generated,controls.apps[app].publicAssets)
    if(app==='packages/studio')assert(/^[0-9a-f]{64}$/.test(r.generated),'Missing Studio output hash')
    verifyRuns(app,kind,r.observed,r)
    if(kind==='warm'){
      const cold=rows[i-1]
      assert.equal(r.throughput,null)
      assert.equal(r.executedBudget,0)
      assert.deepEqual(r.cachedSubjects,cold.cachedSubjects)
      assert.deepEqual(r.coverage,cold.coverage,'Warm coverage mismatch')
      assert.equal(r.generated,cold.generated,'Warm build output drift')
      assert.equal(r.artifacts,cold.artifacts,'Warm artifact drift')
    }else{
      assert(r.executedBudget===total(r.coverage.budgets)&&r.throughput===r.executedBudget/r.timings.simulation&&Number.isFinite(r.throughput))
      const reference=first.get(app+':reference')
      for(const field of Object.keys(reference.coverage))if(!equal(r.coverage[field],reference.coverage[field]))risks.push({job:r.job,field})
    }
  }
  const stats=[]
  for(const app of Object.keys(controls.apps))for(const kind of ['cold','warm']){
    const group=sides.map(side=>rows.filter(r=>r.job.app===app&&r.job.side===side&&r.job.kind===kind))
    const [a,b]=group.map(g=>Object.fromEntries(['wall','cpu','maxRSSBytes','queueMs','launchMs','quietWaitMs',...(kind==='cold'?['throughput']:[])].map(k=>[k,range(g.map(r=>r[k]))])))
    const ratio=b.wall.median/a.wall.median
    if(ratio>policy.ceiling)risks.push({app,kind,ratio})
    stats.push({app,kind,reference:a,trial:b,ratio,pairedRatio:range(group[0].map((r,i)=>group[1][i].wall/r.wall))})
  }
  return {stats,risks,verdict:risks.length?'review required':'within measured ceiling',switchApproved:false}
}
async function run(c,control,directory){
  fs.mkdirSync(directory)
  const start=performance.now(),queuedAt=now()
  const rows=[]
  let current
  try{
    for(let parent=fs.realpathSync(directory);;parent=path.dirname(parent)){
      assert(!fs.existsSync(path.join(parent,'.git')),'Use an unshared results directory outside a repository')
      if(path.dirname(parent)===parent)break
    }
    assert.deepEqual(seal(c),control,'Prebuilt controls changed')
    save(path.join(directory,'controls.json'),control)
    for(const job of schedule(c.apps)){
      const {side,pair,app,kind}=job
      const id=[c.apps.indexOf(app),pair,side].join('-')
      const stem=path.join(directory,id),dir=stem+'-'+kind,work=stem+'.root',memory=stem+'.memory'
      const queueMs=performance.now()-start
      save(dir+'.plan.json',{job,queuedAt,queueMs,preparing:now()})
      if(kind==='cold'){
        assert.deepEqual(seal(c),control,'Inputs changed between observations')
        current=snapshot(c,side,app,work,control.apps[app])
      }
      current.verify()
      const cache=path.join(current.project,'.spec-cache')
      const admission=await waitForQuiet(dir+'.wait.jsonl',control.cpus)
      if(!admission.available){
        save(dir+'.not-admitted.json',{job,admission})
        throw Error('No quiet start within the admission window. No measurement was started for '+id+'-'+kind)
      }
      if(kind==='cold')assert(!fs.existsSync(cache),'Reused cold cache')
      const result=await timed(work,app,dir,memory)
      const {processRecord:p,report,metrics}=result
      const events=fs.readFileSync(dir+'.native.jsonl','utf8').trim().split('\n').map(JSON.parse)
      const observed=rounds(events,current.project,p)
      const generated=current.verify(true)
      const files=inventory(cache)
      save(dir+'.artifacts.json',files)
      if(kind==='cold'){
        assert(report.timings.simulation>0)
        current.audit=audit(cache,report,files,p,side==='reference'?'bounded-v2':'bounded-v5',observed)
        const {verifier}=current.audit
        assert(verifier.dafny.launchers.includes(control.toolchain.dafny)&&verifier.z3.endsWith(':'+control.toolchain.z3),'Prepared Dafny or Z3 differs from the actual verifier')
        current.files=files
      }else{
        assert.deepEqual(files,current.files,'Cache files were rewritten during a warm run')
        assert.deepEqual(report.coverage.lines,current.audit.coverage.lines,'Warm evidence changed')
      }
      verifyRuns(app,kind,observed,current.audit)
      const row={job,observed,nativeHash:sha(events),generated,control:sha(control),admission,quietWaitMs:admission.waitMs,queueMs,wait:result.wait,
        start:p.start,end:p.end,wall:p.wall,status:p.code,launchMs:p.launchMs,...metrics,
        artifacts:sha(files),...current.audit,timings:report.timings,logHash:result.logHash,queueHash:result.queueHash,
        executedBudget:kind==='cold'?report.samples:0,throughput:kind==='cold'?report.samples/report.timings.simulation:null}
      save(dir+'.json',row)
      rows.push(row)
      console.log(id,kind,'recorded')
    }
    assert.deepEqual(seal(c),control,'Prebuilt controls changed during measurements')
    const result=compare(rows,control)
    save(path.join(directory,'result.json'),{...result,queuedAt,finished:now(),scriptWallMs:performance.now()-start})
    if(result.risks.length)process.exitCode=2
    console.log(result.verdict)
  }catch(error){
    save(path.join(directory,'incomplete.json'),{queuedAt,finished:now(),scriptWallMs:performance.now()-start,completed:rows.length,verdict:'inconclusive',reason:error.message.slice(0,1024)})
    throw error
  }
}
if(import.meta.main){
  const [mode,recipe,manifest,directory,...extra]=process.argv.slice(2)
  assert(!extra.length&&recipe&&manifest&&(mode==='pin'&&!directory||mode==='run'&&directory),'Use pin recipe.json controls.json or run recipe.json controls.json NEW_OUTPUT')
  const remote=spawnSync('vibestack-remote',['status'],{encoding:'utf8'})
  if(remote.error?.code!=='ENOENT')assert(remote.status===0&&/remote\s+disabled/.test(remote.stdout),'This local-only runner cannot use a remote-enabled checkout')
  const c=config(recipe)
  if(mode==='pin')save(manifest,seal(c))
  else await run(c,read(manifest),directory)
}
