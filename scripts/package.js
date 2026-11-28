import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const root=resolve(import.meta.dirname,'..');
const artifacts=join(root,'artifacts/codex/session-20261023');
const manifest=JSON.parse(await readFile(join(root,'dist/site-privacy/manifest.json'),'utf8'));
const files=[['Gioca.html','dist/index.html'],['LEGGIMI.txt','docs/LEGGIMI.txt'],['privacy.html','dist/privacy.html'],['site-privacy/manifest.json','dist/site-privacy/manifest.json'],...manifest.files.map(file=>['site-privacy/'+file.path,'dist/site-privacy/'+file.path])];
await mkdir(artifacts,{recursive:true});
const output=join(artifacts,'Il-bosco-delle-parole.zip');
const python=[
  "import json,sys,io,zipfile",
  "from pathlib import Path",
  "request=json.load(sys.stdin)",
  "root=Path(request['root']).resolve()",
  "buffer=io.BytesIO()",
  "with zipfile.ZipFile(buffer,'w',compression=zipfile.ZIP_DEFLATED) as archive:",
  " for name,relative in request['files']:",
  "  path=(root/relative).resolve()",
  "  path.relative_to(root)",
  "  if '..' in Path(name).parts or Path(name).is_absolute(): raise ValueError('Unsafe archive path')",
  "  entry=zipfile.ZipInfo(name,date_time=(2026,1,1,0,0,0))",
  "  entry.compress_type=zipfile.ZIP_DEFLATED",
  "  archive.writestr(entry,path.read_bytes())",
  "Path(request['output']).write_bytes(buffer.getvalue())"
].join('\n');
execFileSync(process.env.PYTHON_BINARY||'python',['-c',python],{input:JSON.stringify({root,output,files}),encoding:'utf8',windowsHide:true,stdio:['pipe','pipe','pipe']});
const zip=await readFile(output);
await writeFile(join(artifacts,'package.json'),JSON.stringify({generated_at:new Date().toISOString(),bytes:zip.length,sha256:createHash('sha256').update(zip).digest('hex'),files:files.map(([name])=>name)},null,2)+'\n','utf8');
console.log('Archivio pronto: '+zip.length+' byte; '+files.length+' file');
