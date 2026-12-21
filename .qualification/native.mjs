import assert from 'node:assert/strict'
import {tracingChannel} from 'node:diagnostics_channel'
import {appendFileSync,readFileSync,realpathSync,writeFileSync,accessSync,constants,statfsSync} from 'node:fs'
import {basename,join,relative,resolve} from 'node:path'
import {stripVTControlCharacters} from 'node:util'
import {hash} from 'node:crypto'

export function parseSuite(text,subject){
  const lines=stripVTControlCharacters(text).split(/\r?\n/).map(s=>s.trim())
  const count=prefix=>{
    const rows=lines.filter(line=>line.startsWith(prefix+' '))
    assert.equal(rows.length,1,'Missing or duplicate '+prefix+' result')
    const m=rows[0].match(/^(?:Test Files|Tests)\s+([1-9]\d*) passed \((\d+)\)$/)
    assert(m&&m[1]===m[2],'Skipped or failed '+prefix)
    return Number(m[1])
  }
  const files=count('Test Files'),passed=count('Tests')
  const matched=lines.map(line=>line.match(/^(✓ \|node\| ([-@a-zA-Z0-9._/]+) \(([1-9]\d*) tests?\))(?:\s|$)/)).filter(Boolean)
  assert.equal(matched.length,files,'Incomplete suite identities')
  assert.equal(new Set(matched.map(m=>m[2])).size,files,'Duplicate suite')
  assert.equal(matched.reduce((n,m)=>n+Number(m[3]),0),passed,'Wrong test count')
  return {subject,passed:[passed],suites:matched.map(m=>m[1]).sort()}
}

export function studioFailures(raw,source){
  const lines=source.split(/\r?\n/)
  const cases=[]
  let current
  for(const line of stripVTControlCharacters(raw).split(/\r?\n/)){
    if(/^\s*FAIL\s+/.test(line)){
      current=undefined
      const title=line.match(/^\s*FAIL\s+\|node\| test\/studio\.test\.vibe > Studio through its server, its files and a browser > (.+?)\s*$/)?.[1]
      if(!title)continue
      const index=lines.findIndex(s=>s.trimStart().startsWith("it.live")&&["'",'"'].some(q=>s.includes("("+q+title+q+",")))
      current={declaration:index<0?null:index+1,frames:[]}
      cases.push(current)
    }else if(current){
      const frame=line.match(/^\s*❯ (?:\w+ )?test\/studio\.test\.vibe:(\d+):\d+\s*$/)
      if(frame&&Number(frame[1])>0&&Number(frame[1])<=lines.length)current.frames.push(Number(frame[1]))
    }
  }
  return {source:hash("sha256",source),cases}
}

