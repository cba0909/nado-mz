// 하나뿐인 저장소(Cloudflare Durable Object). GenRank 저장분과 도장 수를 적어 둔다.
// 기기는 서버가 만든 임의의 번호로만 구분한다. 이름, 연락처, IP는 적지 않는다.
import { SNAPSHOT } from './snapshot.js';
import { QUESTIONS, fetchAll, thisWeek } from './genrank.js';

const HOUR = 3_600_000;
const ASKED = Object.keys(QUESTIONS).join(',');
const json = (v, status = 200) => Response.json(v, { status });

export class Book {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.sql = ctx.storage.sql; this.busy = null;
    for (const q of [
      'CREATE TABLE IF NOT EXISTS snap (q TEXT, week TEXT, body TEXT, PRIMARY KEY (q, week))',
      'CREATE TABLE IF NOT EXISTS mark (hw TEXT, device TEXT, grade INTEGER, at INTEGER, PRIMARY KEY (hw, device))',
      'CREATE TABLE IF NOT EXISTS vote (hw TEXT, device TEXT, v TEXT, PRIMARY KEY (hw, device))',
      'CREATE TABLE IF NOT EXISTS seen (device TEXT PRIMARY KEY, at INTEGER)',
      'CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)',
    ]) this.sql.exec(q);
  }

  rows(q, ...b) { return this.sql.exec(q, ...b).toArray(); }
  meta(k) { return this.rows('SELECT v FROM meta WHERE k = ?', k)[0]?.v ?? null; }
  setMeta(k, v) { this.sql.exec('INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v', k, String(v)); }

  /** 질문마다 가장 최근 저장분. 하나도 없으면 함께 올린 12월 20일 주 자료. 지난주 것도 있으면 새로 나온 이름을 붙인다. */
  latest() {
    const out = {};
    for (const q of Object.keys(QUESTIONS)) {
      const [now, was] = this.rows('SELECT body FROM snap WHERE q = ? ORDER BY week DESC LIMIT 2', q).map((r) => JSON.parse(r.body));
      out[q] = now ?? SNAPSHOT[q];
      if (was) { const old = new Set([...was.items, ...(was.rest ?? [])].map((x) => x.name)); out[q].fresh = { since: was.week, items: now.items.filter((x) => !old.has(x.name)).slice(0, 6) }; }
    }
    return out;
  }

  /** 이번 주 자료가 없고, 마지막으로 시도한 지 12시간이 지났을 때만 부른다. 읽는 질문이 바뀌었으면 기다리지 않고 한 번 부른다. */
  due(now = Date.now()) {
    if (!this.env.GENRANK_API_KEY || this.busy) return false;
    const week = thisWeek(now);
    if (Object.values(this.latest()).every((d) => d.complete && d.rest && d.week >= week)) return false;
    return this.meta('asked') !== ASKED || now - Number(this.meta('tried') ?? 0) > 12 * HOUR;
  }

  refresh(now = Date.now()) {
    this.setMeta('tried', now); this.setMeta('asked', ASKED);
    this.busy = fetchAll(this.env.GENRANK_API_KEY, { fetcher: this.env.FETCHER ?? fetch, now }).then((got) => {
      for (const [q, d] of Object.entries(got)) {
        this.sql.exec('INSERT INTO snap (q, week, body) VALUES (?, ?, ?) ON CONFLICT (q, week) DO UPDATE SET body = excluded.body', q, d.week, JSON.stringify(d));
        this.sql.exec('DELETE FROM snap WHERE q = ? AND week NOT IN (SELECT week FROM snap WHERE q = ? ORDER BY week DESC LIMIT 26)', q, q);
      }
      this.setMeta('error', '');
      return true;
    }).catch((e) => { this.setMeta('error', String(e.message).slice(0, 80)); console.log('GenRank 읽기 실패:', e.message); return false; })
      .finally(() => { this.busy = null; });
    return this.busy;
  }

  counts(hw) {
    const g = [0, 0, 0, 0];
    for (const r of this.rows('SELECT grade, COUNT(*) AS n FROM mark WHERE hw = ? GROUP BY grade', hw)) g[r.grade] = r.n;
    const v = Object.fromEntries(this.rows('SELECT v, COUNT(*) AS n FROM vote WHERE hw = ? GROUP BY v', hw).map((r) => [r.v, r.n]));
    return { done: g.reduce((a, b) => a + b, 0), best: g[3], yes: v.yes ?? 0, no: v.no ?? 0 };
  }

  async fetch(req) {
    const m = await req.json();
    switch (m.op) {
      case 'data': {
        if (this.due()) this.ctx.waitUntil(this.refresh());
        return json(this.latest());
      }
      case 'refresh': return json({ ran: this.due() ? await this.refresh() : null });
      case 'week': {
        const r = this.rows('SELECT body FROM snap WHERE q = ? AND week = ?', m.q, m.week)[0];
        return json(r ? JSON.parse(r.body) : null);
      }
      case 'hw': return json({ ...this.counts(m.hw), mine: this.rows('SELECT grade FROM mark WHERE hw = ? AND device = ?', m.hw, m.device ?? '')[0]?.grade ?? null, myVote: this.rows('SELECT v FROM vote WHERE hw = ? AND device = ?', m.hw, m.device ?? '')[0]?.v ?? null });
      // 같은 기기가 다시 누르면 줄이 늘지 않고 도장과 찍은 날만 바뀐다.
      case 'mark': this.sql.exec('INSERT INTO mark (hw, device, grade, at) VALUES (?, ?, ?, ?) ON CONFLICT (hw, device) DO UPDATE SET grade = excluded.grade, at = excluded.at', m.hw, m.device, m.grade, Date.now()); return json(this.counts(m.hw));
      case 'vote': this.sql.exec('INSERT INTO vote (hw, device, v) VALUES (?, ?, ?) ON CONFLICT (hw, device) DO UPDATE SET v = excluded.v', m.hw, m.device, m.v); return json(this.counts(m.hw));
      case 'seen': this.sql.exec('INSERT INTO seen (device, at) VALUES (?, ?) ON CONFLICT (device) DO NOTHING', m.device, Date.now()); return json({ ok: true });
      case 'mine': return json(this.rows('SELECT hw, grade, at FROM mark WHERE device = ?', m.device));
      case 'stats': return json({
        got: this.rows('SELECT COUNT(*) AS n FROM seen')[0].n,
        did: this.rows('SELECT COUNT(DISTINCT device) AS n FROM mark')[0].n,
        stamps: this.rows('SELECT COUNT(*) AS n FROM mark')[0].n,
        weeks: Object.fromEntries(Object.entries(this.latest()).map(([q, d]) => [q, d.week])),
        genrankOk: !this.meta('error'),
      });
      default: return json({ error: 'op' }, 400);
    }
  }
}
