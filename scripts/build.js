import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { Script } from "node:vm";
import { build } from 'esbuild';
const root=resolve(import.meta.dirname,"..");
const [html,css,kitCss,integrationCss]=await Promise.all(["src/index.html","src/style.css","shared/videogames-kit/styles/game-ui.css","shared/videogames-kit/styles/integration.css"].map(p=>readFile(join(root,p),"utf8")));
const bundle=await build({entryPoints:[join(root,'src/app.ts')],bundle:true,write:false,format:'iife',target:'es2022',minify:true});
const script=bundle.outputFiles[0].text;
new Script(script);
const output=html.replace("/* INLINE_CSS */",()=>kitCss+'\n'+integrationCss+'\n'+css).replace("// INLINE_JS",()=>script);
if(Buffer.byteLength(output)>180000)throw new Error("Budget di 180 KB superato (gioco + controlli condivisi)");
await mkdir(join(root,"dist"),{recursive:true});
await writeFile(join(root,"dist/index.html"),output,"utf8");
await mkdir(join(root,"artifacts/codex/session-20261023"),{recursive:true});
const receipt={generated_at:new Date().toISOString(),bytes:Buffer.byteLength(output),sha256:createHash("sha256").update(output,"utf8").digest("hex")};
await writeFile(join(root,"artifacts/codex/session-20261023/build.json"),JSON.stringify(receipt,null,2)+"\n","utf8");
console.log("Build standalone: "+receipt.bytes+" byte");

