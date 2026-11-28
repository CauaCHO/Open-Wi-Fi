export const TERMS_VERSION='research-free-1';
export const TERMS='O acesso é gratuito e temporário. Use a rede de forma responsável, sem atividades ilícitas ou tentativas de acesso a equipamentos de terceiros. Para operar o acesso, registramos o identificador de rede do aparelho (MAC), IP local, gateway, horário e versão do aceite. Não é necessário fornecer nome, e-mail ou pagamento. O aceite de uso da rede não autoriza, por si só, participação em pesquisa ou coleta adicional de dados pessoais. A disponibilidade e o desempenho da conexão podem variar. Para dúvidas ou remoção de registros, procure o responsável local pela rede.';
const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...headers}});
const site=env=>env.OPENWIFI_SITE_ID||'openwifi-main';
const hash=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,'0')).join('');
const cookieToken=request=>(request.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('ow_research='))?.slice(12)||'';
async function currentHost(env,mac,ip){return env.DB.prepare(`SELECT h.mac,h.ip,h.last_router_id,r.last_seen_at FROM router_hosts h JOIN router_devices r ON r.id=h.last_router_id AND r.site_id=h.site_id WHERE h.site_id=? AND h.mac=? AND h.ip=? AND h.last_seen_at>=? AND r.enabled=1 AND r.last_seen_at>=?`).bind(site(env),mac,ip,Date.now()-Number(env.ROUTER_HOST_TOUCH_MS||1800000)-60000,Date.now()-Number(env.ROUTER_OFFLINE_AFTER_MS||90000)).first()}
async function session(env,token){if(!/^[a-f0-9]{64}$/.test(token))return null;return env.DB.prepare(`SELECT s.*,g.status,g.ends_at FROM research_free_sessions s JOIN access_grants g ON g.id=s.grant_id AND g.site_id=s.site_id WHERE s.site_id=? AND s.token_hash=?`).bind(site(env),await hash(token)).first()}
function state(row){return row&&row.status==='active'&&row.ends_at>Date.now()?{ok:true,state:'authorized',expiresAt:row.ends_at,routerConfirmation:false}:{ok:true,state:row?.status==='revoked'?'revoked':'expired'};}
export async function researchAccess(request,env){
 const path=new URL(request.url).pathname;
 if(path==='/api/research/portal'&&request.method==='GET')return json({ok:true,terms:TERMS,termsVersion:TERMS_VERSION,sessionHours:Math.min(24,Math.max(1,Number(env.RESEARCH_SESSION_HOURS)||4))});
 if(path==='/api/research/session'&&request.method==='GET'){const row=await session(env,cookieToken(request)),q=new URL(request.url).searchParams;const mac=(q.get('mac')||'').toUpperCase();if(!row||row.mac!==mac||!await currentHost(env,mac,q.get('ip')||''))return json({ok:true,state:'expired'});return json(state(row));}
 if(path!=='/api/research/accept'||request.method!=='POST')return json({ok:false,error:'not_found'},404);
 if(request.headers.get('origin')!==new URL(request.url).origin)return json({ok:false,error:'invalid_origin'},403);
 if(!request.headers.get('content-type')?.includes('application/json'))return json({ok:false,error:'invalid_json'},400);
 const reader=request.body?.getReader();let raw='',size=0;const decoder=new TextDecoder();if(reader){while(true){const chunk=await reader.read();if(chunk.done)break;size+=chunk.value.byteLength;if(size>4096){await reader.cancel();return json({ok:false,error:'request_too_large'},413)}raw+=decoder.decode(chunk.value,{stream:true})}raw+=decoder.decode();}
 let b;try{b=JSON.parse(raw)}catch{return json({ok:false,error:'invalid_json'},400)}
 if(b.accepted!==true||b.termsVersion!==TERMS_VERSION)return json({ok:false,error:'terms_required'},428);
 const mac=String(b.mac||'').toUpperCase(),ip=String(b.ip||'');
 if(!/^([0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(mac)||!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)||ip.split('.').some(n=>Number(n)>255))return json({ok:false,error:'connect_to_wifi'},400);
 const host=await currentHost(env,mac,ip);if(!host)return json({ok:false,error:'device_not_seen_by_router'},403);
 const prior=await env.DB.prepare(`SELECT s.*,g.status,g.ends_at FROM research_free_sessions s JOIN access_grants g ON g.id=s.grant_id WHERE s.site_id=? AND s.mac=?`).bind(site(env),mac).first();
 if(prior?.status==='revoked')return json({ok:false,error:'access_revoked'},403);
 const saved=await session(env,cookieToken(request));if(saved?.mac===mac&&saved.router_id===host.last_router_id&&saved.ends_at>Date.now()&&saved.status==='active')return json(state(saved));
 const now=Date.now(),expires=prior?.ends_at>now?prior.ends_at:now+Math.min(24,Math.max(1,Number(env.RESEARCH_SESSION_HOURS)||4))*3600000;
 const token=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');
 // Device IDs come only from the server, never from browser localStorage.
 const mapping=await env.DB.prepare('SELECT device_id FROM device_macs WHERE site_id=? AND mac=?').bind(site(env),mac).first();
 const device=mapping?.device_id||'research-'+await hash(site(env)+':'+mac),grant='free-'+device;
 const bind=(sql,...values)=>env.DB.prepare(sql).bind(...values);
 await env.DB.batch([
  bind('INSERT INTO devices(id,site_id,created_at,updated_at) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET updated_at=excluded.updated_at',device,site(env),now,now),
  bind('INSERT INTO device_macs(site_id,mac,device_id,first_seen_at,last_seen_at) VALUES(?,?,?,?,?) ON CONFLICT(site_id,mac) DO UPDATE SET last_seen_at=excluded.last_seen_at',site(env),mac,device,now,now),
  bind(`INSERT INTO access_grants(id,site_id,device_id,starts_at,ends_at,status,created_at,updated_at,grant_source,grant_label) VALUES(?,?,?,?,?,'active',?,?,'research_free','Acesso gratuito com aceite') ON CONFLICT(id) DO UPDATE SET starts_at=CASE WHEN access_grants.ends_at<=excluded.starts_at THEN excluded.starts_at ELSE access_grants.starts_at END,ends_at=MAX(access_grants.ends_at,excluded.ends_at),status='active',updated_at=excluded.updated_at WHERE access_grants.status!='revoked'`,grant,site(env),device,now,expires,now,now),
  bind(`INSERT INTO research_free_sessions(site_id,mac,router_id,device_id,grant_id,token_hash,terms_version,accepted_at,expires_at) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(site_id,mac) DO UPDATE SET router_id=excluded.router_id,token_hash=excluded.token_hash,terms_version=excluded.terms_version,accepted_at=excluded.accepted_at,expires_at=excluded.expires_at`,site(env),mac,host.last_router_id,device,grant,await hash(token),TERMS_VERSION,now,expires)
 ]);
 const actual=await session(env,token);
 return json(state(actual),200,{'set-cookie':`ow_research=${token}; Path=/api/research; HttpOnly; Secure; SameSite=Strict; Max-Age=${Math.max(0,Math.floor((expires-now)/1000))}`});
}
