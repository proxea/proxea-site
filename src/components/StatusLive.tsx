import { useEffect, useState } from 'react';
import AnimatedList, { type AnimatedListItem } from './AnimatedList';
import CountUp from './CountUp';

interface StatusData {
  ok: boolean;
  bans_active: number;
  top_score: number;
  events_per_hour: number;
  edges_online: number;
  recent_events: { icon: string; text: string; meta: string }[];
  services: { name: string; state: 'up' | 'down'; detail: string }[];
  sample?: boolean;
}

const MOCK: StatusData = {
  ok: true,
  bans_active: 147,
  top_score: 100,
  events_per_hour: 2931,
  edges_online: 1,
  recent_events: [
    { icon: '✕', text: 'ban 198.51.100.23 — score 100 · nftables 1h', meta: 'hace 12s' },
    { icon: '⏳', text: 'tarpit 203.0.113.87 — score 92 · 8s', meta: 'hace 44s' },
    { icon: '＋', text: 'signature:path-scan → score +40', meta: 'hace 1m' },
    { icon: '✓', text: 'reglas pulled desde control (3)', meta: 'hace 3m' },
    { icon: '＋', text: 'feed:cins refresh — 18.2k CIDRs', meta: 'hace 9m' },
  ],
  services: [
    { name: 'proxea-edge', state: 'up', detail: 'pipeline 6 capas' },
    { name: 'proxea-control', state: 'up', detail: 'FastAPI + SQLite' },
    { name: 'nftables', state: 'up', detail: 'set proxea_ban' },
  ],
  sample: true,
};

const STATUS_URL = import.meta.env.PUBLIC_STATUS_URL ?? '';

export default function StatusLive() {
  const [data, setData] = useState<StatusData>(MOCK);

  useEffect(() => {
    if (!STATUS_URL) return;
    fetch(STATUS_URL, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j: StatusData) => setData({ ...j, sample: false }))
      .catch(() => setData(MOCK));
  }, []);

  const feedItems: AnimatedListItem[] = data.recent_events.map((e, i) => ({
    id: i,
    icon: <span className="font-mono text-sm text-emerald-300">{e.icon}</span>,
    title: <span className="font-mono text-[13px] text-zinc-200">{e.text}</span>,
    meta: <span className="font-mono text-[11px] text-zinc-500">{e.meta}</span>,
  }));

  const counters = [
    { label: 'bans activos', v: data.bans_active },
    { label: 'top score', v: data.top_score },
    { label: 'eventos / hora', v: data.events_per_hour },
    { label: 'edges online', v: data.edges_online },
  ];

  return (
    <div>
      <div className="mb-10 flex items-center gap-3">
        <span className={`relative flex h-3 w-3`}>
          <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${data.ok ? 'bg-emerald-400' : 'bg-red-400'}`} />
          <span className={`relative inline-flex h-3 w-3 rounded-full ${data.ok ? 'bg-emerald-400' : 'bg-red-400'}`} />
        </span>
        <span className="text-sm text-zinc-300">
          {data.ok ? 'Todos los sistemas operativos' : 'Degradado'}
          {data.sample && <span className="ml-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300">datos de muestra</span>}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {counters.map((c) => (
          <div key={c.label} className="rounded-xl border border-border bg-card p-5">
            <div className="font-display text-3xl font-bold text-emerald-300">
              <CountUp to={c.v} trigger="load" duration={1.2} />
            </div>
            <div className="mt-1 text-xs text-muted-foreground">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-emerald-300/80">feed en vivo</h2>
          <AnimatedList items={feedItems} className="!bg-transparent" />
        </div>
        <div>
          <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-emerald-300/80">servicios</h2>
          <div className="grid gap-3">
            {data.services.map((s) => (
              <div key={s.name} className="flex items-center justify-between rounded-xl border border-border bg-card px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className={`h-2 w-2 rounded-full ${s.state === 'up' ? 'bg-emerald-400' : 'bg-red-400'}`} />
                  <span className="font-mono text-sm">{s.name}</span>
                </div>
                <span className="text-xs text-muted-foreground">{s.detail}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
