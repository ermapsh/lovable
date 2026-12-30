import type { Project, ProjectFile } from '../types'

const now = Date.now()

function makeSnapshot(id: string, label: string, files: ProjectFile[], offset = 0) {
  return {
    id,
    label,
    timestamp: now - offset,
    files: files.map((f) => ({ ...f })),
  }
}

/* --------------------------------------------------------------------------
   1. Aura AI SaaS Landing Page
   -------------------------------------------------------------------------- */
const auraFiles: ProjectFile[] = [
  {
    path: 'index.html',
    language: 'html',
    content: `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Aura — Intelligent Product Analytics</title>
</head>
<body>
  <header class="nav">
    <div class="container nav-inner">
      <div class="brand"><span class="logo-dot"></span>Aura</div>
      <nav class="nav-links">
        <a href="#features">Features</a>
        <a href="#pricing">Pricing</a>
        <a href="#faq">FAQ</a>
      </nav>
      <div class="nav-actions">
        <button class="btn-ghost" onclick="alert('Welcome back to Aura!')">Sign in</button>
        <button class="btn-dark" id="ctaTop">Start free</button>
      </div>
    </div>
  </header>

  <main>
    <section class="hero">
      <div class="container">
        <div class="pill"><span class="pill-new">New</span> Introducing Aura Copilot 2.4 →</div>
        <h1>Turn raw user events into<br /><span class="grad-text">instant clarity</span></h1>
        <p class="lead">Aura watches every funnel, retention curve, and session milestone so your product team knows exactly what to ship next.</p>
        <div class="hero-cta">
          <button class="btn-dark btn-lg" onclick="document.getElementById('pricing').scrollIntoView({behavior:'smooth'})">Get started free</button>
          <button class="btn-outline btn-lg" id="demoBtn">▶ Watch interactive demo</button>
        </div>
        <div class="dashboard-mock">
          <div class="mock-bar"><span></span><span></span><span></span><div class="mock-url">app.aura.so/overview</div></div>
          <div class="mock-grid">
            <div class="kpi"><small>Weekly Active Users</small><strong>48,920</strong><span class="up">↑ 18.4%</span></div>
            <div class="kpi"><small>Activation Rate</small><strong>64.2%</strong><span class="up">↑ 6.1%</span></div>
            <div class="kpi"><small>Net Revenue Retention</small><strong>129%</strong><span class="up">↑ 4.0%</span></div>
          </div>
          <div class="chart-wrap">
            <div class="bar" style="height:42%"></div>
            <div class="bar" style="height:56%"></div>
            <div class="bar" style="height:48%"></div>
            <div class="bar" style="height:68%"></div>
            <div class="bar" style="height:62%"></div>
            <div class="bar" style="height:79%"></div>
            <div class="bar" style="height:88%"></div>
            <div class="bar active" style="height:96%"></div>
          </div>
        </div>
      </div>
    </section>

    <section class="features" id="features">
      <div class="container">
        <h2>Everything product teams actually need</h2>
        <div class="feature-grid">
          <div class="card"><div class="icon-box">⚡</div><h3>Real-time funnels</h3><p>See exact drop-off steps seconds after shipping a release — zero SQL required.</p></div>
          <div class="card"><div class="icon-box">🎯</div><h3>Cohort retention</h3><p>Automatically group users by behavior, plan, and acquisition channel.</p></div>
          <div class="card"><div class="icon-box">✨</div><h3>AI anomaly alerts</h3><p>Get Slack pings the moment conversion shifts beyond normal baselines.</p></div>
        </div>
      </div>
    </section>

    <section class="pricing" id="pricing">
      <div class="container">
        <h2>Simple, transparent pricing</h2>
        <div class="billing-toggle">
          <span>Monthly</span>
          <button id="billSwitch" class="switch" aria-label="Toggle billing"></button>
          <span>Yearly <em class="save">Save 20%</em></span>
        </div>
        <div class="price-grid">
          <div class="price-card">
            <h3>Starter</h3>
            <div class="price" data-month="$0" data-year="$0">$0</div>
            <p>Up to 50k monthly events</p>
            <ul><li>✓ 3 team members</li><li>✓ Core funnels</li><li>✓ 30-day history</li></ul>
            <button class="btn-outline full">Start free</button>
          </div>
          <div class="price-card featured">
            <div class="badge-pop">Most popular</div>
            <h3>Growth</h3>
            <div class="price" data-month="$49" data-year="$39">$49</div>
            <p>Up to 2M monthly events</p>
            <ul><li>✓ Unlimited seats</li><li>✓ Aura Copilot AI</li><li>✓ 2-year history</li></ul>
            <button class="btn-dark full">Start 14-day trial</button>
          </div>
          <div class="price-card">
            <h3>Scale</h3>
            <div class="price" data-month="$149" data-year="$119">$149</div>
            <p>Unlimited events & SSO</p>
            <ul><li>✓ Custom warehouse sync</li><li>✓ SLA guarantee</li><li>✓ Dedicated support</li></ul>
            <button class="btn-outline full">Talk to sales</button>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer-inner">
      <div class="brand"><span class="logo-dot"></span>Aura</div>
      <p>© 2026 Aura Labs. Built with Lovable.</p>
    </div>
  </footer>
</body>
</html>`,
  },
  {
    path: 'styles.css',
    language: 'css',
    content: `:root {
  --bg: #faf9f6;
  --surface: #ffffff;
  --ink: #16161a;
  --muted: #646470;
  --border: #e8e6e0;
  --accent: #5b5cf6;
  --accent-2: #ec4899;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif; background: var(--bg); color: var(--ink); line-height: 1.5; }
.container { max-width: 1080px; margin: 0 auto; padding: 0 24px; }
.nav { position: sticky; top: 0; background: rgba(250,249,246,.85); backdrop-filter: blur(12px); border-bottom: 1px solid var(--border); z-index: 10; }
.nav-inner { height: 64px; display: flex; align-items: center; justify-content: space-between; }
.brand { display: flex; align-items: center; gap: 8px; font-weight: 800; font-size: 18px; letter-spacing: -0.03em; }
.logo-dot { width: 22px; height: 22px; border-radius: 7px; background: linear-gradient(135deg, var(--accent), var(--accent-2)); display: inline-block; }
.nav-links { display: flex; gap: 24px; font-size: 14px; color: var(--muted); }
.nav-links a { text-decoration: none; color: inherit; }
.nav-links a:hover { color: var(--ink); }
.nav-actions { display: flex; gap: 8px; }
button { font-family: inherit; cursor: pointer; border: none; font-weight: 600; font-size: 14px; transition: all .15s ease; }
.btn-dark { background: var(--ink); color: #fff; padding: 9px 16px; border-radius: 10px; }
.btn-dark:hover { opacity: .88; transform: translateY(-1px); }
.btn-outline { background: var(--surface); color: var(--ink); border: 1px solid var(--border); padding: 9px 16px; border-radius: 10px; }
.btn-ghost { background: transparent; color: var(--muted); padding: 9px 12px; }
.btn-lg { padding: 12px 22px; font-size: 15px; border-radius: 12px; }
.full { width: 100%; }
.hero { padding: 72px 0 64px; text-align: center; background: radial-gradient(60% 50% at 50% 0%, rgba(91,92,246,.14), transparent 70%); }
.pill { display: inline-flex; align-items: center; gap: 8px; padding: 5px 14px 5px 6px; border-radius: 99px; background: #fff; border: 1px solid var(--border); font-size: 13px; margin-bottom: 24px; box-shadow: 0 2px 10px rgba(0,0,0,.04); }
.pill-new { background: var(--accent); color: #fff; padding: 2px 8px; border-radius: 99px; font-size: 11px; font-weight: 700; }
h1 { font-size: clamp(36px, 6vw, 60px); line-height: 1.06; letter-spacing: -0.04em; font-weight: 800; margin-bottom: 18px; }
.grad-text { background: linear-gradient(120deg, var(--accent), var(--accent-2), #ff7a45); -webkit-background-clip: text; color: transparent; }
.lead { max-width: 560px; margin: 0 auto 28px; color: var(--muted); font-size: 17px; }
.hero-cta { display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; margin-bottom: 48px; }
.dashboard-mock { background: #fff; border: 1px solid var(--border); border-radius: 20px; box-shadow: 0 30px 70px -20px rgba(22,22,26,.16); overflow: hidden; text-align: left; }
.mock-bar { display: flex; align-items: center; gap: 7px; padding: 12px 16px; border-bottom: 1px solid var(--border); background: #f5f4f0; }
.mock-bar span { width: 10px; height: 10px; border-radius: 50%; background: #d6d3cd; }
.mock-url { margin-left: 12px; font-size: 12px; color: var(--muted); }
.mock-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; padding: 20px; }
.kpi { padding: 16px; border: 1px solid var(--border); border-radius: 14px; background: #fafaf8; }
.kpi small { color: var(--muted); font-size: 12px; display: block; }
.kpi strong { font-size: 26px; letter-spacing: -0.03em; display: block; margin: 4px 0; }
.up { color: #16a34a; font-size: 12px; font-weight: 600; }
.chart-wrap { display: flex; align-items: flex-end; gap: 14px; height: 150px; padding: 10px 20px 24px; }
.bar { flex: 1; border-radius: 8px 8px 4px 4px; background: linear-gradient(180deg, rgba(91,92,246,.35), rgba(91,92,246,.12)); }
.bar.active { background: linear-gradient(180deg, var(--accent), var(--accent-2)); }
.features, .pricing { padding: 72px 0; }
h2 { text-align: center; font-size: 32px; letter-spacing: -0.03em; margin-bottom: 36px; }
.feature-grid, .price-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.card, .price-card { background: #fff; border: 1px solid var(--border); border-radius: 18px; padding: 26px; }
.icon-box { width: 40px; height: 40px; border-radius: 12px; background: #f3f2ee; display: grid; place-items: center; font-size: 18px; margin-bottom: 14px; }
.card h3, .price-card h3 { font-size: 18px; margin-bottom: 8px; }
.card p, .price-card p { color: var(--muted); font-size: 14px; }
.billing-toggle { display: flex; align-items: center; justify-content: center; gap: 12px; margin-bottom: 28px; font-size: 14px; color: var(--muted); }
.switch { width: 44px; height: 24px; border-radius: 99px; background: var(--border); position: relative; }
.switch::after { content: ''; position: absolute; width: 18px; height: 18px; border-radius: 50%; background: #fff; top: 3px; left: 3px; transition: transform .18s ease; box-shadow: 0 1px 3px rgba(0,0,0,.2); }
.switch.on { background: var(--accent); }
.switch.on::after { transform: translateX(20px); }
.save { font-style: normal; color: #16a34a; font-weight: 600; font-size: 12px; }
.price-card { position: relative; }
.price-card.featured { border-color: var(--accent); box-shadow: 0 20px 50px -20px rgba(91,92,246,.28); }
.badge-pop { position: absolute; top: -12px; right: 20px; background: var(--accent); color: #fff; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 99px; }
.price { font-size: 40px; font-weight: 800; letter-spacing: -0.04em; margin: 10px 0 4px; }
.price-card ul { list-style: none; margin: 18px 0 22px; display: grid; gap: 8px; font-size: 14px; color: var(--ink); }
.footer { border-top: 1px solid var(--border); padding: 28px 0; color: var(--muted); font-size: 13px; }
.footer-inner { display: flex; justify-content: space-between; align-items: center; }
@media (max-width: 720px) { .mock-grid, .feature-grid, .price-grid { grid-template-columns: 1fr; } .nav-links { display: none; } }`,
  },
  {
    path: 'app.js',
    language: 'js',
    content: `const billSwitch = document.getElementById('billSwitch');
let yearly = false;
if (billSwitch) {
  billSwitch.addEventListener('click', () => {
    yearly = !yearly;
    billSwitch.classList.toggle('on', yearly);
    document.querySelectorAll('.price').forEach((el) => {
      el.textContent = yearly ? el.dataset.year : el.dataset.month;
    });
    console.log('Switched billing cycle to', yearly ? 'yearly' : 'monthly');
  });
}
const demoBtn = document.getElementById('demoBtn');
if (demoBtn) {
  demoBtn.addEventListener('click', () => {
    demoBtn.textContent = '✓ Demo loaded below';
    document.querySelector('.dashboard-mock').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}`,
  },
]

