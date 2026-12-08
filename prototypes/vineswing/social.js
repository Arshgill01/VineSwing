// Vineswing thread social layer (UMD). Pure functions shared by the Devvit server and the in-game preview, so the
// Reddit comment you see before you post is exactly the one that gets posted. No I/O and no invented data:
// every input is a verified run or a real thread entry.
(function (root) {
  'use strict';
  const STRIP = { P: '🟩', G: '🟨', O: '⬜', B: '🍄', W: '🌀', S: '💨' };
  const REPORT_REASONS = ['Impossible or broken', 'Spam or duplicate', 'Inappropriate'];
  function diveCommentText(o) {
    const chain = (o.dates || []).join(' → ');
    const head = o.bedrock
      ? `🪨 **REACHED BEDROCK** (${chain}) — **${o.depth}-Post Dive** in **${o.totalT.toFixed(2)}s**${o.clean ? ' · ⚡ Clean Breach' : ''}`
      : `💥 **Crashed in from ${chain}** — **${o.depth}-Post Dive** in **${o.totalT.toFixed(2)}s**${o.clean ? ' · ⚡ Clean Breach' : ''}`;
    const stats = o.impact ? `Impact force: **${o.impact}**${o.flow ? ` · Flow ${o.flow}` : ''}` : '';
    const tail = `*Swing through today's post above to shatter the wall and dive deeper.*`;
    return [head, stats, tail].filter(Boolean).join('\n\n');
  }
  // a Nemesis Vine is only named once enough real people have fallen today (never from one or two unlucky runs)
  const NEMESIS_MIN_FALLERS = 3, NEMESIS_MIN_ON_VINE = 2;
  const r2 = t => Math.round(t * 100);

  function stripRow(keys, max) {
    const a = (keys || []).map(k => STRIP[k] || '').filter(Boolean), m = max || 16;
    return a.length > m ? a.slice(0, m).join('') + '…' : a.join('');
  }
  function depthOf(e, byId) {
    let d = 0, cur = e; const seen = new Set();
    while (cur && cur.parentId && !seen.has(cur.id) && d < 50) { seen.add(cur.id); cur = byId.get(cur.parentId); d++; }
    return typeof e.depth === 'number' ? Math.max(e.depth, d) : d;
  }
  // The fastest run in today's thread holds the crown (ties go to whoever posted first).
  function throneOf(entries) {
    let k = null;
    for (const e of entries || []) if (e && typeof e.t === 'number' && (!k || r2(e.t) < r2(k.t) || (r2(e.t) === r2(k.t) && (e.at || 0) < (k.at || 0)))) k = e;
    return k;
  }
  // Where a new run lands in today's thread: whose crown it takes, how deep the reply chain goes, and which round
  // of a back-and-forth rivalry it is (A beats B, B answers A, A answers back = round 3).
  function duelMeta(entries, me, t, target) {
    const list = (entries || []).filter(e => e && typeof e.t === 'number');
    const byId = new Map(list.map(e => [e.id, e]));
    const k = throneOf(list);
    const dethroned = k && k.by !== me && r2(t) < r2(k.t) ? { n: k.by, t: k.t, by: +Math.max(0.01, k.t - t).toFixed(2), since: k.at || null } : null;
    const depth = target ? depthOf(target, byId) + 1 : 0;
    const rally = target ? (target.beatUser === me ? (target.rally || 1) + 1 : 1) : 0;
    return { first: !list.length, dethroned, depth, rally };
  }
  // Rivalry chains in a thread: pairs of redditors who have answered each other at least twice.
  function rivalries(entries) {
    const out = new Map();
    for (const e of entries || []) {
      if (!e || !(e.rally >= 2) || !e.beatUser) continue;
      const key = [e.by, e.beatUser].sort().join('|'), cur = out.get(key);
      if (!cur || e.rally > cur.rally) out.set(key, { a: e.by, b: e.beatUser, rally: e.rally, lead: e.by, id: e.id });
    }
    return [...out.values()].sort((x, y) => y.rally - x.rally);
  }
  function held(since, now) {
    if (!since || !now || now <= since) return '';
    const m = Math.floor((now - since) / 60000);
    if (m < 1) return 'under a minute';
    if (m < 60) return `${m}m`;
    const hr = Math.floor(m / 60), rm = m % 60;
    return rm ? `${hr}h ${rm}m` : `${hr}h`;
  }
  function nemesisLine(nem) {
    if (!nem || !nem.vine) return '';
    return `Vine #${nem.vine} has claimed ${nem.pct}% of today's ${nem.basis === 'falls' ? 'falls' : 'runners'}`;
  }

  // The Reddit comment for a Call-out (o.target = null) or a reply that beat someone's ghost.
  // o: { t, title, medal, me, target: {by, t, rule?}, meta: duelMeta(), mine: strip keys, theirs: strip keys,
  //      route, acorns: {got, total}, perfects, rule, now }
  // Every redditor is named at most once (and at most one u/ mention per comment so replies never double-ping).
  // Duel strip rows cap at 12 symbols with equal-width labels (**me** / **vs**) so nested mobile replies stay single-line.
  function calloutText(o) {
    const T = o.t.toFixed(2), title = o.title || 'Course of the Day', tg = o.target, m = o.meta || {}, d = m.dethroned;
    const diff = tg ? Math.max(0.01, tg.t - o.t).toFixed(2) : '';
    const crownIsTarget = !!(d && tg && d.n === tg.by), headNamesCrown = crownIsTarget || !!(d && !tg);
    const head = headNamesCrown
      ? `👑 **${T}s** on **${title}** — dethroned u/${d.n} by **${(crownIsTarget ? +diff : d.by).toFixed(2)}s**`
      : tg ? `⚔️ **${T}s** on **${title}** — beat u/${tg.by} by **${diff}s**`
        : `${o.medal || '🌿'} **${T}s** on **${title}**`;
    const strips = tg && o.theirs
      ? `**me** ${stripRow(o.mine, 12)} ${T}s  \n**vs** ${stripRow(o.theirs, 12)} ${tg.t.toFixed(2)}s`
      : stripRow(o.mine, 24);
    const stats = [
      o.route || '',
      o.acorns && o.acorns.total && o.acorns.got ? `🌰 ${o.acorns.got}/${o.acorns.total}` : '',
      o.perfects ? `✨ ${o.perfects} perfect` : '',
      o.rule ? `🏷 ${o.rule}` : '',
    ].filter(Boolean).join(' · ');
    const h = d ? held(d.since, o.now) : '';
    let ctx = '';
    if (m.rally >= 2 && tg) ctx = `🔁 Round ${m.rally} of this rivalry.`;
    else if (d && !headNamesCrown) ctx = `👑 New #1 in today's thread${h ? ` — ${d.n} held it for ${h}` : ''}.`;
    else if (d && h) ctx = `👑 Their crown stood for ${h}.`;
    else if (tg && +diff < 0.05) ctx = '📸 Photo finish.';
    else if (m.first) ctx = "🌿 First ghost in today's thread. Come get me.";
    const tail = tg ? '*Race my ghost in the game above to answer.*' : '*Beat my ghost in the game above to reply.*';
    return [head, strips, stats, ctx, tail].filter(Boolean).join('\n\n');
  }

  // "Take it back": entries in today's thread that beat ME (replies under one of my ghosts) that I haven't answered yet,
  // newest first. myT = the time of mine they beat. Works on ALL entries, not just the visible fastest 20.
  function calledOut(entries, me) {
    if (!me) return [];
    const list = (entries || []).filter(e => e && e.id && typeof e.t === 'number');
    const byId = new Map(list.map(e => [e.id, e]));
    const answered = new Set(list.filter(e => e.by === me && e.parentId).map(e => e.parentId));
    return list.filter(e => e.beatUser === me && e.by !== me && !answered.has(e.id))
      .map(e => {
        const p = e.parentId ? byId.get(e.parentId) : null;
        const myT = p && p.by === me ? p.t : e.beatBy != null ? Math.round((e.t + e.beatBy) * 1000) / 1000 : null;
        return Object.assign({}, e, { myT });
      })
      .sort((a, b) => (b.at || 0) - (a.at || 0));
  }

  // ---------- Thread Vines: "Fall. Comment. Become the vine." ----------
  // One short line of plain text: no newlines/control chars, collapsed spaces, at most 60 characters (by code point).
  const VINE_MAX = 60;
  // Invisible fillers (Hangul/Braille blanks, joiners, soft hyphens, BOM...) and links never make it into a vine; stacked
  // combining marks (Zalgo) are cut to one; a line with nothing visible left is no line at all.
  const VINE_INVIS = /[\u0000-\u001f\u007f-\u00a0\u00ad\u034f\u061c\u115f\u1160\u17b4\u17b5\u180e\u200b-\u200f\u2028-\u202f\u205f-\u206f\u2800\u3000\u3164\ufeff\uffa0]/g;
  function cleanVineText(s) {
    const t = String(s == null ? '' : s).replace(VINE_INVIS, ' ').replace(/([\u0300-\u036f\u0489\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20ff\ufe20-\ufe2f])[\u0300-\u036f\u0489\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20ff\ufe20-\ufe2f]+/g, '$1')
      .replace(/\b(?:https?:\/\/|www\.)\S*/gi, ' ').replace(/\s+/g, ' ').trim();
    const out = Array.from(t).slice(0, VINE_MAX).join('').trim();
    return /[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(out) ? out : '';
  }
  const mdEsc = s => String(s || '').replace(/[\\`*_~[\]()<>#|^]/g, '\\$&').replace(/(^|[^\w\\])([urUR])\/(?=\w)/g, '$1$2\\/'); // no u/ pings or r/ links from a vine
  // The comment a player posts (as themselves) when they hang a vine where they fell. Their words lead; one quiet line explains.
  function vineCommentText(o) {
    const pct = Math.max(1, Math.min(99, Math.round(o.pct || 0)));
    return `🌿 ${mdEsc(cleanVineText(o.text))}\n\n*Fell ${pct}% of the way in (stretch ${(o.z || 0) + 1} of 3). Upvote it and this hangs there as a rescue vine for everyone who falls after me.*`;
  }
  // Native fallback: a top-level comment that starts with 🌿 from someone who fell today becomes their vine.
  function vineTextFromBody(body) {
    const b = String(body || '').trim();
    if (!/^🌿/u.test(b)) return null;
    const first = b.replace(/^🌿\s*/u, '').split(/\n/)[0].replace(/\\([\\`*_~[\]()<>#|^/])/g, '$1');
    const t = cleanVineText(first);
    return t || null;
  }
  // the app's own call-out comment ("🌿 **7.50s** on **Course**") is never a vine, even though it starts with 🌿
  const isCalloutBody = body => /^\s*\S{1,3}\s*\*\*\d+\.\d{2}s\*\*/u.test(String(body || ''));
  // How a vine is doing, in a few words (shared by the in-run tag and the Today card so they never disagree)
  function vineState(v) {
    if (!v) return '';
    const left = Math.max(0, (v.cap || 25) - (v.grabs || 0));
    if (left <= 0) return 'snapped';
    if (left <= 5) return `fraying · ${left} grab${left === 1 ? '' : 's'} left`;
    return `${left} grabs left`;
  }

  const api = { VINE_MAX, cleanVineText, isCalloutBody, vineCommentText, vineTextFromBody, vineState, STRIP, REPORT_REASONS, diveCommentText, NEMESIS_MIN_FALLERS, NEMESIS_MIN_ON_VINE, stripRow, throneOf, duelMeta, rivalries, nemesisLine, calloutText, calledOut, held };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VSOC = api;
})(this);
