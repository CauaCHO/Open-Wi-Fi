import assert from 'node:assert/strict';
import vm from 'node:vm';
import worker,{researchRouteAllowed} from '../src/research-worker.js';
import {researchPanel} from '../src/research-panel.js';
const html=researchPanel();
for(const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(match[1]);
for(const id of ['clockTime','userName','logout','language','themeToggle','tab-home','tab-topology','tab-internet','tab-local','tab-management'])assert(html.includes('id="'+id+'"'));
for(const path of ['/api/payments/create','/api/mercadopago/webhook','/api/admin/dashboard','/api/admin/connections/MP_ACCESS_TOKEN','/portal']){
  assert.equal(researchRouteAllowed(path,'POST'),false);
  assert.equal((await worker.fetch(new Request('https://research.invalid'+path),{},{})).status,404);
}
for(const path of ['/api/admin/routers','/api/admin/ui-preferences','/api/admin/smartnet/routers/test/overview'])assert.equal((await worker.fetch(new Request('https://research.invalid'+path),{},{})).status,401);
assert.equal((await worker.fetch(new Request('https://research.invalid/health'),{},{})).status,503);
const healthy=await worker.fetch(new Request('https://research.invalid/health'),{DB:{prepare:()=>({first:async()=>({ok:1})})}},{});
assert.equal(healthy.status,200);assert.equal((await healthy.json()).edition,'research');
console.log('Research panel inline syntax, shell, route isolation, authentication and health checks passed.');
