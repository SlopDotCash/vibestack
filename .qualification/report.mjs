import fs from "node:fs";
import {gzipSync} from "node:zlib";
import {hash} from "node:crypto";
const dir=process.argv[2];
if(!fs.existsSync(dir)){console.log("No measurements recorded");process.exit(0)}
const names=fs.readdirSync(dir,{withFileTypes:true}).filter(e=>e.isFile()&&/^[a-z0-9._-]+\.(?:jsonl?)$/.test(e.name)).map(e=>e.name).sort();
const files=Object.fromEntries(names.map(name=>[name,fs.readFileSync(dir+"/"+name,"utf8")]));
const summary=files["result.json"]||files["incomplete.json"];
if(summary)console.log(summary);
if(!files["result.json"])for(const ext of ["stdout","stderr"]){
 const file=fs.readdirSync(dir,{withFileTypes:true}).filter(e=>e.isFile()).map(e=>e.name).filter(n=>n.endsWith("."+ext)).sort((a,b)=>fs.statSync(dir+"/"+b).mtimeMs-fs.statSync(dir+"/"+a).mtimeMs)[0];
 if(file)console.log(fs.readFileSync(dir+"/"+file,"utf8").slice(-2800));
}
const data=gzipSync(JSON.stringify(files),{level:9});
const chunks=data.toString("base64").match(/.{1,4096}/g);
console.log("Q02_SUM",process.env.APP,hash("sha256",data),chunks.length);
for(const [i,chunk] of chunks.entries())console.log("Q02_DATA",process.env.APP,i,chunk);
