import { useMemo, useRef, useState } from 'react';
import {
  CRAWLERS,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  COSTLY,
  EXPLOIT_PROBES,
  type Category,
  type CrawlerInfo,
} from '../lib/crawlers';

interface LogRow {
  ip: string;
  time: Date | null;
  path: string;
  status: number;
  bytes: number;
  ua: string;
}

interface BotStat {
  info: CrawlerInfo | null;
  ua: string;
  category: Category | 'human';
  requests: number;
  bytes: number;
}

type HostingProfile = 'vps' | 'cloud' | 'metered';

const LINE_RE =
  /^(\S+)\s+\S+\s+\S+\s+\[([^\]]+)\]\s+"(\S+)\s+([^"\s]*)[^"]*"\s+(\d{3})\s+(\S+)(?:\s+"[^"]*"\s+"([^"]*)")?/;

const MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

function parseTime(raw: string): Date | null {
  const m = raw.match(/^(\d{2})\/(\w{3})\/(\d{4}):(\d{2}):(\d{2}):(\d{2})\s+([+-]\d{4})?/);
  if (!m) return null;
  const mon = MONTHS[m[2].toLowerCase()];
  if (mon === undefined) return null;
  const tz = m[7] ? `${m[7].slice(0, 3)}:${m[7].slice(3)}` : '+00:00';
  const iso = `${m[3]}-${String(mon + 1).padStart(2, '0')}-${m[1]}T${m[4]}:${m[5]}:${m[6]}${tz}`;
  const d = new Date(iso);
  return isNaN(d.getTime()) ? null : d;
}

function parseLog(text: string): { rows: LogRow[]; unparsed: number } {
  const rows: LogRow[] = [];
  let unparsed = 0;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const m = line.match(LINE_RE);
    if (!m) {
      unparsed++;
      continue;
    }
    rows.push({
      ip: m[1],
      time: parseTime(m[2]),
      path: m[4],
      status: parseInt(m[5], 10),
      bytes: m[6] === '-' ? 0 : parseInt(m[6], 10) || 0,
      ua: m[7] || '',
    });
  }
  return { rows, unparsed };
}

function classify(ua: string): { info: CrawlerInfo | null; category: Category | 'human' } {
  const low = ua.toLowerCase();
  if (!low) return { info: null, category: 'automation' };
  for (const c of CRAWLERS) {
    if (low.includes(c.match)) return { info: c, category: c.category };
  }
  if (low.includes('mozilla') && (low.includes('chrome') || low.includes('firefox') || low.includes('safari') || low.includes('edge')))
    return { info: null, category: 'human' };
  if (low.includes('bot') || low.includes('crawler') || low.includes('spider'))
    return { info: null, category: 'automation' };
  return { info: null, category: 'human' };
}

function fmtBytes(n: number): string {
  if (n >= 1e12) return (n / 1e12).toFixed(2) + ' TB';
  if (n >= 1e9) return (n / 1e9).toFixed(2) + ' GB';
  if (n >= 1e6) return (n / 1e6).toFixed(1) + ' MB';
  if (n >= 1e3) return (n / 1e3).toFixed(1) + ' KB';
  return n + ' B';
}

function fmtNum(n: number): string {
  return n.toLocaleString('en-US');
}

function fmtMoney(n: number): string {
  if (n >= 100) return '$' + n.toFixed(0);
  if (n >= 1) return '$' + n.toFixed(2).replace(/\.?0+$/, (m) => (m.includes('.') && m.endsWith('0') ? m.slice(0, -1) : m));
  return '$' + n.toFixed(2);
}

// realistic week for a small content site with image-heavy pages.
// crawlers re-fetch assets (no cache, no sessions) — bytes per hit are heavy.
function makeSample(): string {
  const lines: string[] = [];
  const base = Date.UTC(2026, 11, 1, 0, 0, 0);
  const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pad = (n: number) => String(n).padStart(2, '0');

  // [ua, countPerWeek, weightHtml, weightAsset]
  const agents: Array<[string, number]> = [
    ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', 420],
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15', 310],
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1', 260],
    ['Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', 180],
    ['Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)', 110],
    ['Mozilla/5.0 (compatible; GPTBot/1.2; +https://openai.com/gptbot)', 890],
    ['Mozilla/5.0 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)', 760],
    ['CCBot/2.0 (https://commoncrawl.org/faq/)', 540],
    ['Mozilla/5.0 (Linux; Android 5.0) AppleWebKit/537.36 Bytespider; spider@bytedance.com', 1240],
    ['Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)', 320],
    ['Mozilla/5.0 (compatible; Meta-ExternalAgent/1.1; +https://developers.facebook.com/docs/sharing/webmasters/crawler)', 280],
    ['Mozilla/5.0 (compatible; Amazonbot/0.1; +https://developer.amazon.com/support/amazonbot)', 190],
    ['Mozilla/5.0 (compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)', 130],
    ['Mozilla/5.0 (compatible; SemrushBot/7~bl; +http://www.semrush.com/bot.html)', 150],
    ['Mozilla/5.0 (compatible; MJ12bot/v1.4.8; http://mj12bot.com/)', 120],
    ['Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GoogleOther/1.0) Chrome/120.0.0.0 Safari/537.36', 230],
  ];
  const pages = ['/', '/blog', '/blog/why-i-self-host', '/blog/crawler-economics', '/docs', '/pricing', '/about', '/blog/homelab-journey', '/gallery', '/blog/post-'];
  const assets = ['/img/hero.jpg', '/img/photo-1.jpg', '/img/photo-2.jpg', '/assets/cover.png', '/img/diagram.svg', '/img/shot-3.jpg'];

  let ipn = 40;
  for (const [ua, count] of agents) {
    const isBot = !ua.includes('Chrome/131') && !ua.includes('Version/17');
    for (let i = 0; i < count; i++) {
      const t = new Date(base + Math.floor(Math.random() * 7 * 24 * 3600) * 1000);
      const ts = `${pad(t.getUTCDate())}/${mon[t.getUTCMonth()]}/${t.getUTCFullYear()}:${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}:${pad(t.getUTCSeconds())} +0000`;
      // bots hit assets often (no caching); humans mostly html with browser cache
      const assetHit = isBot ? Math.random() < 0.45 : Math.random() < 0.2;
      const path = assetHit ? assets[i % assets.length] : pages[i % pages.length] + (path_needs_id(pages[i % pages.length]) ? String(1 + (i % 8)) : '');
      const bytes = assetHit ? 180000 + Math.floor(Math.random() * 420000) : 16000 + Math.floor(Math.random() * 24000);
      lines.push(`198.51.100.${ipn % 250} - - [${ts}] "GET ${path} HTTP/1.1" 200 ${bytes} "-" "${ua}"`);
      if (i % 53 === 0) ipn += 17;
    }
  }
  // exploit probes — the background noise of hostility
  const probePaths = ['/.env', '/wp-login.php', '/.git/config', '/xmlrpc.php', '/wp-admin/install.php', '/.aws/credentials', '/phpmyadmin/index.php', '/backup.sql'];
  for (let i = 0; i < 34; i++) {
    const t = new Date(base + Math.floor(Math.random() * 7 * 24 * 3600) * 1000);
    const ts = `${pad(t.getUTCDate())}/${mon[t.getUTCMonth()]}/${t.getUTCFullYear()}:${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}:${pad(t.getUTCSeconds())} +0000`;
    const ua = i % 3 === 0 ? 'python-requests/2.31.0' : i % 3 === 1 ? 'Go-http-client/1.1' : 'Mozilla/5.0 zgrab/0.x';
    lines.push(`192.0.2.${50 + (i % 100)} - - [${ts}] "GET ${probePaths[i % probePaths.length]} HTTP/1.1" 404 ${180 + (i % 300)} "-" "${ua}"`);
  }
  return lines.sort(() => Math.random() - 0.5).join('\n');

  function path_needs_id(p: string) {
    return p.endsWith('post-');
  }
}

export default function CrawlerCostAnalyzer() {
  const [input, setInput] = useState('');
  const [profile, setProfile] = useState<HostingProfile>('vps');
  const [serverCost, setServerCost] = useState(25);
  const [pricePerGB, setPricePerGB] = useState(0.09);
  const [analyzed, setAnalyzed] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const result = useMemo(() => {
    if (!analyzed || !input.trim()) return null;
    const { rows, unparsed } = parseLog(input);
    if (rows.length === 0) return { empty: true as const };

    const times = rows.map((r) => r.time?.getTime() ?? 0).filter((t) => t > 0);
    const spanMs = times.length ? Math.max(...times) - Math.min(...times) : 0;
    const spanDays = Math.max(spanMs / 86400000, 1);

    const byUa = new Map<string, BotStat>();
    let totalBytes = 0;
    let probeHits = 0;
    const probeUas = new Set<string>();

    for (const r of rows) {
      totalBytes += r.bytes;
      const { info, category } = classify(r.ua);
      const key = r.ua || '(empty user-agent)';
      let st = byUa.get(key);
      if (!st) {
        st = { info, ua: key, category, requests: 0, bytes: 0 };
        byUa.set(key, st);
      }
      st.requests++;
      st.bytes += r.bytes;

      const p = r.path.toLowerCase().split('?')[0];
      if (EXPLOIT_PROBES.some((ep) => p.startsWith(ep))) {
        probeHits++;
        probeUas.add(key);
      }
    }

    const stats = [...byUa.values()].sort((a, b) => b.bytes - a.bytes);
    const byCat = new Map<Category | 'human', { requests: number; bytes: number }>();
    for (const s of stats) {
      const cur = byCat.get(s.category) ?? { requests: 0, bytes: 0 };
      cur.requests += s.requests;
      cur.bytes += s.bytes;
      byCat.set(s.category, cur);
    }

    const isCostly = (s: BotStat) => s.category !== 'human' && COSTLY.includes(s.category as Category);
    const costlyBytes = stats.filter(isCostly).reduce((a, s) => a + s.bytes, 0);
    const costlyRequests = stats.filter(isCostly).reduce((a, s) => a + s.requests, 0);

    return {
      empty: false as const,
      totalRequests: rows.length,
      totalBytes,
      spanDays,
      unparsed,
      stats,
      byCat,
      costlyBytes,
      costlyRequests,
      probeHits,
      probeAgents: probeUas.size,
    };
  }, [input, analyzed]);

  // cost model — honest per hosting reality
  const gb = 1e9;
  const monthlyCostlyGB = result && !result.empty ? (result.costlyBytes / gb / result.spanDays) * 30 : 0;
  const costlyShare = result && !result.empty && result.totalBytes > 0 ? result.costlyBytes / result.totalBytes : 0;
  const monthlyTotalGB = result && !result.empty ? (result.totalBytes / gb / result.spanDays) * 30 : 0;

  let monthlyDollars = 0;
  let costExplanation = '';
  if (result && !result.empty) {
    if (profile === 'vps') {
      monthlyDollars = serverCost * costlyShare;
      costExplanation = `You pay $${serverCost}/month for your server whether traffic is human or not. ${(costlyShare * 100).toFixed(0)}% of what it serves feeds machines — so ${fmtMoney(monthlyDollars)} of every month is capacity bought for bots. And that share is why the site feels slow at 3am and why the next tier up looked necessary.`;
    } else if (profile === 'cloud') {
      monthlyDollars = monthlyCostlyGB * pricePerGB;
      costExplanation = `${monthlyCostlyGB < 1 ? monthlyCostlyGB.toFixed(2) : monthlyCostlyGB.toFixed(1)} GB/month of non-human traffic × $${pricePerGB.toFixed(2)}/GB egress. Compute time not counted — for dynamic sites, real cost is higher.`;
    } else {
      monthlyDollars = monthlyCostlyGB * pricePerGB;
      costExplanation = `${monthlyCostlyGB < 1 ? monthlyCostlyGB.toFixed(2) : monthlyCostlyGB.toFixed(1)} GB/month of non-human traffic × $${pricePerGB.toFixed(2)}/GB. Metered platforms also bill per invocation in several plans — every one of those bot hits is a billed function execution, so the true figure is worse.`;
    }
  }

  function onFile(f: File | undefined) {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      setInput(String(reader.result ?? '').slice(0, 40 * 1024 * 1024));
      setAnalyzed(false);
    };
    reader.readAsText(f);
  }

  return (
    <div className="ca">
      <div className="ca-inputs">
        <div className="ca-inputcard">
          <label className="ca-label" htmlFor="ca-log">
            Paste your access log
          </label>
          <textarea
            id="ca-log"
            className="ca-textarea"
            spellCheck={false}
            placeholder={'203.0.113.7 - - [02/Dec/2026:13:45:00 +0000] "GET /blog HTTP/1.1" 200 18234 "-" "Mozilla/5.0 (compatible; GPTBot/1.2; +https://openai.com/gptbot)"\n… paste as many lines as you have — a day, a week, a month'}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setAnalyzed(false);
            }}
          />
          <div className="ca-inputrow">
            <input
              ref={fileRef}
              type="file"
              accept=".log,.txt,text/plain"
              className="ca-file"
              onChange={(e) => onFile(e.target.files?.[0])}
            />
            <button
              className="ca-btn-secondary"
              type="button"
              onClick={() => {
                setInput(makeSample());
                setAnalyzed(false);
              }}
            >
              Try with sample data
            </button>
            <button
              className="ca-btn-primary"
              type="button"
              disabled={!input.trim()}
              onClick={() => setAnalyzed(true)}
            >
              Analyze my traffic →
            </button>
          </div>
          <p className="ca-formats">
            nginx and Apache combined format. Logs are parsed in your browser — nothing is sent anywhere.
          </p>
        </div>
      </div>

      {result && result.empty && (
        <div className="ca-note-error">
          Couldn't parse a single log line. Check the format — this tool expects the nginx/Apache combined format.
        </div>
      )}

      {result && !result.empty && (
        <div className="ca-results">
          <div className="ca-verdict">
            <div className="ca-verdict-share">{(costlyShare * 100).toFixed(0)}%</div>
            <p className="ca-verdict-text">
              of everything you serve goes to machines that never give anything back —{' '}
              {fmtNum(result.costlyRequests)} of {fmtNum(result.totalRequests)} requests and{' '}
              {fmtBytes(result.costlyBytes)} of {fmtBytes(result.totalBytes)} over{' '}
              {result.spanDays.toFixed(0)} day{result.spanDays >= 2 ? 's' : ''}. No visitors, no customers, no
              readers: training data, competitor espionage and exploit probes.
            </p>
          </div>

          <div className="ca-profiles">
            <h3 className="ca-h3 ca-h3-first">What that means in money — pick your hosting reality</h3>
            <div className="ca-profile-grid">
              <button
                type="button"
                className={`ca-profile ${profile === 'vps' ? 'ca-profile-on' : ''}`}
                onClick={() => setProfile('vps')}
              >
                <strong>VPS / dedicated</strong>
                <span>Flat bandwidth. The cost is capacity you're paying for anyway.</span>
              </button>
              <button
                type="button"
                className={`ca-profile ${profile === 'cloud' ? 'ca-profile-on' : ''}`}
                onClick={() => setProfile('cloud')}
              >
                <strong>Cloud VM / CDN</strong>
                <span>AWS, GCP, Azure, Cloudfront — egress is metered per GB.</span>
              </button>
              <button
                type="button"
                className={`ca-profile ${profile === 'metered' ? 'ca-profile-on' : ''}`}
                onClick={() => setProfile('metered')}
              >
                <strong>Metered platform</strong>
                <span>Vercel, Netlify &amp; co — punitive per-GB rates, billed invocations.</span>
              </button>
            </div>

            <div className="ca-costbox">
              {profile === 'vps' && (
                <div className="ca-costctl">
                  <label htmlFor="ca-servercost">
                    Your monthly server cost: <strong>${serverCost}</strong>
                  </label>
                  <input
                    id="ca-servercost"
                    type="range"
                    min={5}
                    max={300}
                    step={5}
                    value={serverCost}
                    onChange={(e) => setServerCost(parseInt(e.target.value, 10))}
                  />
                </div>
              )}
              {profile !== 'vps' && (
                <div className="ca-costctl">
                  <label htmlFor="ca-price">
                    Effective $/GB: <strong>${pricePerGB.toFixed(2)}</strong>
                  </label>
                  <input
                    id="ca-price"
                    type="range"
                    min={0.01}
                    max={0.6}
                    step={0.01}
                    value={pricePerGB}
                    onChange={(e) => setPricePerGB(parseFloat(e.target.value))}
                  />
                  <span className="ca-slider-hint">
                    {profile === 'cloud'
                      ? 'AWS/GCP egress ≈ $0.08–0.12/GB after free tiers.'
                      : 'Netlify overage is $55 per 100GB — $0.55/GB. Vercel overage tiers are similar multiples of cloud pricing.'}
                  </span>
                </div>
              )}
              <div className="ca-costverdict">
                <span className="ca-costnum">{fmtMoney(monthlyDollars)}</span>
                <span className="ca-costper">/month, feeding machines</span>
              </div>
              <p className="ca-costexplain">{costExplanation}</p>
              {monthlyTotalGB > 0 && (
                <p className="ca-muted-small">
                  Total volume: {monthlyTotalGB < 1 ? monthlyTotalGB.toFixed(2) : monthlyTotalGB.toFixed(1)} GB/month
                  all traffic included.
                </p>
              )}
            </div>
          </div>

          <div className="ca-bars">
            {CATEGORY_ORDER.map((cat) => {
              const d = result.byCat.get(cat);
              if (!d || d.bytes === 0) return null;
              const share = result.totalBytes > 0 ? d.bytes / result.totalBytes : 0;
              const isCostly = COSTLY.includes(cat);
              return (
                <div className="ca-bar-row" key={cat}>
                  <div className="ca-bar-label">
                    <span className={isCostly ? 'ca-cat-costly' : 'ca-cat-fine'}>{CATEGORY_LABELS[cat]}</span>
                    <span className="ca-bar-nums">
                      {fmtBytes(d.bytes)} · {fmtNum(d.requests)} req · {(share * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="ca-bar-track">
                    <div
                      className={`ca-bar-fill ${isCostly ? 'ca-fill-costly' : 'ca-fill-fine'}`}
                      style={{ width: `${Math.max(share * 100, 1.5)}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {(() => {
              const h = result.byCat.get('human');
              if (!h) return null;
              const share = result.totalBytes > 0 ? h.bytes / result.totalBytes : 0;
              return (
                <div className="ca-bar-row">
                  <div className="ca-bar-label">
                    <span className="ca-cat-fine">Humans</span>
                    <span className="ca-bar-nums">
                      {fmtBytes(h.bytes)} · {fmtNum(h.requests)} req · {(share * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="ca-bar-track">
                    <div className="ca-bar-fill ca-fill-human" style={{ width: `${Math.max(share * 100, 1.5)}%` }} />
                  </div>
                </div>
              );
            })()}
          </div>

          {result.probeHits > 0 && (
            <div className="ca-probes">
              <strong>{fmtNum(result.probeHits)} exploit probes</strong> detected — requests for .env files, wp-login,
              backup dumps and config paths from {result.probeAgents} distinct agent{result.probeAgents > 1 ? 's' : ''}.
              This traffic is hostile by definition: no legitimate client ever asks for those paths. It doesn't stop —
              it runs every day, on every host on the internet.
            </div>
          )}

          <h3 className="ca-h3">Who's eating you — worst first</h3>
          <div className="ca-tablewrap">
            <table className="ca-table">
              <thead>
                <tr>
                  <th>Crawler</th>
                  <th>Operator</th>
                  <th>Category</th>
                  <th className="ca-num">Requests</th>
                  <th className="ca-num">Bytes</th>
                  <th>robots.txt</th>
                </tr>
              </thead>
              <tbody>
                {result.stats.slice(0, 20).map((s) => {
                  const name = s.info?.name ?? (s.ua.length > 46 ? s.ua.slice(0, 46) + '…' : s.ua);
                  const isCostly = s.category !== 'human' && COSTLY.includes(s.category as Category);
                  return (
                    <tr key={s.ua} className={isCostly ? '' : 'ca-row-fine'}>
                      <td>
                        <span className="ca-botname" title={s.ua}>{name}</span>
                        {s.info?.note && <span className="ca-note">{s.info.note}</span>}
                      </td>
                      <td>{s.info?.operator ?? (s.category === 'human' ? '—' : 'unknown')}</td>
                      <td>{s.category === 'human' ? 'humans' : CATEGORY_LABELS[s.category as Category]}</td>
                      <td className="ca-num">{fmtNum(s.requests)}</td>
                      <td className="ca-num">{fmtBytes(s.bytes)}</td>
                      <td>
                        {s.info ? (
                          <span className={`ca-robots ca-robots-${s.info.respectsRobots}`}>
                            {s.info.respectsRobots === 'yes' ? 'respects' : s.info.respectsRobots === 'no' ? 'IGNORES' : s.info.respectsRobots}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {result.unparsed > 0 && (
            <p className="ca-muted-small">{fmtNum(result.unparsed)} lines couldn't be parsed and were skipped.</p>
          )}

          <div className="ca-method">
            <h4>How honest is this?</h4>
            <p>
              The percentage is exact — it's your log. The dollar figure is a model, and we tell you which one:
              VPS math is capacity share of a bill you already pay; cloud math is bytes × egress price; metered
              math uses punitive platform rates but still can't count billed invocations, so it underestimates.
              Search engines are excluded from the cost because they send visitors back. What we deliberately do
              not price: what your content is worth to a training pipeline. That's the cost nobody can put in a
              spreadsheet — and the one most site owners actually feel.
            </p>
          </div>

          <div className="ca-cta">
            <h3>Want this traffic gone?</h3>
            <p>
              The fix isn't a bigger server or a Cloudflare enterprise quote. It's an edge that scores every probe,
              bans at the firewall, and feeds poison to the crawlers that ignore your robots.txt — self-hosted, yours
              forever. I install and operate it on your infrastructure.
            </p>
            <div className="ca-cta-row">
              <a className="ca-btn-primary" href="mailto:hello@proxea.dev?subject=Crawler%20cost%20audit">
                Get the free audit →
              </a>
              <a className="ca-btn-secondary" href="/services">
                How the service works
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
