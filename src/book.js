// 하나뿐인 저장소(Cloudflare Durable Object). GenRank 저장분과 도장 수를 적어 둔다.
// 기기는 서버가 만든 임의의 번호로만 구분한다. 이름, 연락처, IP는 적지 않는다.
import { SNAPSHOT } from './snapshot.js';
import { QUESTIONS, fetchAll, thisWeek } from './genrank.js';
import { HOMEWORK } from './homework.js';
import { lookUp } from './pick.js';
import { KEEP, newToken } from './letter.js';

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
      // came: 유행의 이름이 GenRank 자료에 처음 나온 주. ahead: 그 기기가 숙제를 처음 한 때(다시 찍어도 바뀌지 않는다).
      'CREATE TABLE IF NOT EXISTS came (hw TEXT PRIMARY KEY, week TEXT)',
      'CREATE TABLE IF NOT EXISTS ahead (hw TEXT, device TEXT, at INTEGER, PRIMARY KEY (hw, device))',
      // 검사지: 어른이 보낸 숙제 한 장과, 아이가 돌려보낸 도장·한마디·다음 숙제
      'CREATE TABLE IF NOT EXISTS letter (t TEXT PRIMARY KEY, hw TEXT, device TEXT, at INTEGER, grade INTEGER, word INTEGER, next TEXT, done INTEGER)',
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
      this.rollCall();
      this.setMeta('error', '');
      return true;
    }).catch((e) => { this.setMeta('error', String(e.message).slice(0, 80)); console.log('GenRank 읽기 실패:', e.message); return false; })
      .finally(() => { this.busy = null; });
    return this.busy;
  }

  /** 출석 확인: 새로 받은 자료에 유행의 이름이 나왔으면 그 주를 적어 둔다. 한번 적은 주는 바꾸지 않는다. */
  rollCall() {
    const data = this.latest();
    for (const h of HOMEWORK) { const l = lookUp(h, data); const at = l?.top ? l.week : l?.elsewhere ? data[l.elsewhere.q].week : null; if (at) this.sql.exec('INSERT INTO came (hw, week) VALUES (?, ?) ON CONFLICT (hw) DO NOTHING', h.slug, at); }
  }

  counts(hw) {
    const g = [0, 0, 0, 0];
    for (const r of this.rows('SELECT grade, COUNT(*) AS n FROM mark WHERE hw = ? GROUP BY grade', hw)) g[r.grade] = r.n;
    const v = Object.fromEntries(this.rows('SELECT v, COUNT(*) AS n FROM vote WHERE hw = ? GROUP BY v', hw).map((r) => [r.v, r.n]));
    return { done: g.reduce((a, b) => a + b, 0), best: g[3], yes: v.yes ?? 0, no: v.no ?? 0 };
  }

  /** 도장 찍기. 같은 기기가 다시 누르면 줄이 늘지 않고 도장과 찍은 날만 바뀐다. */
  mark(hw, device, grade, now = Date.now()) {
    this.sql.exec('INSERT INTO ahead (hw, device, at) VALUES (?, ?, COALESCE((SELECT at FROM mark WHERE hw = ? AND device = ?), ?)) ON CONFLICT (hw, device) DO NOTHING', hw, device, hw, device, now);
    this.sql.exec('INSERT INTO mark (hw, device, grade, at) VALUES (?, ?, ?, ?) ON CONFLICT (hw, device) DO UPDATE SET grade = excluded.grade, at = excluded.at', hw, device, grade, now);
  }

  /** 아직 열 수 있는 검사지 한 장. 도장이 찍힌 것은 한 달 뒤 지울 때까지 볼 수 있다. */
  letter(t) { return this.rows('SELECT * FROM letter WHERE t = ? AND (done IS NOT NULL OR at > ?)', t, Date.now() - KEEP * 24 * HOUR)[0] ?? null; }

  async fetch(req) {
    const m = await req.json();
    switch (m.op) {
      case 'data': {
        if (this.due()) this.ctx.waitUntil(this.refresh());
        return json({ ...this.latest(), came: Object.fromEntries(this.rows('SELECT hw, week FROM came').map((r) => [r.hw, r.week])) });
      }
      case 'refresh': return json({ ran: this.due() ? await this.refresh() : null });
      case 'week': {
        const r = this.rows('SELECT body FROM snap WHERE q = ? AND week = ?', m.q, m.week)[0];
        return json(r ? JSON.parse(r.body) : null);
      }
      case 'hw': return json({ ...this.counts(m.hw), mine: this.rows('SELECT grade FROM mark WHERE hw = ? AND device = ?', m.hw, m.device ?? '')[0]?.grade ?? null, myVote: this.rows('SELECT v FROM vote WHERE hw = ? AND device = ?', m.hw, m.device ?? '')[0]?.v ?? null });
      case 'mark': this.mark(m.hw, m.device, m.grade); return json(this.counts(m.hw));
      // 검사지 만들기. 아직 검사받지 않은 같은 숙제의 검사지가 있으면 그것을 다시 준다.
      case 'send': {
        const now = Date.now(); this.sql.exec('DELETE FROM letter WHERE COALESCE(done, at) < ?', now - 31 * 24 * HOUR);
        const old = this.rows('SELECT t FROM letter WHERE device = ? AND hw = ? AND done IS NULL AND at > ?', m.device, m.hw, now - KEEP * 24 * HOUR)[0];
        if (old) { this.sql.exec('UPDATE letter SET at = ? WHERE t = ?', now, old.t); return json(old); } // 다시 보내면 그날부터 14일
        const t = newToken(); this.sql.exec('INSERT INTO letter (t, hw, device, at) VALUES (?, ?, ?, ?)', t, m.hw, m.device, now);
        if (!this.rows('SELECT 1 AS n FROM mark WHERE hw = ? AND device = ?', m.hw, m.device)[0]) this.mark(m.hw, m.device, 0, now);
        return json({ t });
      }
      case 'letter': {
        const l = this.letter(m.t); if (!l) return json(null); const { device, ...rest } = l;
        return json({ ...rest, own: device === m.device, did: this.rows('SELECT hw FROM mark WHERE device = ?', device).map((r) => r.hw) });
      }
      // 도장은 한 번만, 보낸 기기가 아닌 곳에서만 찍을 수 있다.
      case 'judge': {
        const l = this.letter(m.t); if (!l || l.done || l.device === m.device) return json({ ok: false });
        const now = Date.now(); const did = m.next === l.hw || this.rows('SELECT 1 AS n FROM mark WHERE hw = ? AND device = ?', m.next ?? '', l.device).length > 0;
        this.sql.exec('UPDATE letter SET grade = ?, word = ?, next = ?, done = ? WHERE t = ?', m.grade, m.word, did ? null : m.next, now, m.t); // 이미 한 숙제는 다음 숙제로 적지 않는다
        this.mark(l.hw, l.device, m.grade, now);
        return json({ ok: true });
      }
      case 'letters': return json(this.rows('SELECT t, hw, at, grade, word, next, done FROM letter WHERE device = ? AND (done IS NOT NULL OR at > ?) ORDER BY COALESCE(done, at) DESC LIMIT 6', m.device, Date.now() - KEEP * 24 * HOUR));
      case 'vote': this.sql.exec('INSERT INTO vote (hw, device, v) VALUES (?, ?, ?) ON CONFLICT (hw, device) DO UPDATE SET v = excluded.v', m.hw, m.device, m.v); return json(this.counts(m.hw));
      case 'seen': this.sql.exec('INSERT INTO seen (device, at) VALUES (?, ?) ON CONFLICT (device) DO NOTHING', m.device, Date.now()); return json({ ok: true });
      case 'mine': return json(this.rows('SELECT m.hw, m.grade, m.at, COALESCE(a.at, m.at) AS first FROM mark m LEFT JOIN ahead a ON a.hw = m.hw AND a.device = m.device WHERE m.device = ?', m.device));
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
