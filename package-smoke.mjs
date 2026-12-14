import {mkdtemp, readFile, mkdir, symlink, writeFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const workspace=await mkdtemp(join(tmpdir(),'field-ui-consumer-'));
function run(cmd,args,cwd){return execFileSync(cmd,args,{cwd,encoding:'utf8'});}
try{
  const manifest=JSON.parse(await readFile('package.json','utf8'));
  assert.equal(manifest.private,true,'Development package should remain private');
  const [pack]=JSON.parse(run('npm',['pack','--offline','--ignore-scripts','--json','--pack-destination',workspace],process.cwd()));
  const packed=new Set(pack.files.map(x=>x.path));
  for(const name of ['package.json','dist/index.js','dist/index.d.ts','dist/theme.css'])assert.ok(packed.has(name),`Package missing ${name}`);
  // npm always includes a root README when one is present in the source tree.
  const unexpected=[...packed].filter(name=>name!=='package.json'&&name!=='README.md'&&!name.startsWith('dist/'));
  assert.deepEqual(unexpected,[],'Tarball contains unexpected files');
  const modules=join(workspace,'node_modules'), installed=join(modules,manifest.name);
  await mkdir(installed,{recursive:true});
  run('tar',['-xzf',join(workspace,pack.filename),'--strip-components=1','-C',installed],workspace);
  for(const name of ['react','react-dom','@types','csstype'])await symlink(resolve('node_modules',name),join(modules,name),'dir');
  await writeFile(join(workspace,'import.mjs'),`
    import React from 'react';
    import {renderToStaticMarkup} from 'react-dom/server';
    import * as library from ${JSON.stringify(manifest.name)};
    import assert from 'node:assert/strict';
    import {readFile} from 'node:fs/promises';
    assert.equal(Object.keys(library).length,61);
    const html=renderToStaticMarkup(React.createElement(library.Theme,{mode:'dark',dir:'rtl',lang:'ar'},React.createElement(library.ToggleButton,{pressed:false,onToggle:()=>{}},'مراجعة')));
    assert.match(html,/dir="rtl" lang="ar"/);
    assert.match(html,/aria-pressed="false"/);
    const css=await readFile(new URL(import.meta.resolve(${JSON.stringify(`${manifest.name}/theme.css`)})),'utf8');
    assert.match(css,/fu-toggle-button/);
  `);
  run(process.execPath,['import.mjs'],workspace);
  await writeFile(join(workspace,'types.mts'),`
    import {CountedTextArea,QuoteBlock,ToggleButton} from ${JSON.stringify(manifest.name)};
    import {createElement} from 'react';
    export const note=createElement(CountedTextArea,{label:'Note',value:'Hi',maxLength:10,formatCount:(n,max)=>n+'/'+max,onChange:()=>{}});
    export const quote=createElement(QuoteBlock,{source:'Guide',children:'Example'});
    export const toggle=createElement(ToggleButton,{pressed:false,onToggle:()=>{},children:'Pin'});
  `);
  run(process.execPath,[resolve('node_modules/typescript/bin/tsc'),'--noEmit','--strict','--module','NodeNext','--moduleResolution','NodeNext','--target','ES2022','types.mts'],workspace);
  // Build a production consumer against the packed package, not the source tree.
  // QuoteBlock has a distinct class in the JS implementation, so its absence
  // in the emitted JS verifies that this unused component was eliminated.
  await writeFile(join(workspace,'index.html'), '<div id="app"></div><script type="module" src="/consumer.js"></script>');
  await writeFile(join(workspace,'consumer.js'), `
    import React from 'react';
    import {createRoot} from 'react-dom/client';
    import {Theme, ToggleButton} from ${JSON.stringify(manifest.name)};
    import ${JSON.stringify(`${manifest.name}/theme.css`)};
    createRoot(document.getElementById('app')).render(React.createElement(Theme,{mode:'dark',dir:'rtl',lang:'ar'},React.createElement(ToggleButton,{pressed:true,onToggle:()=>{}},'مراجعة')));
  `);
  const {build}=await import('vite');
  const buildOutput=await build({root:workspace,configFile:false,logLevel:'silent',build:{write:false,minify:false}});
  const assets=Array.isArray(buildOutput)?buildOutput.flatMap(result=>result.output):buildOutput.output;
  const scripts=assets.filter(asset=>asset.type==='chunk').map(asset=>asset.code).join('\n');
  assert.match(scripts,/fu-toggle-button/,'The imported component should remain in the production bundle');
  assert.doesNotMatch(scripts,/fu-quote/,'An unused component should be eliminated from the production JavaScript');
  assert.ok(assets.some(asset=>asset.type==='asset'&&asset.fileName.endsWith('.css')&&String(asset.source).includes('.fu-toggle-button')),'Explicit CSS import should survive the production build');
  console.log('Local tarball smoke passed: 61 named exports, SSR, types, CSS, and production tree-shaking. No publication.');
}finally{await rm(workspace,{recursive:true,force:true});}
