// 上線前檢查：文章欄位、機密、個人資訊
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' });
const files = git('ls-files', '-z', '--cached', '--others', '--exclude-standard').split('\0').filter((f) => f && existsSync(f));
const errors = [];
const rules = [
  ['疑似 Email', /[\w.+-]+@[\w-]+\.[a-z]{2,}(?:\.[a-z]{2,})*/i],
  ['疑似手機號碼', /(?<![\d.])09\d{2}[- ]?\d{3}[- ]?\d{3}(?![\d.])/],
  ['疑似身分證字號', /\b[A-Z][12]\d{8}\b/],
  ['疑似私鑰', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['疑似 AWS 金鑰', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['疑似 GitHub token', /\b(?:gh[pousr]_\w{30,}|github_pat_\w{30,})/],
  ['疑似密碼設定', /(?:password|passwd|secret|token|密碼)\s*[:=：]\s*["']?[^\s"'{$<]{6,}/i],
];
// 不想出現的字（例如名字、生日）放在 GitHub Secret「PRIVATE_WORDS」，用逗號分隔，不要寫進檔案
const words = (process.env.PRIVATE_WORDS || '').split(',').map((w) => w.trim().toLowerCase()).filter(Boolean);
for (const f of files) {
  if (/(^|\/)\.env|\.(pem|key|pfx|pkt)$/i.test(f)) errors.push(`${f}：這種檔案不能上傳`);
  if (words.some((w) => f.toLowerCase().includes(w))) errors.push('有檔名含有不想公開的字');
  if (f === 'package-lock.json' || /\.(png|jpe?g|webp|gif|ico|mp4)$/i.test(f)) continue;
  readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    if (f !== 'scripts/check.mjs') for (const [name, re] of rules) if (re.test(line)) errors.push(`${f}:${i + 1}：${name}`);
    if (words.some((w) => line.toLowerCase().includes(w))) errors.push(`${f}:${i + 1}：含有不想公開的字`);
  });
}
const need = { projects: ['title', 'summary', 'order'], journey: ['title', 'summary', 'order', 'learned', 'gained'], notes: ['title', 'summary', 'order', 'topic'] };
for (const f of files.filter((f) => /^content\/.+\.md$/.test(f) && !/\/_/.test(f))) {
  const text = readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
  const head = text.match(/^---\n([\s\S]*?)\n---/)?.[1];
  if (!head) { errors.push(`${f}：開頭少了 --- 欄位區`); continue; }
  for (const k of need[f.split('/')[1]] || ['title']) if (!new RegExp(`^${k}:\\s*\\S`, 'm').test(head)) errors.push(`${f}：少了 ${k}`);
  if (f.split('/').length === 3 && !/^[a-z0-9-]+\.md$/.test(f.split('/')[2])) errors.push(`${f}：檔名請用小寫英文、數字和連字號`);
  if (text.includes('<!--')) errors.push(`${f}：有隱藏註解，別人看得到原始碼，請移到 待補.md`);
  for (const [, src] of text.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)) if (!/^https?:/.test(src) && !existsSync(resolve(dirname(f), src))) errors.push(`${f}：找不到圖片 ${src}`);
}
// 提交紀錄也會公開，作者信箱必須是 GitHub 的隱藏信箱
let log = '';
try { log = git('log', '--format=%ae%n%ce'); } catch { /* 還沒有任何提交 */ }
if (log.split('\n').some((e) => e && !/(@users\.noreply\.github\.com|^noreply@github\.com)$/.test(e))) errors.push('提交紀錄裡有真實信箱，請先改用 GitHub 的 noreply 信箱');
if (errors.length) { console.error(`檢查沒過，共 ${errors.length} 項：\n- ` + [...new Set(errors)].join('\n- ')); process.exit(1); }
console.log(`檢查通過：${files.length} 個檔案`);