export function observe(file,project){
  const root=realpathSync(project)
  const emit=(data)=>appendFileSync(file+'.launch.jsonl',JSON.stringify({at:Date.now(),...data})+'\n')
  const free=dir=>{try{const stat=statfsSync(dir);return stat.bavail*stat.bsize}catch{return null}}
  const executable=path=>{try{accessSync(path,constants.X_OK);return true}catch{return false}}
  const pressure=()=>{try{return Object.fromEntries([...readFileSync('/sys/fs/cgroup/memory.events','utf8').matchAll(/^(oom|oom_kill|high|max) (\d+)$/gm)].map(([,k,v])=>[k,Number(v)]))}catch{return null}}
  const failure=(group,pid,data)=>{
    const streams={}
    for(const [channel,text] of Object.entries(data)){
      writeFileSync(file+'.'+pid+'.'+channel+'.raw',text,{flag:'wx',mode:0o600})
      streams[channel]={bytes:Buffer.byteLength(text),sha256:hash('sha256',text)}
    }
    const raw=data.stdout+'\n'+data.stderr
    const indicators={
      missingStudioBundle:/Cannot find module [^\n]*\/dist\/server\.mjs/.test(raw),
      moduleResolution:/MODULE_NOT_FOUND|ERR_MODULE_NOT_FOUND/.test(raw),
      debuggerPort:/failed to get web_socket_remote_debugger URL/.test(raw),
      noChromium:/failed to locate chromium/i.test(raw),
      refused:/connection refused|ECONNREFUSED/i.test(raw),
      noSpace:/ENOSPC|no space left/i.test(raw),
      pathLength:/ENAMETOOLONG|path too long/i.test(raw),
      exhausted:/ENOMEM|out of memory|EMFILE/i.test(raw),
      timeout:/timed out|TimeoutError|Test timeout/i.test(raw)
    }
    emit({group,pid,streams,indicators,pressure:pressure(),shmFree:free('/dev/shm')})
  }
  const record=data=>appendFileSync(file,JSON.stringify({at:Date.now(),...data})+'\n')
  writeFileSync(file,'',{flag:'wx'})
  record({event:'observe',pid:process.pid,root})
  tracingChannel('child_process.spawn').start.subscribe(({process:p,options})=>{
    const [exe,command,task]=p.spawnargs
    if(basename(exe)==='bombadil'&&command==='browser'&&task==='test'){
      const env=k=>options.envPairs?.find(v=>v.startsWith(k+'='))?.slice(k.length+1)??options.env?.[k]
      const chrome=env('CHROME'),tmp=env('TMPDIR')
      p.once('spawn',()=>{
        const pid=p.pid,start=Date.now(),data={stdout:'',stderr:''}
        emit({group:'bombadil',pid,chromeSet:!!chrome,chromeExecutable:chrome?executable(chrome):null,chromeRevision:chrome?.match(/chromium-(\d+)/)?.[1],tmpLength:tmp?.length,tmpFree:free(tmp),shmFree:free('/dev/shm'),pressure:pressure()})
        for(const name of Object.keys(data))p[name].on('data',chunk=>{data[name]+=chunk})
        p.once('close',(status,signal)=>{
          emit({group:'bombadil',pid,status,signal,durationMs:Date.now()-start})
          if(status!==0||signal)failure('bombadil',pid,data)
        })
      })
      return
    }
    if(basename(exe)!=='pnpm'||command!=='run'||task!=='test')return
    const cwd=realpathSync(options.cwd),dir=relative(root,cwd)
    assert(!dir||dir.split('/').every(part=>/^[-a-zA-Z0-9_]+$/.test(part)))
    const subject=dir?dir+'/':''
    assert.equal(JSON.parse(readFileSync(join(cwd,'package.json'),'utf8')).scripts.test,'vitest run')
    p.once('spawn',()=>{
      const pid=p.pid
      record({event:'start',pid,subject})
      if(!subject&&basename(root)==="studio")emit({group:'studio',pid,serverExecutable:executable(join(root,'dist','server.mjs'))})
      const data={stdout:'',stderr:''}
      for(const name of Object.keys(data))p[name].on('data',chunk=>{data[name]+=chunk})
      p.once('close',(status,signal)=>{
        const raw=data.stdout+'\n'+data.stderr
        const result={event:'close',pid,subject,status,signal,output:hash('sha256',raw)}
        if(status===0&&!signal)try{result.tests=parseSuite(raw,subject)}catch{result.invalid=true}
        if((status!==0||signal)&&!subject&&basename(root)==="studio"){
          failure('studio',pid,data)
          try{result.studio=studioFailures(raw,readFileSync(join(root,"test/studio.test.vibe"),"utf8"))}catch{result.unavailable=true}
        }
        record(result)
      })
    })
  })
}

export function rounds(events,project,interval){
  const [observer,...rest]=events
  assert.equal(observer?.event,'observe')
  assert.equal(observer.root,project)
  assert(events.every(e=>e.at>=interval.start&&e.at<=interval.end))
  const active=new Map(),tests=[]
  assert(Number.isSafeInteger(observer.pid)&&observer.pid>0)
  assert(events.every((e,i)=>Number.isSafeInteger(e.pid)&&e.pid>0&&(!i||events[i-1].at<=e.at)))
  for(const event of rest){
    const {pid,subject}=event
    if(event.event==='start'){
      assert(!active.has(pid))
      active.set(pid,subject)
    }else{
      assert(event.event==='close'&&active.has(pid)&&active.get(pid)===subject)
      active.delete(pid)
      assert(/^[a-f0-9]{64}$/.test(event.output))
      assert(event.status===0&&event.signal===null&&event.tests&&event.tests.subject===subject,'Missing successful suite')
      tests.push(event.tests)
    }
  }
  assert.equal(active.size,0)
  assert.equal(new Set(tests.map(t=>t.subject)).size,tests.length)
  return {tests:tests.sort((a,b)=>a.subject.localeCompare(b.subject))}
}
if(process.env.Q02_NATIVE){
  const file=process.env.Q02_NATIVE
  delete process.env.Q02_NATIVE
  const project=resolve(process.argv[3])
  observe(file,project)
  if(process.argv[3]==="examples/order"){
    assert.equal(JSON.parse(readFileSync(join(project,"package.json"),"utf8")).scripts.check,"node scripts/checkout.ts && spec check")
    const {execFileSync}=await import("node:child_process")
    execFileSync(process.execPath,["scripts/checkout.ts"],{cwd:project,stdio:"inherit"})
  }
}

