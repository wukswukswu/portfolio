// 檢查建置後的網站，站內連結與圖片都要存在
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
const base = (process.env.BASE_PATH || '/').replace(/\/$/, '');
const pages = readdirSync('dist', { recursive: true }).map(String).filter((f) => f.endsWith('.html'));
const bad = [];
let n = 0;
for (const p of pages) for (const [, raw] of readFileSync(join('dist', p), 'utf8').matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
  if (raw.startsWith('//')) continue;
  n++;
  if (base && raw !== base && !raw.startsWith(base + '/')) { bad.push(`${p}：${raw} 少了網站路徑 ${base}`); continue; }
  const t = join('dist', decodeURI(raw.slice(base.length)));
  if (!(existsSync(t) && (statSync(t).isFile() || existsSync(join(t, 'index.html'))))) bad.push(`${p}：${raw} 不存在`);
}
if (bad.length) { console.error('有斷掉的連結：\n- ' + bad.join('\n- ')); process.exit(1); }
console.log(`連結正常：${pages.length} 頁、${n} 個站內連結`);