/* --------------------------------------------------------------------------
   2. Pulse Analytics Dashboard
   -------------------------------------------------------------------------- */
const pulseFiles: ProjectFile[] = [
  {
    path: 'index.html',
    language: 'html',
    content: `<!doctype html>
<html lang="en">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>Pulse — Revenue Dashboard</title></head>
<body>
  <div class="layout">
    <aside class="sidebar">
      <div class="logo">◆ Pulse</div>
      <nav>
        <a class="active" href="#">Overview</a>
        <a href="#">Revenue</a>
        <a href="#">Customers</a>
        <a href="#">Reports</a>
        <a href="#">Settings</a>
      </nav>
      <div class="side-foot">Pro Workspace<br /><span>24 seats active</span></div>
    </aside>
    <main class="main">
      <header class="top">
        <div><h1>Overview</h1><p>Real-time revenue & subscription telemetry</p></div>
        <div class="range-group">
          <button class="range active" data-range="7d">7D</button>
          <button class="range" data-range="30d">30D</button>
          <button class="range" data-range="90d">90D</button>
        </div>
      </header>
      <section class="kpis">
        <div class="kpi"><small>MRR</small><strong id="mrr">$142,800</strong><span class="pos">+14.2%</span></div>
        <div class="kpi"><small>Active Customers</small><strong id="cust">3,482</strong><span class="pos">+8.9%</span></div>
        <div class="kpi"><small>Churn Rate</small><strong id="churn">1.4%</strong><span class="pos">-0.3%</span></div>
        <div class="kpi"><small>Avg Contract</small><strong id="acv">$410</strong><span class="pos">+5.1%</span></div>
      </section>
      <section class="panel">
        <div class="panel-head"><h3>Revenue Velocity</h3><span class="pill">Live</span></div>
        <svg viewBox="0 0 600 180" class="chart">
          <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.38"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/></linearGradient></defs>
          <path id="area" d="M0,145 C80,130 120,105 180,112 C250,120 300,68 380,60 C460,52 520,28 600,20 L600,180 L0,180 Z" fill="url(#g)" />
          <path id="line" d="M0,145 C80,130 120,105 180,112 C250,120 300,68 380,60 C460,52 520,28 600,20" fill="none" stroke="#38bdf8" stroke-width="3" />
        </svg>
      </section>
      <section class="panel">
        <div class="panel-head"><h3>Recent Upgrades</h3></div>
        <table>
          <thead><tr><th>Company</th><th>Plan</th><th>MRR</th><th>Status</th></tr></thead>
          <tbody>
            <tr><td>Linear Studio</td><td>Enterprise</td><td>$2,400</td><td><span class="tag ok">Paid</span></td></tr>
            <tr><td>Kite Health</td><td>Growth</td><td>$640</td><td><span class="tag ok">Paid</span></td></tr>
            <tr><td>Northwind AI</td><td>Enterprise</td><td>$3,100</td><td><span class="tag warn">Pending</span></td></tr>
          </tbody>
        </table>
      </section>
    </main>
  </div>
</body>
</html>`,
  },
  {
    path: 'styles.css',
    language: 'css',
    content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif; background: #0c0e14; color: #f1f5f9; }
.layout { display: grid; grid-template-columns: 220px 1fr; min-height: 100vh; }
.sidebar { background: #12151f; border-right: 1px solid #1e2433; padding: 20px 14px; display: flex; flex-direction: column; gap: 22px; }
.logo { font-weight: 800; font-size: 17px; padding: 0 10px; color: #38bdf8; }
.sidebar nav { display: grid; gap: 4px; }
.sidebar nav a { color: #94a3b8; text-decoration: none; padding: 9px 10px; border-radius: 9px; font-size: 14px; }
.sidebar nav a.active, .sidebar nav a:hover { background: #1b2030; color: #fff; }
.side-foot { margin-top: auto; padding: 12px; border-radius: 10px; background: #171b27; font-size: 12px; color: #cbd5e1; }
.side-foot span { color: #64748b; }
.main { padding: 28px 32px; display: grid; gap: 20px; align-content: start; }
.top { display: flex; justify-content: space-between; align-items: center; }
h1 { font-size: 24px; letter-spacing: -0.02em; }
.top p { color: #64748b; font-size: 13px; }
.range-group { display: flex; gap: 4px; background: #151924; padding: 4px; border-radius: 10px; border: 1px solid #22293a; }
.range { background: transparent; color: #94a3b8; border: none; padding: 6px 12px; border-radius: 7px; font-size: 12px; font-weight: 600; cursor: pointer; }
.range.active { background: #263047; color: #fff; }
.kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
.kpi { background: #131722; border: 1px solid #1f2637; border-radius: 14px; padding: 16px; }
.kpi small { color: #64748b; font-size: 12px; }
.kpi strong { display: block; font-size: 24px; margin: 6px 0 4px; letter-spacing: -0.03em; }
.pos { color: #4ade80; font-size: 12px; font-weight: 600; }
.panel { background: #131722; border: 1px solid #1f2637; border-radius: 14px; padding: 18px; }
.panel-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.panel-head h3 { font-size: 15px; }
.pill { background: rgba(56,189,248,.14); color: #38bdf8; padding: 3px 9px; border-radius: 99px; font-size: 11px; font-weight: 600; }
.chart { width: 100%; height: 170px; display: block; }
table { width: 100%; border-collapse: collapse; font-size: 13px; }
th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #1e2536; }
th { color: #64748b; font-weight: 500; font-size: 12px; }
.tag { padding: 3px 8px; border-radius: 99px; font-size: 11px; font-weight: 600; }
.tag.ok { background: rgba(74,222,128,.12); color: #4ade80; }
.tag.warn { background: rgba(251,191,36,.12); color: #fbbf24; }
@media (max-width: 780px) { .layout { grid-template-columns: 1fr; } .sidebar { display: none; } .kpis { grid-template-columns: repeat(2, 1fr); } }`,
  },
  {
    path: 'app.js',
    language: 'js',
    content: `const presets = {
  '7d': { mrr: '$142,800', cust: '3,482', churn: '1.4%', acv: '$410' },
  '30d': { mrr: '$518,400', cust: '3,790', churn: '1.2%', acv: '$428' },
  '90d': { mrr: '$1,490,200', cust: '4,210', churn: '1.1%', acv: '$442' }
};
document.querySelectorAll('.range').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.range').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const p = presets[btn.dataset.range];
    document.getElementById('mrr').textContent = p.mrr;
    document.getElementById('cust').textContent = p.cust;
    document.getElementById('churn').textContent = p.churn;
    document.getElementById('acv').textContent = p.acv;
    console.log('Loaded timeframe:', btn.dataset.range);
  });
});`,
  },
]

/* --------------------------------------------------------------------------
   3. Kanban Flow Board
   -------------------------------------------------------------------------- */
const kanbanFiles: ProjectFile[] = [
  {
    path: 'index.html',
    language: 'html',
    content: `<!doctype html>
<html lang="en">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>FlowBoard — Kanban</title></head>
<body>
  <header class="hdr">
    <div class="title"><span>▤</span> FlowBoard · Sprint 14</div>
    <form id="addForm" class="add-form">
      <input id="taskInput" placeholder="Add a new task..." required />
      <button type="submit">+ Add</button>
    </form>
  </header>
  <main class="board" id="board"></main>
</body>
</html>`,
  },
  {
    path: 'styles.css',
    language: 'css',
    content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif; background: #f5f3ee; color: #1c1c1c; min-height: 100vh; }
.hdr { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 18px 24px; background: #fff; border-bottom: 1px solid #e5e1d8; flex-wrap: wrap; }
.title { font-weight: 800; font-size: 17px; display: flex; align-items: center; gap: 8px; }
.add-form { display: flex; gap: 8px; }
.add-form input { height: 36px; padding: 0 12px; border: 1px solid #ddd7ca; border-radius: 9px; width: 220px; outline: none; font-size: 13px; }
.add-form button { height: 36px; padding: 0 14px; border: none; border-radius: 9px; background: #1c1c1c; color: #fff; font-weight: 600; cursor: pointer; }
.board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; padding: 24px; max-width: 1120px; margin: 0 auto; }
.col { background: #ece8df; border-radius: 14px; padding: 14px; display: flex; flex-direction: column; gap: 10px; min-height: 360px; }
.col-head { display: flex; justify-content: space-between; font-size: 13px; font-weight: 700; color: #44403c; padding: 2px 4px; }
.count { background: rgba(0,0,0,.08); padding: 1px 8px; border-radius: 99px; font-size: 11px; }
.card { background: #fff; border: 1px solid #e2ddd2; border-radius: 11px; padding: 12px; box-shadow: 0 1px 3px rgba(0,0,0,.04); }
.card-tag { display: inline-block; font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 5px; margin-bottom: 6px; text-transform: uppercase; }
.tag-design { background: #fce7f3; color: #be185d; }
.tag-eng { background: #dbeafe; color: #1d4ed8; }
.tag-ops { background: #dcfce7; color: #15803d; }
.card p { font-size: 13.5px; font-weight: 500; margin-bottom: 10px; }
.card-actions { display: flex; justify-content: space-between; gap: 6px; }
.card-actions button { border: 1px solid #e5e1d8; background: #faf9f6; border-radius: 6px; padding: 3px 8px; font-size: 11px; cursor: pointer; }
.card-actions button:hover { background: #efece5; }
@media (max-width: 720px) { .board { grid-template-columns: 1fr; } }`,
  },
  {
    path: 'app.js',
    language: 'js',
    content: `const cols = ['Todo', 'In Progress', 'Done'];
let tasks = [
  { id: 1, col: 'Todo', tag: 'design', text: 'Refine onboarding gradient hero' },
  { id: 2, col: 'Todo', tag: 'eng', text: 'Add keyboard shortcut hints' },
  { id: 3, col: 'In Progress', tag: 'eng', text: 'Build real-time preview compiler' },
  { id: 4, col: 'Done', tag: 'ops', text: 'Configure CI preview deployments' }
];
function render() {
  const board = document.getElementById('board');
  board.innerHTML = cols.map((col) => {
    const items = tasks.filter((t) => t.col === col);
    return '<section class="col"><div class="col-head"><span>' + col + '</span><span class="count">' + items.length + '</span></div>' +
      items.map((t) => {
        const idx = cols.indexOf(t.col);
        return '<div class="card"><span class="card-tag tag-' + t.tag + '">' + t.tag + '</span><p>' + t.text + '</p><div class="card-actions">' +
          (idx > 0 ? '<button onclick="moveTask(' + t.id + ',-1)">← Back</button>' : '<span></span>') +
          (idx < cols.length - 1 ? '<button onclick="moveTask(' + t.id + ',1)">Move →</button>' : '<button onclick="delTask(' + t.id + ')">Archive</button>') +
          '</div></div>';
      }).join('') + '</section>';
  }).join('');
}
window.moveTask = (id, dir) => {
  const t = tasks.find((x) => x.id === id);
  if (!t) return;
  const next = cols[cols.indexOf(t.col) + dir];
  if (next) t.col = next;
  render();
};
window.delTask = (id) => {
  tasks = tasks.filter((x) => x.id !== id);
  render();
};
document.getElementById('addForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('taskInput');
  const val = input.value.trim();
  if (!val) return;
  tasks.unshift({ id: Date.now(), col: 'Todo', tag: 'eng', text: val });
  input.value = '';
  render();
});
render();`,
  },
]

/* --------------------------------------------------------------------------
   4. Creative Studio Portfolio
   -------------------------------------------------------------------------- */
const studioFiles: ProjectFile[] = [
  {
    path: 'index.html',
    language: 'html',
    content: `<!doctype html>
<html lang="en">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>Kanso — Digital Design Studio</title></head>
<body>
  <header class="hdr">
    <strong>KANSO®</strong>
    <nav><a href="#work">Work</a><a href="#about">Studio</a><a href="#contact">Contact</a></nav>
  </header>
  <section class="hero">
    <p class="eyebrow">COPENHAGEN · TOKYO · REMOTE</p>
    <h1>We craft calm, iconic digital products for ambitious founders.</h1>
    <button class="cta" onclick="document.getElementById('work').scrollIntoView({behavior:'smooth'})">Explore selected work ↓</button>
  </section>
  <section class="work" id="work">
    <article class="case c1"><span>01 / FINTECH</span><h2>Monarch Private Bank</h2><p>Identity system, iOS app & marketing flagship.</p></article>
    <article class="case c2"><span>02 / AI TOOLS</span><h2>Relay Voice Notes</h2><p>Ambient dictation experience for creatives.</p></article>
    <article class="case c3"><span>03 / COMMERCE</span><h2>Sora Ceramics</h2><p>Editorial storefront & tactile checkout flow.</p></article>
    <article class="case c4"><span>04 / CLIMATE</span><h2>Verve Grid</h2><p>Home energy dashboard & mobile controls.</p></article>
  </section>
  <footer id="contact">
    <h2>Let’s build something timeless.</h2>
    <a href="mailto:hello@kanso.studio">hello@kanso.studio →</a>
  </footer>
</body>
</html>`,
  },
  {
    path: 'styles.css',
    language: 'css',
    content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif; background: #f4f1ea; color: #161513; }
.hdr { display: flex; justify-content: space-between; align-items: center; padding: 24px 36px; font-size: 13px; letter-spacing: 0.04em; }
.hdr nav { display: flex; gap: 22px; }
.hdr a { text-decoration: none; color: inherit; opacity: .75; }
.hero { max-width: 920px; padding: 72px 36px 56px; }
.eyebrow { font-size: 11px; font-weight: 700; letter-spacing: .12em; opacity: .55; margin-bottom: 16px; }
h1 { font-size: clamp(32px, 5.4vw, 58px); line-height: 1.04; letter-spacing: -0.04em; font-weight: 700; margin-bottom: 26px; }
.cta { background: #161513; color: #fff; border: none; padding: 12px 20px; border-radius: 99px; font-weight: 600; cursor: pointer; }
.work { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px; padding: 0 36px 64px; }
.case { border-radius: 20px; padding: 34px; min-height: 230px; display: flex; flex-direction: column; justify-content: flex-end; color: #fff; transition: transform .2s ease; }
.case:hover { transform: translateY(-3px); }
.case span { font-size: 11px; letter-spacing: .1em; opacity: .8; margin-bottom: 8px; }
.case h2 { font-size: 26px; letter-spacing: -0.03em; margin-bottom: 4px; }
.case p { opacity: .85; font-size: 14px; }
.c1 { background: linear-gradient(135deg, #1f2937, #0f172a); }
.c2 { background: linear-gradient(135deg, #4f46e5, #ec4899); }
.c3 { background: linear-gradient(135deg, #b45309, #ea580c); }
.c4 { background: linear-gradient(135deg, #047857, #0d9488); }
footer { border-top: 1px solid #dfd9cd; padding: 48px 36px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
footer h2 { font-size: 28px; letter-spacing: -0.03em; }
footer a { color: #161513; font-size: 18px; font-weight: 600; }
@media (max-width: 700px) { .work { grid-template-columns: 1fr; padding: 0 20px 48px; } }`,
  },
  { path: 'app.js', language: 'js', content: `console.log('Kanso portfolio initialized');` },
]

/* --------------------------------------------------------------------------
   5. Habit & Focus Tracker
   -------------------------------------------------------------------------- */
const habitFiles: ProjectFile[] = [
  {
    path: 'index.html',
    language: 'html',
    content: `<!doctype html>
<html lang="en">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>Cadence — Habit & Focus</title></head>
<body>
  <div class="app">
    <header>
      <div><h1>Cadence</h1><p>Daily rituals & deep focus timer</p></div>
      <div class="streak">🔥 <span id="streakNum">12</span> day streak</div>
    </header>
    <div class="grid">
      <section class="card timer-card">
        <small>FOCUS SESSION</small>
        <div class="clock" id="clock">25:00</div>
        <div class="btn-row">
          <button id="toggleTimer" class="primary">Start Focus</button>
          <button id="resetTimer" class="ghost">Reset</button>
        </div>
      </section>
      <section class="card">
        <div class="card-head"><h3>Today’s Habits</h3><span id="progress">2/4 done</span></div>
        <ul id="habitList"></ul>
      </section>
    </div>
  </div>
</body>
</html>`,
  },
  {
    path: 'styles.css',
    language: 'css',
    content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif; background: #fef9f3; color: #1c1917; min-height: 100vh; padding: 28px; }
.app { max-width: 820px; margin: 0 auto; display: grid; gap: 22px; }
header { display: flex; justify-content: space-between; align-items: center; }
h1 { font-size: 28px; letter-spacing: -0.03em; }
header p { color: #78716c; font-size: 13.5px; }
.streak { background: #fff; border: 1px solid #f0e6d8; padding: 8px 14px; border-radius: 99px; font-weight: 700; font-size: 13px; }
.grid { display: grid; grid-template-columns: 1fr 1.25fr; gap: 18px; }
.card { background: #fff; border: 1px solid #ede5d8; border-radius: 20px; padding: 24px; box-shadow: 0 8px 24px -16px rgba(0,0,0,.12); }
.timer-card { text-align: center; display: flex; flex-direction: column; justify-content: center; gap: 16px; }
.timer-card small { font-size: 11px; letter-spacing: .1em; color: #a8a29e; font-weight: 700; }
.clock { font-size: 52px; font-weight: 800; letter-spacing: -0.04em; font-variant-numeric: tabular-nums; color: #ea580c; }
.btn-row { display: flex; justify-content: center; gap: 8px; }
button { font-family: inherit; cursor: pointer; font-weight: 600; font-size: 13.5px; border-radius: 10px; padding: 10px 16px; border: none; }
.primary { background: #ea580c; color: #fff; }
.ghost { background: #f5f0e8; color: #57534e; }
.card-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
.card-head span { font-size: 12px; color: #78716c; font-weight: 600; }
ul { list-style: none; display: grid; gap: 9px; }
li { display: flex; align-items: center; gap: 10px; padding: 11px 12px; border-radius: 12px; border: 1px solid #f1eae0; cursor: pointer; font-size: 14px; transition: all .15s; }
li.done { background: #fff7ed; border-color: #fed7aa; color: #9a3412; text-decoration: line-through; }
.check { width: 20px; height: 20px; border-radius: 50%; border: 2px solid #d6d3d1; display: grid; place-items: center; font-size: 11px; }
li.done .check { background: #ea580c; border-color: #ea580c; color: #fff; }
@media (max-width: 680px) { .grid { grid-template-columns: 1fr; } }`,
  },
  {
    path: 'app.js',
    language: 'js',
    content: `const habits = [
  { text: 'Morning walk (20 min)', done: true },
  { text: 'Deep work block', done: true },
  { text: 'Read 15 pages', done: false },
  { text: 'Journal reflection', done: false }
];
function renderHabits() {
  const list = document.getElementById('habitList');
  const doneCount = habits.filter((h) => h.done).length;
  document.getElementById('progress').textContent = doneCount + '/' + habits.length + ' done';
  list.innerHTML = habits.map((h, i) =>
    '<li class="' + (h.done ? 'done' : '') + '" onclick="toggleHabit(' + i + ')"><span class="check">' + (h.done ? '✓' : '') + '</span>' + h.text + '</li>'
  ).join('');
}
window.toggleHabit = (i) => { habits[i].done = !habits[i].done; renderHabits(); };
renderHabits();

let seconds = 25 * 60, timer = null;
const clockEl = document.getElementById('clock');
const toggleBtn = document.getElementById('toggleTimer');
function draw() {
  clockEl.textContent = String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}
toggleBtn.addEventListener('click', () => {
  if (timer) { clearInterval(timer); timer = null; toggleBtn.textContent = 'Resume'; return; }
  toggleBtn.textContent = 'Pause';
  timer = setInterval(() => { if (seconds > 0) { seconds--; draw(); } }, 1000);
});
document.getElementById('resetTimer').addEventListener('click', () => {
  clearInterval(timer); timer = null; seconds = 25 * 60; draw(); toggleBtn.textContent = 'Start Focus';
});`,
  },
]

/* --------------------------------------------------------------------------
   6. Roast & Co. Coffee Storefront
   -------------------------------------------------------------------------- */
const coffeeFiles: ProjectFile[] = [
  {
    path: 'index.html',
    language: 'html',
    content: `<!doctype html>
<html lang="en">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>Roast & Co. — Small-Batch Coffee</title></head>
<body>
  <header class="hdr">
    <strong>ROAST & CO.</strong>
    <button class="cart-btn" id="cartBtn">Bag (<span id="cartCount">0</span>)</button>
  </header>
  <section class="hero">
    <h1>Single-origin coffee, roasted every Tuesday.</h1>
    <p>Direct-trade micro-lots sourced from Ethiopia, Colombia, and Guatemala.</p>
  </section>
  <section class="products" id="products"></section>
  <div class="toast" id="toast"></div>
</body>
</html>`,
  },
  {
    path: 'styles.css',
    language: 'css',
    content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif; background: #f8f5f0; color: #221d18; }
.hdr { display: flex; justify-content: space-between; align-items: center; padding: 20px 32px; border-bottom: 1px solid #e6dfd5; }
.hdr strong { letter-spacing: .12em; font-size: 14px; }
.cart-btn { background: #221d18; color: #fff; border: none; padding: 8px 16px; border-radius: 99px; font-weight: 600; cursor: pointer; }
.hero { max-width: 720px; padding: 54px 32px 32px; }
.hero h1 { font-size: clamp(30px, 5vw, 48px); line-height: 1.08; letter-spacing: -0.03em; margin-bottom: 12px; }
.hero p { color: #6f6256; font-size: 16px; }
.products { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; padding: 12px 32px 56px; }
.card { background: #fff; border: 1px solid #e8e1d7; border-radius: 18px; overflow: hidden; display: flex; flex-direction: column; }
.bag { height: 150px; display: grid; place-items: center; color: #fff; font-weight: 800; letter-spacing: .08em; font-size: 18px; }
.info { padding: 18px; display: grid; gap: 6px; }
.info small { color: #8c7a6b; font-size: 12px; }
.row { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; }
.row button { background: #221d18; color: #fff; border: none; padding: 7px 12px; border-radius: 8px; font-weight: 600; font-size: 12.5px; cursor: pointer; }
.toast { position: fixed; bottom: 20px; right: 20px; background: #221d18; color: #fff; padding: 10px 16px; border-radius: 10px; font-size: 13px; opacity: 0; transition: opacity .2s; pointer-events: none; }
.toast.show { opacity: 1; }
@media (max-width: 720px) { .products { grid-template-columns: 1fr; } }`,
  },
  {
    path: 'app.js',
    language: 'js',
    content: `const items = [
  { name: 'Yirgacheffe Bloom', origin: 'Ethiopia · Washed', price: 22, color: 'linear-gradient(135deg,#9a3412,#ea580c)' },
  { name: 'Huila Velvet', origin: 'Colombia · Honey', price: 20, color: 'linear-gradient(135deg,#3f3f46,#18181b)' },
  { name: 'Antigua Gold', origin: 'Guatemala · Natural', price: 24, color: 'linear-gradient(135deg,#065f46,#10b981)' }
];
let bag = 0;
const toast = document.getElementById('toast');
function showToast(msg) {
  toast.textContent = msg; toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 1800);
}
window.addBag = (name) => {
  bag++; document.getElementById('cartCount').textContent = bag;
  showToast('Added ' + name + ' to bag');
};
document.getElementById('products').innerHTML = items.map((p) =>
  '<div class="card"><div class="bag" style="background:' + p.color + '">' + p.name.split(' ')[0].toUpperCase() + '</div>' +
  '<div class="info"><strong>' + p.name + '</strong><small>' + p.origin + '</small>' +
  '<div class="row"><strong>$' + p.price + '</strong><button onclick="addBag(\\'' + p.name + '\\')">Add to bag</button></div></div></div>'
).join('');`,
  },
]

export const COMMUNITY_TEMPLATES: Project[] = [
  {
    id: 'tpl-aura',
    name: 'Aura Analytics',
    description: 'Editorial SaaS landing page with interactive billing toggle and KPI dashboard preview.',
    prompt: 'Build a modern SaaS landing page for an AI product analytics startup called Aura with a pricing toggle',
    category: 'SaaS',
    visibility: 'public',
    author: 'Maya Lin',
    authorInitials: 'ML',
    remixes: 2418,
    accent: '#5b5cf6',
    gradient: 'linear-gradient(135deg, #5b5cf6, #ec4899)',
    createdAt: now - 86400_000 * 6,
    updatedAt: now - 86400_000 * 1,
    files: auraFiles,
    messages: [
      {
        id: 'm1',
        role: 'user',
        content: 'Build a modern SaaS landing page for an AI product analytics startup called Aura with a pricing toggle',
        timestamp: now - 86400_000 * 6,
        mode: 'build',
      },
      {
        id: 'm2',
        role: 'assistant',
        content:
          "I've built **Aura**, a clean SaaS landing page with a gradient hero, embedded KPI analytics mock, 3-column feature grid, and an interactive monthly/yearly pricing switcher.",
        timestamp: now - 86400_000 * 6 + 4000,
        thought: 'Structured a warm editorial layout with sticky blurred nav, clear hierarchy, responsive CSS grid, and JS toggle state for billing plans.',
        thoughtDuration: 4,
        actions: [
          { type: 'create', path: 'index.html' },
          { type: 'create', path: 'styles.css' },
          { type: 'create', path: 'app.js' },
        ],
        snapshotId: 'snap-aura-1',
      },
    ],
    snapshots: [makeSnapshot('snap-aura-1', 'Initial Aura SaaS build', auraFiles, 86400_000 * 6)],
  },
  {
    id: 'tpl-pulse',
    name: 'Pulse Revenue',
    description: 'Dark executive telemetry dashboard with interactive timeframe switcher and upgrade table.',
    prompt: 'Create a dark mode SaaS revenue dashboard with MRR metrics, SVG chart, and timeframe buttons',
    category: 'Dashboards',
    visibility: 'public',
    author: 'Devon Cole',
    authorInitials: 'DC',
    remixes: 1934,
    accent: '#38bdf8',
    gradient: 'linear-gradient(135deg, #0ea5e9, #6366f1)',
    createdAt: now - 86400_000 * 5,
    updatedAt: now - 86400_000 * 2,
    files: pulseFiles,
    messages: [
      {
        id: 'mp1',
        role: 'user',
        content: 'Create a dark mode SaaS revenue dashboard with MRR metrics, SVG chart, and timeframe buttons',
        timestamp: now - 86400_000 * 5,
      },
      {
        id: 'mp2',
        role: 'assistant',
        content: 'Built **Pulse Revenue** with a sleek dark sidebar layout, interactive 7D / 30D / 90D KPI updates, smooth SVG area chart, and recent upgrades table.',
        timestamp: now - 86400_000 * 5 + 3200,
        actions: [
          { type: 'create', path: 'index.html' },
          { type: 'create', path: 'styles.css' },
          { type: 'create', path: 'app.js' },
        ],
        snapshotId: 'snap-pulse-1',
      },
    ],
    snapshots: [makeSnapshot('snap-pulse-1', 'Initial Pulse dashboard', pulseFiles, 86400_000 * 5)],
  },
  {
    id: 'tpl-kanban',
    name: 'FlowBoard Kanban',
    description: 'Interactive sprint task board where you can add tasks and move cards across columns.',
    prompt: 'Build an interactive Kanban board with Todo, In Progress, and Done columns plus task creation',
    category: 'Productivity',
    visibility: 'public',
    author: 'Nadia Patel',
    authorInitials: 'NP',
    remixes: 1620,
    accent: '#2563eb',
    gradient: 'linear-gradient(135deg, #2563eb, #06b6d4)',
    createdAt: now - 86400_000 * 4,
    updatedAt: now - 86400_000 * 1,
    files: kanbanFiles,
    messages: [
      {
        id: 'mk1',
        role: 'user',
        content: 'Build an interactive Kanban board with Todo, In Progress, and Done columns plus task creation',
        timestamp: now - 86400_000 * 4,
      },
      {
        id: 'mk2',
        role: 'assistant',
        content: 'Created **FlowBoard Kanban** with live task creation, colored category tags, and column movement controls.',
        timestamp: now - 86400_000 * 4 + 3000,
        actions: [
          { type: 'create', path: 'index.html' },
          { type: 'create', path: 'styles.css' },
          { type: 'create', path: 'app.js' },
        ],
        snapshotId: 'snap-kanban-1',
      },
    ],
    snapshots: [makeSnapshot('snap-kanban-1', 'Initial FlowBoard build', kanbanFiles, 86400_000 * 4)],
  },
  {
    id: 'tpl-studio',
    name: 'Kanso Studio',
    description: 'Minimalist creative agency portfolio with bold typography and gradient case study cards.',
    prompt: 'Design a minimalist creative agency portfolio website with bold case study cards',
    category: 'Portfolios',
    visibility: 'public',
    author: 'Sora Sato',
    authorInitials: 'SS',
    remixes: 1205,
    accent: '#ec4899',
    gradient: 'linear-gradient(135deg, #ec4899, #f97316)',
    createdAt: now - 86400_000 * 9,
    updatedAt: now - 86400_000 * 3,
    files: studioFiles,
    messages: [
      {
        id: 'ms1',
        role: 'user',
        content: 'Design a minimalist creative agency portfolio website with bold case study cards',
        timestamp: now - 86400_000 * 9,
      },
      {
        id: 'ms2',
        role: 'assistant',
        content: 'Built **Kanso Studio**, a warm editorial portfolio with oversized display typography and responsive gradient case-study cards.',
        timestamp: now - 86400_000 * 9 + 2800,
        actions: [
          { type: 'create', path: 'index.html' },
          { type: 'create', path: 'styles.css' },
          { type: 'create', path: 'app.js' },
        ],
        snapshotId: 'snap-studio-1',
      },
    ],
    snapshots: [makeSnapshot('snap-studio-1', 'Initial Kanso portfolio', studioFiles, 86400_000 * 9)],
  },
  {
    id: 'tpl-habit',
    name: 'Cadence Focus',
    description: 'Warm daily habit checklist paired with a real working 25-minute Pomodoro timer.',
    prompt: 'Make a habit tracker app with a working Pomodoro focus timer and streak counter',
    category: 'Productivity',
    visibility: 'public',
    author: 'Liam Burke',
    authorInitials: 'LB',
    remixes: 982,
    accent: '#ea580c',
    gradient: 'linear-gradient(135deg, #f97316, #fbbf24)',
    createdAt: now - 86400_000 * 7,
    updatedAt: now - 86400_000 * 2,
    files: habitFiles,
    messages: [
      {
        id: 'mh1',
        role: 'user',
        content: 'Make a habit tracker app with a working Pomodoro focus timer and streak counter',
        timestamp: now - 86400_000 * 7,
      },
      {
        id: 'mh2',
        role: 'assistant',
        content: 'I created **Cadence Focus** with a live countdown focus timer (start, pause, reset), interactive daily habit toggles, and completion counter.',
        timestamp: now - 86400_000 * 7 + 2500,
        actions: [
          { type: 'create', path: 'index.html' },
          { type: 'create', path: 'styles.css' },
          { type: 'create', path: 'app.js' },
        ],
        snapshotId: 'snap-habit-1',
      },
    ],
    snapshots: [makeSnapshot('snap-habit-1', 'Initial Cadence app', habitFiles, 86400_000 * 7)],
  },
  {
    id: 'tpl-coffee',
    name: 'Roast & Co.',
    description: 'Artisanal coffee storefront with single-origin product cards and working bag counter.',
    prompt: 'Create a boutique coffee e-commerce store with add-to-bag toast notifications',
    category: 'E-commerce',
    visibility: 'public',
    author: 'Elena Ross',
    authorInitials: 'ER',
    remixes: 874,
    accent: '#b45309',
    gradient: 'linear-gradient(135deg, #9a3412, #d97706)',
    createdAt: now - 86400_000 * 10,
    updatedAt: now - 86400_000 * 4,
    files: coffeeFiles,
    messages: [
      {
        id: 'mc1',
        role: 'user',
        content: 'Create a boutique coffee e-commerce store with add-to-bag toast notifications',
        timestamp: now - 86400_000 * 10,
      },
      {
        id: 'mc2',
        role: 'assistant',
        content: 'Built **Roast & Co.**, a warm e-commerce storefront with micro-lot cards, live bag count, and toast notifications.',
        timestamp: now - 86400_000 * 10 + 3000,
        actions: [
          { type: 'create', path: 'index.html' },
          { type: 'create', path: 'styles.css' },
          { type: 'create', path: 'app.js' },
        ],
        snapshotId: 'snap-coffee-1',
      },
    ],
    snapshots: [makeSnapshot('snap-coffee-1', 'Initial Roast & Co. store', coffeeFiles, 86400_000 * 10)],
  },
]
