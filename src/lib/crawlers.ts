// Crawler knowledge base — the core asset of the analyzer.
// Each entry: match = lowercase substring looked up in the User-Agent.
// category drives both the cost attribution and the verdict framing.

export type Category =
  | 'ai-training' // training-data harvesters — pure cost, zero value back
  | 'ai-assistant' // on-demand user-triggered fetches — sends some traffic back
  | 'seo' // ahrefs/semrush/etc — cost with no direct value to most sites
  | 'search' // google/bing/ddg — the ones you usually WANT
  | 'archive' // internet archive etc
  | 'scanner' // hostile/recon automation
  | 'automation' // unidentified scripted clients
  | 'monitoring'; // uptime checkers — usually your own

export interface CrawlerInfo {
  match: string;
  name: string;
  operator: string;
  category: Category;
  respectsRobots: 'yes' | 'no' | 'mixed' | 'unknown';
  note?: string;
}

// order matters: first match wins, so specific before generic.
export const CRAWLERS: CrawlerInfo[] = [
  // --- AI training crawlers ---
  { match: 'gptbot', name: 'GPTBot', operator: 'OpenAI', category: 'ai-training', respectsRobots: 'yes', note: 'OpenAI training crawler. Blockable via robots.txt — officially.' },
  { match: 'oai-searchbot', name: 'OAI-SearchBot', operator: 'OpenAI', category: 'ai-assistant', respectsRobots: 'yes', note: 'Indexes for ChatGPT search citations.' },
  { match: 'chatgpt-user', name: 'ChatGPT-User', operator: 'OpenAI', category: 'ai-assistant', respectsRobots: 'mixed', note: 'User-triggered browsing. Sends visitors back, but hammers pages on demand.' },
  { match: 'claudebot', name: 'ClaudeBot', operator: 'Anthropic', category: 'ai-training', respectsRobots: 'yes', note: 'Anthropic training crawler — historically one of the heaviest hitters per-site.' },
  { match: 'claude-searchbot', name: 'Claude-SearchBot', operator: 'Anthropic', category: 'ai-assistant', respectsRobots: 'yes' },
  { match: 'claude-user', name: 'Claude-User', operator: 'Anthropic', category: 'ai-assistant', respectsRobots: 'yes' },
  { match: 'anthropic-ai', name: 'anthropic-ai', operator: 'Anthropic', category: 'ai-training', respectsRobots: 'yes', note: 'Legacy Anthropic agent, still seen in the wild.' },
  { match: 'claude-web', name: 'Claude-Web', operator: 'Anthropic', category: 'ai-training', respectsRobots: 'yes', note: 'Legacy Anthropic agent.' },
  { match: 'meta-externalagent', name: 'Meta-ExternalAgent', operator: 'Meta', category: 'ai-training', respectsRobots: 'yes', note: 'Meta AI training crawler.' },
  { match: 'meta-externalfetcher', name: 'Meta-ExternalFetcher', operator: 'Meta', category: 'ai-training', respectsRobots: 'yes' },
  { match: 'facebookbot', name: 'FacebookBot', operator: 'Meta', category: 'ai-training', respectsRobots: 'yes' },
  { match: 'googleother', name: 'GoogleOther', operator: 'Google', category: 'ai-training', respectsRobots: 'yes', note: 'Google catch-all agent — much of it feeds AI training (Gemini). Distinct from search.' },
  { match: 'ccbot', name: 'CCBot', operator: 'Common Crawl', category: 'ai-training', respectsRobots: 'yes', note: 'Common Crawl — the dataset most models train on. Very high volume.' },
  { match: 'bytespider', name: 'Bytespider', operator: 'ByteDance', category: 'ai-training', respectsRobots: 'no', note: 'ByteDance/TikTok. Documented in multiple studies as ignoring robots.txt. One of the most aggressive crawlers measured.' },
  { match: 'amazonbot', name: 'Amazonbot', operator: 'Amazon', category: 'ai-training', respectsRobots: 'yes', note: 'Alexa/Amazon AI training.' },
  { match: 'applebot', name: 'Applebot', operator: 'Apple', category: 'ai-training', respectsRobots: 'yes', note: 'Siri/Spotlight + Apple Intelligence training (Applebot-Extended token).' },
  { match: 'perplexitybot', name: 'PerplexityBot', operator: 'Perplexity', category: 'ai-assistant', respectsRobots: 'mixed', note: 'Indexes for Perplexity answers. Multiple 2024-2025 reports of undeclared companion crawlers ignoring robots.txt.' },
  { match: 'perplexity-user', name: 'Perplexity-User', operator: 'Perplexity', category: 'ai-assistant', respectsRobots: 'mixed' },
  { match: 'youbot', name: 'YouBot', operator: 'You.com', category: 'ai-assistant', respectsRobots: 'yes' },
  { match: 'duckassistbot', name: 'DuckAssistBot', operator: 'DuckDuckGo', category: 'ai-assistant', respectsRobots: 'yes' },
  { match: 'mistralai-user', name: 'MistralAI-User', operator: 'Mistral', category: 'ai-assistant', respectsRobots: 'yes' },
  { match: 'diffbot', name: 'Diffbot', operator: 'Diffbot', category: 'ai-training', respectsRobots: 'yes', note: 'Knowledge-graph crawler feeding AI pipelines.' },
  { match: 'ai2bot', name: 'AI2Bot', operator: 'Allen Institute', category: 'ai-training', respectsRobots: 'yes' },
  { match: 'cohere-training-data-crawler', name: 'Cohere-Training', operator: 'Cohere', category: 'ai-training', respectsRobots: 'yes' },
  { match: 'cohere-ai', name: 'Cohere', operator: 'Cohere', category: 'ai-training', respectsRobots: 'unknown' },
  { match: 'timpibot', name: 'Timpibot', operator: 'Timpi', category: 'ai-training', respectsRobots: 'unknown' },
  { match: 'velenpublicwebcrawler', name: 'VelenCrawler', operator: 'Velen', category: 'ai-training', respectsRobots: 'unknown' },
  { match: 'icc-crawler', name: 'ICC-Crawler', operator: 'ICC (JP)', category: 'ai-training', respectsRobots: 'unknown' },
  { match: 'imagesiftbot', name: 'ImagesiftBot', operator: 'Imagesift', category: 'ai-training', respectsRobots: 'unknown' },
  { match: 'kangaroo bot', name: 'Kangaroo Bot', operator: 'Kangaroo LLM', category: 'ai-training', respectsRobots: 'unknown' },
  { match: 'linerbot', name: 'LinerBot', operator: 'Liner AI', category: 'ai-training', respectsRobots: 'unknown' },
  { match: 'panscient', name: 'Panscient', operator: 'Panscient', category: 'ai-training', respectsRobots: 'unknown' },
  { match: 'petalbot', name: 'PetalBot', operator: 'Huawei', category: 'ai-training', respectsRobots: 'mixed', note: 'Huawei Petal search/AI — heavy volumes from some regions.' },
  { match: 'webzio-extended', name: 'Webz.io', operator: 'Webz.io', category: 'ai-training', respectsRobots: 'unknown', note: 'Data reseller — their dataset feeds AI training.' },
  { match: 'omtrbot', name: 'OmtrBot', operator: 'Omtr', category: 'ai-training', respectsRobots: 'unknown' },
  { match: 'xai', name: 'Grok crawler', operator: 'xAI', category: 'ai-training', respectsRobots: 'unknown' },
  { match: 'iaskbot', name: 'iAskBot', operator: 'iAsk AI', category: 'ai-assistant', respectsRobots: 'unknown' },
  { match: 'phindbot', name: 'PhindBot', operator: 'Phind', category: 'ai-assistant', respectsRobots: 'unknown' },
  { match: 'turnitinbot', name: 'TurnitinBot', operator: 'Turnitin', category: 'ai-training', respectsRobots: 'yes' },
  { match: 'meltwater', name: 'Meltwater', operator: 'Meltwater', category: 'ai-training', respectsRobots: 'unknown' },

  // --- SEO spy tools — cost for you, product for them ---
  { match: 'ahrefsbot', name: 'AhrefsBot', operator: 'Ahrefs', category: 'seo', respectsRobots: 'yes', note: 'SEO backlink index. Pays their bills with your bandwidth.' },
  { match: 'semrushbot', name: 'SemrushBot', operator: 'Semrush', category: 'seo', respectsRobots: 'yes' },
  { match: 'siteauditbot', name: 'SiteAuditBot', operator: 'Semrush', category: 'seo', respectsRobots: 'yes' },
  { match: 'mj12bot', name: 'MJ12bot', operator: 'Majestic', category: 'seo', respectsRobots: 'yes' },
  { match: 'dotbot', name: 'DotBot', operator: 'Moz', category: 'seo', respectsRobots: 'yes' },
  { match: 'blexbot', name: 'BLEXBot', operator: 'WebMeUp', category: 'seo', respectsRobots: 'mixed', note: 'Frequently cited as high-volume and slow to honor robots.txt changes.' },
  { match: 'dataforseobot', name: 'DataForSeoBot', operator: 'DataForSEO', category: 'seo', respectsRobots: 'yes' },
  { match: 'serpstatbot', name: 'SerpstatBot', operator: 'Serpstat', category: 'seo', respectsRobots: 'yes' },
  { match: 'screaming frog', name: 'Screaming Frog', operator: 'SEO audit tool', category: 'seo', respectsRobots: 'mixed', note: 'Usually a human running an audit — yours or a competitor\'s.' },
  { match: 'seznambot', name: 'SeznamBot', operator: 'Seznam', category: 'search', respectsRobots: 'yes' },

  // --- real search engines — the traffic you usually want ---
  { match: 'googlebot', name: 'Googlebot', operator: 'Google', category: 'search', respectsRobots: 'yes', note: 'Google Search. Blocking this is usually self-harm.' },
  { match: 'bingbot', name: 'bingbot', operator: 'Microsoft', category: 'search', respectsRobots: 'yes' },
  { match: 'duckduckbot', name: 'DuckDuckBot', operator: 'DuckDuckGo', category: 'search', respectsRobots: 'yes' },
  { match: 'yandexbot', name: 'YandexBot', operator: 'Yandex', category: 'search', respectsRobots: 'mixed' },
  { match: 'yandeximages', name: 'YandexImages', operator: 'Yandex', category: 'search', respectsRobots: 'mixed' },
  { match: 'baiduspider', name: 'Baiduspider', operator: 'Baidu', category: 'search', respectsRobots: 'mixed' },
  { match: 'slurp', name: 'Yahoo Slurp', operator: 'Yahoo', category: 'search', respectsRobots: 'yes' },

  // --- archive/research ---
  { match: 'ia_archiver', name: 'IA Archiver', operator: 'Internet Archive', category: 'archive', respectsRobots: 'yes' },
  { match: 'archive.org_bot', name: 'Archive.org bot', operator: 'Internet Archive', category: 'archive', respectsRobots: 'yes' },
  { match: 'censysinspect', name: 'Censys', operator: 'Censys', category: 'scanner', respectsRobots: 'no', note: 'Internet-wide scanner. Not hostile, but pure recon of your edge.' },

  // --- monitoring ---
  { match: 'uptimerobot', name: 'UptimeRobot', operator: 'UptimeRobot', category: 'monitoring', respectsRobots: 'yes' },
  { match: 'pingdom', name: 'Pingdom', operator: 'Pingdom', category: 'monitoring', respectsRobots: 'yes' },
  { match: 'statuscake', name: 'StatusCake', operator: 'StatusCake', category: 'monitoring', respectsRobots: 'yes' },
  { match: 'better uptime', name: 'BetterUptime', operator: 'BetterStack', category: 'monitoring', respectsRobots: 'yes' },

  // --- hostile recon / exploit scanners ---
  { match: 'masscan', name: 'masscan', operator: 'unknown actors', category: 'scanner', respectsRobots: 'no', note: 'Internet-scanning tool — pure recon.' },
  { match: 'zgrab', name: 'zgrab', operator: 'research/attackers', category: 'scanner', respectsRobots: 'no' },
  { match: 'nmap', name: 'Nmap NSE', operator: 'unknown actors', category: 'scanner', respectsRobots: 'no' },
  { match: 'nikto', name: 'Nikto', operator: 'unknown actors', category: 'scanner', respectsRobots: 'no', note: 'Web vulnerability scanner.' },
  { match: 'sqlmap', name: 'sqlmap', operator: 'attackers', category: 'scanner', respectsRobots: 'no', note: 'SQL injection exploitation tool. Hostile by definition.' },
  { match: 'acunetix', name: 'Acunetix', operator: 'unknown actors', category: 'scanner', respectsRobots: 'no' },
  { match: 'nessus', name: 'Nessus', operator: 'unknown actors', category: 'scanner', respectsRobots: 'no' },
  { match: 'nuclei', name: 'Nuclei', operator: 'unknown actors', category: 'scanner', respectsRobots: 'no', note: 'Template-based vulnerability scanner — heavy in exploit waves.' },
  { match: 'gobuster', name: 'Gobuster', operator: 'unknown actors', category: 'scanner', respectsRobots: 'no' },
  { match: 'dirbuster', name: 'DirBuster', operator: 'unknown actors', category: 'scanner', respectsRobots: 'no' },
  { match: 'wpscan', name: 'WPScan', operator: 'unknown actors', category: 'scanner', respectsRobots: 'no' },
  { match: 'expanse', name: 'Expanse/PaloAlto', operator: 'Palo Alto', category: 'scanner', respectsRobots: 'no' },

  // --- unidentified automation libraries ---
  { match: 'python-requests', name: 'python-requests', operator: 'unknown scripts', category: 'automation', respectsRobots: 'no', note: 'Scripted client. Sometimes benign APIs, often scrapers hiding behind a library UA.' },
  { match: 'aiohttp', name: 'aiohttp', operator: 'unknown scripts', category: 'automation', respectsRobots: 'no' },
  { match: 'scrapy', name: 'Scrapy', operator: 'unknown scripts', category: 'automation', respectsRobots: 'mixed', note: 'Scraping framework. When it identifies as Scrapy, someone is harvesting you on purpose.' },
  { match: 'go-http-client', name: 'Go HTTP client', operator: 'unknown scripts', category: 'automation', respectsRobots: 'no' },
  { match: 'curl/', name: 'curl', operator: 'unknown scripts', category: 'automation', respectsRobots: 'no' },
  { match: 'wget/', name: 'wget', operator: 'unknown scripts', category: 'automation', respectsRobots: 'no' },
  { match: 'java/', name: 'Java client', operator: 'unknown scripts', category: 'automation', respectsRobots: 'no' },
  { match: 'okhttp', name: 'OkHttp', operator: 'unknown apps', category: 'automation', respectsRobots: 'no' },
  { match: 'headlesschrome', name: 'Headless Chrome', operator: 'unknown automation', category: 'automation', respectsRobots: 'no', note: 'Headless browser — real browser engine, invisible operator. Modern scraping standard.' },
  { match: 'httpx', name: 'httpx', operator: 'unknown scripts', category: 'automation', respectsRobots: 'no' },
  { match: 'node-fetch', name: 'node-fetch', operator: 'unknown scripts', category: 'automation', respectsRobots: 'no' },
  { match: 'axios', name: 'axios', operator: 'unknown scripts', category: 'automation', respectsRobots: 'no' },
];

