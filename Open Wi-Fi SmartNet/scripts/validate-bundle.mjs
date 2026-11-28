import assert from 'node:assert/strict';
import vm from 'node:vm';
import worker from '../.qa/build/research-worker.js';
for(const path of ['/admin','/portal']){
 const response=await worker.fetch(new Request('https://research.invalid'+path),{},{});
 const html=await response.text();
 for(const [,code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)){
  new vm.Script(code);
  assert(!code.includes('__name('),'Bundler helper leaked into standalone browser script: '+path);
 }
}
console.log('Compiled panel and portal inline scripts are valid and contain no external __name helper.');
