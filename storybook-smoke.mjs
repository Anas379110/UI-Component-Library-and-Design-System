import assert from 'node:assert/strict';

const base=new URL(process.argv[2]??'http://127.0.0.1:8765/');
const storyNames=['controls','library','patterns','queue','resources','review','status','validation'];
const ids=storyNames.flatMap(name=>['english','arabic'].map(lang=>`field-ui-${name}--${lang}`));
ids.push('field-ui-library--dark');

async function get(relative, type){
  const url=new URL(relative,base);
  assert.equal(url.origin,base.origin,`Unexpected external asset ${url}`);
  const response=await fetch(url,{signal:AbortSignal.timeout(8000)});
  assert.equal(response.status,200,`${url.pathname}: HTTP ${response.status}`);
  assert.match(response.headers.get('content-type')??'',type,`${url.pathname}: content type`);
  return response;
}

const index=await (await get('./index.json',/application\/json/i)).json();
for(const id of ids)assert.equal(index.entries?.[id]?.type,'story',`Missing Storybook story: ${id}`);
const frame=await (await get(`./iframe.html?id=${ids[0]}&viewMode=story`,/text\/html/i)).text();
assert.match(frame,/<div\b[^>]*\bid=["']storybook-root["']/i,'Storybook frame root missing');
const assets=[...new Set([...frame.matchAll(/(?:src|href)=["'](\.\/assets\/[^"']+\.(?:js|css))["']/g)].map(m=>m[1]))];
assert.ok(assets.some(p=>p.endsWith('.js')),'Frame JavaScript assets missing');
assert.ok(assets.some(p=>p.endsWith('.css')),'Frame CSS assets missing');
await Promise.all(assets.map(async p=>{
  const response=await get(p,p.endsWith('.css')?/text\/css/i:/(?:javascript|ecmascript)/i);
  assert.ok((await response.arrayBuffer()).byteLength>0,`${p}: empty asset`);
}));
console.log(`Storybook HTTP smoke passed: ${ids.length} named stories, frame root, ${assets.length} nonempty JS/CSS assets.`);