export const CATEGORY_LABELS: Record<Category, string> = {
  'ai-training': 'AI training crawlers',
  'ai-assistant': 'AI assistants / search',
  seo: 'SEO spy tools',
  search: 'Search engines',
  archive: 'Archiving & research',
  scanner: 'Scanners & exploit probes',
  automation: 'Unidentified automation',
  monitoring: 'Monitoring',
};

export const CATEGORY_ORDER: Category[] = [
  'ai-training',
  'ai-assistant',
  'seo',
  'scanner',
  'automation',
  'search',
  'archive',
  'monitoring',
];

// which categories represent cost with no direct human value
export const COSTLY: Category[] = ['ai-training', 'ai-assistant', 'seo', 'scanner', 'automation'];

// paths that essentially only hostile traffic requests — exploit probes.
export const EXPLOIT_PROBES = [
  '/.env', '/.git', '/wp-login', '/wp-admin', '/wp-content', '/wp-includes',
  '/xmlrpc.php', '/.aws', '/.ssh', '/actuator', '/telescope', '/phpmyadmin',
  '/vendor/phpunit', '/cgi-bin', '/.well-known/security.txt.bak', '/config.json.bak',
  '/backup', '/db.sql', '/dump.sql', '/.svn', '/.hg', '/admin/config', '/solr/',
  '/boaform', '/hudson', '/jenkins', '/manager/html', '/+cscoe+', '/vpn/',
];
