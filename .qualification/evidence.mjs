import assert from 'node:assert/strict'
import {hash} from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import {gunzipSync, zstdDecompressSync} from 'node:zlib'
export const sha = data => hash('sha256', typeof data === 'string' || Buffer.isBuffer(data) ? data : JSON.stringify(data))
export const stamp = f => {
  const s=fs.lstatSync(f,{bigint:true})
  assert(s.isFile(), 'Expected a regular file')
  return [s.dev,s.ino,s.size,s.ctimeNs,s.mtimeNs].join(':')
}
export function summary(log) {
  assert(!/^(?:✗|-\s)|\[remote\]|(?:skipped|failed)\s+\d+/im.test(log),'Skipped, failed or remote work')
  assert.deepEqual(log.match(/^next:.*$/gm),['next: all green'])
  const lines=log.split(/\r?\n/).filter(s=>s.startsWith('✓ ')).map(l=>l.replace(/^✓\s+(\w+)\s+/,'$1 ')).sort()
  const rows=key=>lines.filter(s=>s.startsWith(key+' '))
  for(const key of ['model','always','tests','replay','proof']) assert(rows(key).length,'Missing '+key)
  const replay=rows('replay').map(s=>{
    const match=s.match(/^replay generated TypeScript agrees with Quint on ([1-9]\d*) traces: every state(, every law)?, and (\d+) definitions evaluated on them(.*)$/)
    assert(match,'Incomplete replay accounting')
    return {traces:+match[1],laws:!!match[2],definitions:+match[3],omissions:match[4]}
  })
  const budgets=rows('always').map(s=>{
    const m=s.match(/^always no rule broken in (\d+) simulated traces/)
    assert(m && +m[1]===12000,'Unexpected normal profile')
    return +m[1]
  })
  assert.equal(replay.length,budgets.length)
  const temporal=rows('always').filter(s=>s.includes('fair run'))
  assert.equal(temporal.length,rows('model').filter(s=>/\d+ leadsTo\b/.test(s)).length,'Temporal evidence missing')
  for(const s of temporal) assert(/loops in [1-9]\d* of .*\(\d+ loops found\).*steps, seed \d+ · fairness .+ · deadlines .+ · sampled choices .+/.test(s),'Temporal accounting')
  for(const s of rows('explore')) assert(/\b[1-9]\d* actions in [1-9]\d* s/.test(s),'No exploration')
  const timings=Object.fromEntries([...log.matchAll(/^  (\w+)\s+([0-9.]+)s$/gm)].map(([,k,n])=>[k,+n]))
  return {coverage:{lines,budgets,replay,temporal,actions:rows('explore')},timings,samples:budgets.reduce((a,b)=>a+b)}
}
export function resources(log,platform) {
  const apple=platform==='darwin'
  assert(apple||platform==='linux')
  const m=apple?log.match(/^\s*([\d.]+) real\s+([\d.]+) user\s+([\d.]+) sys\s*$/m):
    log.match(/^Q02_TIME ([\d.]+) ([\d.]+) ([\d.]+) (\d+) (\d+) (\d+)$/m)
  assert(m,'Missing time metrics')
  const [elapsed,user,system]=m.slice(1,4).map(Number)
  const rss=apple?Number(log.match(/^\s*(\d+)\s+maximum resident set size\s*$/m)?.[1]):1024*Number(m[4])
  const voluntary=apple?Number(log.match(/^\s*(\d+)\s+voluntary context switches$/m)?.[1]):+m[5]
  const involuntary=apple?Number(log.match(/^\s*(\d+)\s+involuntary context switches$/m)?.[1]):+m[6]
  assert([elapsed,user,system,rss,voluntary,involuntary].every(Number.isFinite)&&elapsed>0&&user+system>0&&rss>0,'Invalid process metrics')
  return {elapsed,user,system,cpu:user+system,maxRSSBytes:rss,voluntary,involuntary}
}
export function inventory(dir) {
  const files=fs.readdirSync(dir).sort().filter(f=>/\.json\.(zst|gz)$/.test(f))
  assert(files.length,'No cached receipts')
  return Object.fromEntries(files.map(name=>{
    const file=path.join(dir,name)
    return [name,{stamp:stamp(file),digest:sha(fs.readFileSync(file))}]
  }))
}
function read(file) {
  const decode=file.endsWith('.zst')?zstdDecompressSync:gunzipSync
  const text=decode(fs.readFileSync(file),{maxOutputLength:256*1024**2}).toString()
  const i=text.indexOf('\n')
  assert(i>0)
  return [JSON.parse(text.slice(0,i)),JSON.parse(text.slice(i+1))]
}
function action(meta,value,side) {
  const args=JSON.parse(meta.parts.args)
  const flag=k=>{const i=args.indexOf(k);assert(i>0 && args.lastIndexOf(k)===i,'Missing or repeated '+k);return args[i+1]}
  const pos=k=>{const s=flag(k);assert(/^[1-9]\d*$/.test(s)&&Number.isSafeInteger(+s));return +s}
  const main=flag('--main'),step=flag('--step'),invariant=flag('--invariant'),seed=flag('--seed')
  const samples=pos('--max-samples'),steps=pos('--max-steps'),traces=pos('--n-traces')
  assert(args[0]==='run'&&args.includes('--mbt')&&pos('--n-threads')===1&&/^\d+$/.test(seed))
  assert(!value.stopped && (value.ok && value.status===0 || value.status===1 && /Invariant violated\s*$/.test(value.stderr)))
  if(invariant==='inv')assert.equal(value.status,0)
  const itfs=Object.entries(value.files).filter(([f])=>f.endsWith('.itf.json'))
  const payloads=itfs.flatMap(([,s])=>JSON.parse(s))
  assert(payloads.length>0&&payloads.length<=traces,'Missing or excess trace files')
  let violations=0
  const widest=value.files["widest.json"]?[JSON.parse(value.files["widest.json"])]:[]
  const positives=value.files["positives.json"]?JSON.parse(value.files["positives.json"]):[]
  assert(Array.isArray(positives)&&positives.length<=traces)
  if(widest.length||positives.length)assert(side==="trial"&&value.status===0&&traces>1)
  for(const p of [...payloads,...widest,...positives]) {
    const m=p['#meta']
    assert(m.format==='ITF'&&m.source===args[1]&&['ok','violation'].includes(m.status))
    if(side==="trial"){
      assert.equal(m.engine,"quint-ts/0.33.1:bigint/1:harness/1:itf/3")
      assert(/^\d+$/.test(m.seed)&&typeof m.stoppedEarly==="boolean")
    }else{
      assert.equal(side,"reference")
      assert(m.engine===undefined&&m.timestamp!==undefined&&typeof m.description==="string")
      assert(/^\d+$/.test(m.seed)&&typeof m.seed==="string","Historical seed was not preserved")
    }
    if(m.status==='violation')violations++
    assert(Array.isArray(p.states)&&p.states.length>0&&p.states.every(s=>typeof s['mbt::actionTaken']==='string'&&s['mbt::nondetPicks']!=null),'Incomplete MBT states')
  }
  assert.equal(violations,value.status)
  return {main,step,invariant,seed,samples,steps,traces,retained:payloads.length,violations,widest:widest.length,positives:positives.length}
}
export function audit(dir,report,files=inventory(dir),interval,requiredProfile,observed,side) {
  const tests=[],models=[],runs=new Map(),identity=new Set(),proof=[]
  const sorted=a=>a.sort((x,y)=>JSON.stringify(x).localeCompare(JSON.stringify(y)))
  const expected=[],tools=new Set(),verifiers=new Set()
  for(const file of Object.keys(files)){
    const [m,v]=read(path.join(dir,file))
    assert(file.startsWith(m.stage+'-')&&Object.values(m.parts).every(x=>x!=='(unknown)'))
    if(interval)assert(Date.parse(m.at)>=interval.start && Date.parse(m.at)<=interval.end,'Non-cold receipt')
    for(const [key,val] of Object.entries(m.parts))if(key.startsWith('toolchain.')&&key!=='toolchain.code')tools.add(key+' '+sha(val))
    if(m.stage==='action')identity.add(m.subject.split(' ')[0]+' '+sha(m.parts.program))
    if(m.stage==='prove')verifiers.add(m.parts['toolchain.verifier'])
    if(m.stage==='action'&&/^(simulator|quint) run /.test(m.subject)){
      assert(m.parts.program&&m.parts.evaluator)
      identity.add(m.parts.program+' '+m.parts.evaluator)
      runs.set(file,action(m,v,side))
    } else if(m.stage==='simulate'){
      assert(m.parts.evaluator&&m.parts['toolchain.quint'])
      identity.add(m.parts['toolchain.quint']+' '+m.parts.evaluator)
      const p=m.parts.profile.split(',')
      assert(['bounded-v2','bounded-v3','bounded-v4','bounded-v5'].includes(p[0]))
      if(requiredProfile)assert.equal(p[0],requiredProfile,'Unexpected simulation version')
      if(p[0]!=='bounded-v2')assert.deepEqual(p.slice(1,3),['1000','4'])
      const profile=p.slice(p[0]==='bounded-v2'?1:3).map(Number)
      assert.equal(profile.length,11)
      assert.deepEqual(profile.slice(0,6),[10000,200000,32,2000,200,2000])
      assert.deepEqual(profile.slice(-4),[20,40,100,1])
      assert(profile[6]>=20)
      assert(v.result.said.every(s=>s.ok))
      const lines=v.result.said.map(s=>s.stage+' '+s.summary)
      expected.push(...lines)
      models.push({name:m.subject,profile,lines,used:v.used})
    } else if(m.stage==='tests'&&Array.isArray(v.result)){
      const [ok,kind,,output]=v.result
      assert(ok && kind==='tests')
      const counts=[...output.matchAll(/^\s*Tests\s+(\d+) passed \((\d+)\)/gm)]
      assert(counts.length&&counts.every(([,n,total])=>+n>0 && n===total),'Test count or skip')
      const suites=output.split('\n').map(s=>s.trim()).filter(s=>/^✓ .*\(\d+ tests?\)/.test(s)).map(s=>s.replace(/\)\s+.*$/,')')).sort()
      tests.push({subject:m.subject,passed:counts.map(m=>+m[1]),suites})
    } else if(m.stage==='prove')proof.push([m.subject,v.result.total])
  }
  const cachedSubjects=tests.map(t=>t.subject).sort()
  if(observed){
    for(const test of tests)assert.deepEqual(test,observed.tests.find(t=>t.subject===test.subject),'Test receipt differs from actual runner')
    for(const test of observed.tests)if(!cachedSubjects.includes(test.subject))tests.push(test)
  }
  assert(tests.length && proof.length && models.length && runs.size,'Missing required cache stages')
  assert.deepEqual(expected.sort(),report.coverage.lines.filter(s=>/^(always|sometimes|replay) /.test(s)),'Log differs from cached simulation')
  let samples=0
  const accounted=new Set()
  const simulations=models.map(({used,...m})=>{
    const actions=used.filter(k=>runs.has(k)).map(k=>{assert(!accounted.has(k));accounted.add(k);return runs.get(k)})
    for(const [step,n] of [['step',10000],['probe',2000]]){
      const shards=actions.filter(a=>a.invariant==='inv'&&a.step===step)
      assert.equal(shards.reduce((t,a)=>t+a.samples,0),n,'Missing or duplicate '+step+' budget')
      assert.equal(new Set(shards.map(s=>s.seed)).size,shards.length)
      assert(shards.every(a=>a.steps===(step==='step'?m.profile[6]:20)))
      samples+=n
    }
    return {...m,actions:sorted(actions)}
  })
  assert.equal(accounted.size,runs.size,'Unlinked simulator work')
  assert.equal(samples,report.samples)
  assert.equal(verifiers.size,1,'Mixed proof toolchains')
  const verifier=JSON.parse([...verifiers][0])
  assert(verifier.dafny.version&&verifier.dafny.launchers.length&&verifier.z3)
  return {cachedSubjects,coverage:{...report.coverage,tests:sorted(tests),proof:sorted(proof),simulations:sorted(simulations),tools:[...tools].sort()},identity:[...identity].sort(),verifier}
}
