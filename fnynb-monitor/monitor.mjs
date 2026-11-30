process.env.NODE_USE_ENV_PROXY = process.env.NODE_USE_ENV_PROXY || '1';

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const DIR = import.meta.dirname;
const CONFIG_FILE = path.join(DIR, 'config.json');
const STATE_FILE = path.join(DIR, 'state.json');
const API = 'https://aappii.fnynb.com';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
const TIMEOUT = 20000;

function out(msg) {
  console.log(msg);
  process.exit(0);
}
function die(msg) {
  out('监控出错：' + msg);
}

function fmt(cents) {
  return (Number(cents || 0) / 100).toFixed(2);
}
function fmtTime(ts) {
  if (!ts) return '未知';
  return new Date(ts * 1000)
    .toLocaleString('zh-CN', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hour12: false,
    })
    .replace(/\//g, '-');
}

async function request(url, { method = 'GET', headers = {}, body } = {}) {
  const res = await fetch(url, {
    method,
    headers: {
      Accept: 'application/json',
      'User-Agent': UA,
      Origin: 'https://nb.fnynb.com',
      Referer: 'https://nb.fnynb.com/',
      ...headers,
    },
    body,
    signal: AbortSignal.timeout(TIMEOUT),
  });
  let json = null;
  try { json = await res.json(); } catch { /* ignore */ }
  return { status: res.status, ok: res.ok, json };
}

// ---------- 读取配置 ----------
let config;
try {
  config = JSON.parse(readFileSync(CONFIG_FILE, 'utf8'));
} catch {
  die('无法读取 config.json：文件不存在或格式错误');
}
if (!config.email || !config.password) {
  out('未配置账号');
}

// ---------- 登录 ----------
let token;
try {
  const body = new URLSearchParams({ email: String(config.email).trim(), password: String(config.password) });
  const r = await request(API + '/api/v1/verify/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  if (!r.ok) {
    const msg = r.json?.message || `HTTP ${r.status}`;
    if (String(msg).includes('邮箱或密码错误')) {
      out('监控出错：邮箱或密码错误，请检查 fnynb-monitor/config.json 中的账号密码');
    }
    die(String(msg));
  }
  token = r.json?.data?.auth_data || r.json?.data?.token;
  if (!token) die('登录成功但未返回凭证');
} catch (e) {
  die('登录失败：' + (e?.cause?.message || e.message));
}

// ---------- 查询剩余佣金 ----------
let commission;
try {
  const r = await request(API + '/api/v1/person/info', { headers: { Authorization: token } });
  if (!r.ok) die(`查询用户信息失败 HTTP ${r.status}` + (r.json?.message ? `：${r.json.message}` : ''));
  commission = Math.round(Number(r.json?.data?.commission_balance) || 0);
} catch (e) {
  die('查询佣金失败：' + (e?.cause?.message || e.message));
}

// ---------- 查询佣金明细 ----------
let records = [];
try {
  const r = await request(API + '/api/v1/person/invite/details', { headers: { Authorization: token } });
  if (r.ok) {
    const d = r.json?.data;
    records = Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : [];
    records = records
      .map((x) => ({
        created_at: Number(x.created_at) || 0,
        order_amount: Number(x.order_amount ?? x.trade_amount ?? 0),
        get_amount: Number(x.get_amount ?? x.commission ?? 0),
      }))
      .sort((a, b) => b.created_at - a.created_at);
  }
} catch { /* 明细失败不影响主流程 */ }

// ---------- 与上次记录对比 ----------
let state = null;
try {
  if (existsSync(STATE_FILE)) state = JSON.parse(readFileSync(STATE_FILE, 'utf8'));
} catch { state = null; }

const now = Date.now();
const latestTs = records[0]?.created_at || 0;

function saveState(balance, recordTs) {
  writeFileSync(STATE_FILE, JSON.stringify({
    commission_balance: balance,
    last_record_created_at: recordTs,
    checked_at: now,
  }, null, 2));
}

if (!state || typeof state.commission_balance !== 'number') {
  saveState(commission, latestTs);
  out(`已记录基线：剩余佣金 ¥${fmt(commission)}`);
}

if (commission === state.commission_balance) {
  saveState(commission, Math.max(latestTs, state.last_record_created_at || 0));
  out(`无变动：剩余佣金 ¥${fmt(commission)}`);
}

const delta = commission - state.commission_balance;
const sign = delta >= 0 ? '+' : '-';
const newRecords = records.filter((r) => r.created_at > (state.last_record_created_at || 0));
const shown = newRecords.length ? newRecords : records.slice(0, 1);
const details = shown
  .map((r) => `交易金额 ¥${fmt(r.order_amount)}，佣金 ¥${fmt(r.get_amount)}，发放时间 ${fmtTime(r.created_at)}`)
  .join('；');

saveState(commission, Math.max(latestTs, state.last_record_created_at || 0));
out(`佣金变动：剩余佣金 ¥${fmt(state.commission_balance)} → ¥${fmt(commission)}（${sign}¥${fmt(Math.abs(delta))}）` + (details ? `，${details}` : ''));