export function verifyRuns(app,kind,observed,audit){
  const {tests}=observed
  const claimed=audit.coverage.tests
  const expected=Object.keys(minimum[app]).sort()
  for(const result of claimed){
    const matches=result.suites.map(s=>s.match(/^✓ \|node\| (.+) \((\d+) tests?\)$/))
    const actual=Object.fromEntries(matches.map(([,name,n])=>[name,Number(n)]))
    for(const [name,count] of Object.entries(minimum[app][result.subject]))assert(actual[name]>=count,'Missing suite or insufficient coverage for '+name)
  }
  assert.deepEqual(claimed.map(t=>t.subject).sort(),expected,'Missing or unexpected test owner')
  const missing=claimed.filter(t=>!tests.some(s=>s.subject===t.subject))
  assert(missing.every(t=>kind==='warm'&&audit.cachedSubjects.includes(t.subject)),'Missing test execution without unchanged native receipt')
  for(const test of tests){
    assert.deepEqual(test,claimed.find(t=>t.subject===test.subject),'Observed test names or counts changed')
    const lines=test.suites.concat('Test Files '+test.suites.length+' passed ('+test.suites.length+')','Tests '+test.passed[0]+' passed ('+test.passed[0]+')')
    assert.deepEqual(parseSuite(lines.join('\n'),test.subject),test)
  }
}

const minimum={
  "examples/order": {
    "": {
      ".cache/generated/tests/gen/index.effect.test.ts": 18,
      "test/app.test.vibe": 2,
      "test/checkout-path.test.ts": 1
    }
  },
  "examples/assistant": {
    "": {
      ".cache/generated/tests/gen/assistant.effect.test.ts": 22,
      "test/assistant.test.vibe": 3
    }
  },
  "examples/dashboard": {
    "": {
      ".cache/generated/tests/gen/kernel.effect.test.ts": 2,
      ".cache/generated/tests/gen/projects.effect.test.ts": 8,
      ".cache/generated/tests/gen/tracker.effect.test.ts": 20,
      "test/notify.test.vibe": 3
    }
  },
  "examples/fullstack": {
    "": {
      ".cache/generated/tests/gen/client.effect.test.ts": 6,
      ".cache/generated/tests/gen/server.effect.test.ts": 6,
      ".cache/generated/tests/gen/system.effect.test.ts": 10,
      ".cache/generated/tests/gen/todo.effect.test.ts": 4,
      "generated/stories/stories.test.tsx": 44,
      "test/row.test.ts": 1,
      "test/app.test.vibe": 3,
      "test/journey.test.ts": 1
    }
  },
  "template": {
    "": {
      ".cache/generated/tests/gen/net.effect.test.ts": 2
    },
    "apps/app/": {
      ".cache/generated/tests/gen/app.effect.test.ts": 8,
      ".cache/generated/tests/gen/app__echo.effect.test.ts": 6,
      ".cache/generated/tests/gen/app__tally.effect.test.ts": 4,
      ".cache/generated/tests/gen/app__words.effect.test.ts": 2,
      ".cache/generated/tests/src/link.contract.test.ts": 2,
      "test/app.test.vibe": 1
    }
  },
  "packages/studio": {
    "": {
      ".cache/generated/tests/gen/components.effect.test.ts": 4,
      ".cache/generated/tests/gen/index.effect.test.ts": 8,
      ".cache/generated/tests/gen/outline.effect.test.ts": 8,
      "test/polyglot.test.ts": 11,
      "test/studio.test.vibe": 17
    }
  }
}
