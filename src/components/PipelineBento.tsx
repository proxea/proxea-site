import MagicBento, { type MagicBentoItem } from './MagicBento';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  AiSecurity01Icon,
  CodeIcon,
  Timer01Icon,
  SourceCodeSquareIcon,
  AiBrain01Icon,
  Target02Icon,
} from '@hugeicons/core-free-icons';
import type { ReactNode } from 'react';

const chip = (text: string, color = 'rgba(52,211,153,.16)') => (
  <span
    className="rounded-md px-2.5 py-1 font-mono text-[11px]"
    style={{ background: color, color: '#a7f3d0' }}
  >
    {text}
  </span>
);

const row = (children: ReactNode) => (
  <div className="mt-1 flex flex-wrap items-center gap-2">{children}</div>
);

const items: MagicBentoItem[] = [
  {
    label: '01 / PREFLIGHT',
    title: 'Allowlist + método + tamaño',
    description: 'CIDRs permitidos, métodos válidos y límite de body. Lo obvio ni siquiera llega al WAF.',
    icon: <HugeiconsIcon icon={CodeIcon} size={22} />,
    visual: row(<>{chip('allow 10.0.0.0/8')}{chip('GET·POST')}{chip('body ≤ 1MB')}</>),
  },
  {
    label: '02 / WAF',
    title: 'Firmas rápidas + Coraza',
    description: 'Traversal, sqli, xss, rce, env leak y smuggling con hasta 2 niveles de URL-decode. CRS en detection_only.',
    icon: <HugeiconsIcon icon={AiSecurity01Icon} size={22} />,
    visual: row(<>{chip('traversal', 'rgba(248,113,113,.16)')}{chip('sqli', 'rgba(248,113,113,.16)')}{chip('xss', 'rgba(248,113,113,.16)')}{chip('rce', 'rgba(248,113,113,.16)')}</>),
  },
  {
    label: '03 / RATE',
    title: 'Token bucket por IP',
    description: 'Límite por minuto + burst + contador global que enciende ddos_mode cuando el volumen explota.',
    icon: <HugeiconsIcon icon={Timer01Icon} size={22} />,
    visual: (
      <div className="mt-1">
        <div className="font-mono text-[11px] text-emerald-200/70">60 req/min · burst 20</div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-emerald-500/15">
          <div className="h-full w-[62%] rounded-full bg-emerald-400/70" />
        </div>
      </div>
    ),
  },
  {
    label: '04 / FEEDS',
    title: 'Blocklists vivas',
    description: 'Lists tipo firehol refrescadas cada 30 min — IPs y CIDRs que alimentan el score al instante.',
    icon: <HugeiconsIcon icon={SourceCodeSquareIcon} size={22} />,
    visual: row(<>{chip('firehol_l1')}{chip('18.2k CIDRs')}{chip('↻ 30m')}</>),
  },
  {
    label: '05 / SENTINEL',
    title: 'Score 0–100 con decay',
    description: 'UA malo, burst, path scan, auth fail, método raro. El score decae: un error honesto se perdona solo.',
    icon: <HugeiconsIcon icon={AiBrain01Icon} size={22} />,
    visual: (
      <div className="mt-1">
        <div className="flex justify-between font-mono text-[10px] text-emerald-200/60"><span>0</span><span>65 tarpit</span><span>85 ban</span></div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-emerald-500/15">
          <div className="h-full w-[85%] rounded-full bg-gradient-to-r from-emerald-400 via-emerald-300 to-red-400" />
        </div>
      </div>
    ),
  },
  {
    label: '06 / DECISIÓN',
    title: 'allow · deny · tarpit',
    description: '≥85 ban + nftables · ≥65 tarpit · ddos_mode sin auth deny. Lo demás: proxy limpio al backend.',
    icon: <HugeiconsIcon icon={Target02Icon} size={22} />,
    visual: row(
      <>
        {chip('✓ allow')}
        {chip('⏳ tarpit', 'rgba(251,191,36,.16)')}
        {chip('✕ deny', 'rgba(248,113,113,.16)')}
      </>
    ),
  },
];

export default function PipelineBento() {
  return (
    <MagicBento
      items={items}
      columns={3}
      theme="dark"
      glowColor="52, 211, 153"
      enableBorderGlow
      enableSpotlight
      enableStars
      enableTilt={false}
      intro={false}
    />
  );
}
