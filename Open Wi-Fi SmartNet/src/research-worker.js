import core from './index.js';
import { researchPanel } from './research-panel.js';
import { researchPortal } from './research-portal.js';
import { researchAccess } from './research-access.js';

export const RESEARCH_VERSION = '0.2.0-research';
const json = (value, status = 200) => new Response(JSON.stringify(value), {status, headers: {'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});
// Only research/network routes are reachable. The historical core remains
// compatible, but billing and commercial configuration have no public routes here.
export function researchRouteAllowed(path, method) {
  const routes = [
    [/^\/api\/admin\/(me|routers|smartnet\/ping)$/, ['GET']],
    [/^\/api\/admin\/(login|logout)$/, ['POST']],
    [/^\/api\/admin\/ui-preferences$/, ['GET','PUT']],
    [/^\/api\/admin\/routers\/[^/]+\/(hosts|telemetry)$/, ['GET']],
    [/^\/api\/admin\/routers\/[^/]+\/preset$/, ['PUT']],
    [/^\/api\/admin\/smartnet\/routers\/[^/]+\/overview$/, ['GET']],
    [/^\/api\/admin\/smartnet\/routers\/[^/]+\/(policy|cluster|management)$/, ['PUT']],
    [/^\/api\/admin\/smartnet\/routers\/[^/]+\/(qoe|verify|rollback)$/, ['POST']],
    [/^\/api\/admin\/smartnet\/site$/, ['GET']],
    [/^\/api\/admin\/smartnet\/(aps|experiments)$/, ['POST']],
    [/^\/api\/admin\/smartnet\/aps\/[^/]+\/management$/, ['PUT']],
    [/^\/api\/admin\/smartnet\/incidents\/[^/]+$/, ['PUT']],
    [/^\/api\/admin\/speed-test\/download$/, ['GET']],
    [/^\/api\/admin\/speed-test\/upload$/, ['POST']],
    [/^\/api\/admin\/accounts(?:\/[^/]+)?$/, ['GET','POST','PUT','DELETE']],
    [/^\/api\/admin\/audit$/, ['GET']],
    [/^\/api\/admin\/routers\/enrollment$/, ['POST']],
    [/^\/api\/admin\/routers\/[^/]+\/disable$/, ['POST']],
    [/^\/api\/admin\/routers\/[^/]+$/, ['DELETE']],
    [/^\/api\/router\/(enroll|install-status|poll|ack)$/, ['POST']],
    [/^\/api\/router\/(agent\.rsc|installer\.rsc|login\.html)$/, ['GET']],
  ];
  return routes.some(([pattern, methods]) => methods.includes(method) && pattern.test(path));
}

export default {
  scheduled: core.scheduled,
  async fetch(request, env, ctx) {
    const {pathname:path} = new URL(request.url);
    if(path.startsWith('/api/research/')){
      try{return await researchAccess(request,env)}catch{return json({ok:false,error:'service_unavailable'},503)}
    }
    if(request.method==='GET'&&path==='/portal')return new Response(researchPortal(),{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','referrer-policy':'no-referrer'}});
    if(path==='/api/admin/routers/enrollment'&&request.method==='POST'){
      let b;try{b=await request.clone().json()}catch{return json({ok:false,error:'invalid_json'},400)}
      if(!['agent','hotspot'].includes(b.installMode))return json({ok:false,error:'use_existing_hotspot'},400);
    }
    if (request.method === 'GET' && ['/', '/admin'].includes(path)) {
      return new Response(researchPanel(), {headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'same-origin'}});
    }
    if (request.method === 'GET' && path === '/health') {
      try {
        const row = await env.DB.prepare('SELECT 1 AS ok').first();
        return json({ok:row?.ok === 1, service:'Open Wi-Fi SmartNet',edition:'research',version:RESEARCH_VERSION,time:new Date().toISOString()}, row?.ok === 1 ? 200 : 503);
      } catch { return json({ok:false,service:'Open Wi-Fi SmartNet',edition:'research',version:RESEARCH_VERSION,error:'database_unavailable'},503); }
    }
    if (request.method === 'GET' && ['/favicon.svg','/assets/logo.svg'].includes(path)) return core.fetch(request,env,ctx);
    if (!researchRouteAllowed(path,request.method)) return json({ok:false,error:'not_available_in_research_edition'},404);
    const response=await core.fetch(request,env,ctx);
    if(path==='/api/router/poll'&&response.ok){
      const data=await response.json();
      // Free research grants are delivered only to their assigned gateway.
      const rows=await env.DB.prepare('SELECT mac FROM research_free_sessions WHERE site_id=? AND router_id=? AND expires_at>?').bind(env.OPENWIFI_SITE_ID||'openwifi-main',data.routerId,Date.now()).all();
      const allowed=new Set(rows.results.map(r=>r.mac));
      data.access=(data.access||[]).filter(r=>allowed.has(r.mac));
      return json(data);
    }
    return response;
  }
};
