import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const config=readFileSync(new URL('../wrangler.toml',import.meta.url),'utf8');
if(!/^name = "openwifi-smartnet-research"$/m.test(config)||config.includes('00000000-0000-0000-0000-000000000000')||config.includes('127.0.0.1')){
  console.error('Configure um D1 independente e OPENWIFI_BASE_URL da edição científica antes de publicar. Consulte README.md.');
  process.exit(1);
}
const result=spawnSync(process.execPath,['node_modules/wrangler/bin/wrangler.js','deploy'],{stdio:'inherit'});
process.exit(result.status??1);
