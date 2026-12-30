import type { ChatAction, Project, ProjectFile } from '../types'
import { COMMUNITY_TEMPLATES } from './templates'

function titleFromPrompt(prompt: string): string {
  const cleaned = prompt
    .replace(/^(build|create|make|design|generate)\s+(a|an|me|the)?\s*/i, '')
    .replace(/[^a-zA-Z0-9\s&-]/g, '')
    .trim()
  if (!cleaned) return 'New Lovable App'
  const words = cleaned.split(/\s+/).slice(0, 3)
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c))
}

function detectAccent(prompt: string): { accent: string; accent2: string; gradient: string } {
  const p = prompt.toLowerCase()
  if (p.includes('green') || p.includes('emerald') || p.includes('eco') || p.includes('health'))
    return { accent: '#059669', accent2: '#0d9488', gradient: 'linear-gradient(135deg,#059669,#14b8a6)' }
  if (p.includes('orange') || p.includes('coral') || p.includes('food') || p.includes('bakery') || p.includes('coffee'))
    return { accent: '#ea580c', accent2: '#f59e0b', gradient: 'linear-gradient(135deg,#ea580c,#fb923c)' }
  if (p.includes('pink') || p.includes('rose') || p.includes('fashion') || p.includes('beauty'))
    return { accent: '#ec4899', accent2: '#a855f7', gradient: 'linear-gradient(135deg,#ec4899,#a855f7)' }
  if (p.includes('blue') || p.includes('ocean') || p.includes('crypto') || p.includes('fintech'))
    return { accent: '#2563eb', accent2: '#06b6d4', gradient: 'linear-gradient(135deg,#2563eb,#06b6d4)' }
  return { accent: '#5b5cf6', accent2: '#ec4899', gradient: 'linear-gradient(135deg,#4f46e5,#ec4899)' }
}

/**
 * Generates a brand-new starter project tailored to the user's prompt.
 * Matches smart template archetypes when relevant, or creates a custom interactive landing app.
 */
export function createProjectFromPrompt(
  prompt: string,
  visibility: 'public' | 'private' = 'public'
): Project {
  const p = prompt.toLowerCase()
  const now = Date.now()
  const id = 'proj-' + now + '-' + Math.random().toString(36).slice(2, 6)
  const name = titleFromPrompt(prompt)
  const { accent, accent2, gradient } = detectAccent(prompt)

  // Pick a matching rich archetype when keywords strongly align
  let baseTemplate: Project | null = null
  if (p.includes('dashboard') || p.includes('analytics') || p.includes('metrics') || p.includes('crypto')) {
    baseTemplate = COMMUNITY_TEMPLATES.find((t) => t.id === 'tpl-pulse') || null
  } else if (p.includes('kanban') || p.includes('task') || p.includes('todo') || p.includes('board')) {
    baseTemplate = COMMUNITY_TEMPLATES.find((t) => t.id === 'tpl-kanban') || null
  } else if (p.includes('habit') || p.includes('timer') || p.includes('pomodoro') || p.includes('focus')) {
    baseTemplate = COMMUNITY_TEMPLATES.find((t) => t.id === 'tpl-habit') || null
  } else if (p.includes('store') || p.includes('shop') || p.includes('ecommerce') || p.includes('e-commerce') || p.includes('coffee')) {
    baseTemplate = COMMUNITY_TEMPLATES.find((t) => t.id === 'tpl-coffee') || null
  } else if (p.includes('portfolio') || p.includes('agency') || p.includes('studio')) {
    baseTemplate = COMMUNITY_TEMPLATES.find((t) => t.id === 'tpl-studio') || null
  }

  let files: ProjectFile[]
  if (baseTemplate) {
    files = baseTemplate.files.map((f) => {
      if (f.path === 'index.html') {
        return {
          ...f,
          content: f.content.replace(/<title>.*?<\/title>/, `<title>${escapeHtml(name)}</title>`),
        }
      }
      return { ...f }
    })
  } else {
    const safeName = escapeHtml(name)
    const safePrompt = escapeHtml(prompt)
    const isDark = p.includes('dark')
    files = [
      {
        path: 'index.html',
        language: 'html',
        content: `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeName}</title>
</head>
<body>
  <header class="nav">
    <div class="wrap nav-inner">
      <div class="brand"><span class="dot"></span>${safeName}</div>
      <nav>
        <a href="#features">Highlights</a>
        <a href="#demo">Live Demo</a>
        <a href="#contact">Contact</a>
      </nav>
      <button class="btn-primary" id="joinBtn">Get started</button>
    </div>
  </header>

  <main>
    <section class="hero">
      <div class="wrap">
        <span class="badge">✨ Built with Lovable</span>
        <h1>${safeName}</h1>
        <p class="subtitle">${safePrompt}</p>
        <div class="cta-row">
          <button class="btn-primary btn-lg" onclick="document.getElementById('contact').scrollIntoView({behavior:'smooth'})">Start now →</button>
          <button class="btn-secondary btn-lg" id="themeBtn">Toggle theme</button>
        </div>
      </div>
    </section>

    <section class="wrap grid" id="features">
      <article class="card"><div class="emoji">🚀</div><h3>Fast by default</h3><p>Designed to feel responsive, clean, and effortless across desktop, tablet, and mobile.</p></article>
      <article class="card"><div class="emoji">🎨</div><h3>Tailored aesthetic</h3><p>Crafted typography, balanced spacing, and accessible contrast tuned to your idea.</p></article>
      <article class="card"><div class="emoji">⚡</div><h3>Interactive state</h3><p>Includes live JavaScript interactions ready to extend with your API or database.</p></article>
    </section>

    <section class="wrap demo-box" id="demo">
      <div>
        <h2>Interactive Counter & Quick Note</h2>
        <p>Test live DOM updates right inside the Lovable preview.</p>
      </div>
      <div class="counter-ui">
        <button id="dec">−</button>
        <strong id="countVal">1</strong>
        <button id="inc">+</button>
      </div>
    </section>

    <section class="wrap contact" id="contact">
      <h2>Stay in the loop</h2>
      <form id="waitlistForm">
        <input type="email" id="emailInput" placeholder="you@company.com" required />
        <button class="btn-primary" type="submit">Join waitlist</button>
      </form>
      <p id="formMsg" class="msg"></p>
    </section>
  </main>
</body>
</html>`,
      },
      {
        path: 'styles.css',
        language: 'css',
        content: `:root {
  --bg: ${isDark ? '#0f1117' : '#f8f6f1'};
  --surface: ${isDark ? '#181b25' : '#ffffff'};
  --ink: ${isDark ? '#f4f4f8' : '#1c1c1c'};
  --muted: ${isDark ? '#98a0b3' : '#66635e'};
  --border: ${isDark ? '#272c3a' : '#e6e2d8'};
  --accent: ${accent};
  --accent-2: ${accent2};
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif; background: var(--bg); color: var(--ink); line-height: 1.5; transition: background .2s, color .2s; }
body.dark { --bg: #0f1117; --surface: #181b25; --ink: #f4f4f8; --muted: #98a0b3; --border: #272c3a; }
.wrap { max-width: 1020px; margin: 0 auto; padding: 0 24px; }
.nav { border-bottom: 1px solid var(--border); background: var(--surface); position: sticky; top: 0; }
.nav-inner { height: 62px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.brand { display: flex; align-items: center; gap: 8px; font-weight: 800; font-size: 16px; }
.dot { width: 18px; height: 18px; border-radius: 6px; background: linear-gradient(135deg, var(--accent), var(--accent-2)); }
nav { display: flex; gap: 20px; font-size: 13.5px; color: var(--muted); }
nav a { text-decoration: none; color: inherit; }
button { font-family: inherit; cursor: pointer; font-weight: 600; font-size: 13.5px; border-radius: 10px; padding: 9px 15px; border: none; transition: transform .15s, opacity .15s; }
button:active { transform: scale(.97); }
.btn-primary { background: linear-gradient(135deg, var(--accent), var(--accent-2)); color: #fff; }
.btn-secondary { background: var(--surface); color: var(--ink); border: 1px solid var(--border); }
.btn-lg { padding: 12px 20px; font-size: 14.5px; }
.hero { text-align: center; padding: 78px 0 56px; background: radial-gradient(55% 60% at 50% 0%, color-mix(in srgb, var(--accent) 22%, transparent), transparent); }
.badge { display: inline-block; padding: 5px 12px; border-radius: 99px; background: var(--surface); border: 1px solid var(--border); font-size: 12px; font-weight: 600; margin-bottom: 18px; }
h1 { font-size: clamp(34px, 6vw, 56px); letter-spacing: -0.04em; line-height: 1.06; margin-bottom: 14px; }
.subtitle { max-width: 560px; margin: 0 auto 28px; color: var(--muted); font-size: 16.5px; }
.cta-row { display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; }
.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; margin-bottom: 36px; }
.card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 24px; }
.emoji { font-size: 22px; margin-bottom: 10px; }
.card h3 { font-size: 17px; margin-bottom: 6px; }
.card p { font-size: 13.5px; color: var(--muted); }
.demo-box { display: flex; justify-content: space-between; align-items: center; gap: 20px; background: var(--surface); border: 1px solid var(--border); border-radius: 18px; padding: 24px; margin-bottom: 36px; flex-wrap: wrap; }
.demo-box p { color: var(--muted); font-size: 13.5px; }
.counter-ui { display: flex; align-items: center; gap: 14px; }
.counter-ui button { width: 36px; height: 36px; padding: 0; background: var(--bg); border: 1px solid var(--border); color: var(--ink); font-size: 18px; }
.counter-ui strong { font-size: 22px; min-width: 28px; text-align: center; }
.contact { text-align: center; padding: 48px 24px 72px; }
.contact h2 { font-size: 26px; letter-spacing: -0.03em; margin-bottom: 16px; }
.contact form { display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; }
.contact input { height: 40px; padding: 0 14px; border-radius: 10px; border: 1px solid var(--border); background: var(--surface); color: var(--ink); width: 250px; font-size: 14px; outline: none; }
.msg { margin-top: 10px; font-size: 13px; color: var(--accent); font-weight: 600; }
@media (max-width: 720px) { .grid { grid-template-columns: 1fr; } nav { display: none; } }`,
      },
      {
        path: 'app.js',
        language: 'js',
        content: `let count = 1;
const valEl = document.getElementById('countVal');
document.getElementById('inc').addEventListener('click', () => { count++; valEl.textContent = count; console.log('Counter:', count); });
document.getElementById('dec').addEventListener('click', () => { count = Math.max(0, count - 1); valEl.textContent = count; });
document.getElementById('themeBtn').addEventListener('click', () => {
  document.body.classList.toggle('dark');
  console.log('Theme toggled');
});
document.getElementById('waitlistForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('emailInput').value;
  document.getElementById('formMsg').textContent = '✓ You are on the waitlist, ' + email + '!';
  e.target.reset();
});`,
      },
    ]
  }

  const snapId = 'snap-' + now
  return {
    id,
    name,
    description: prompt.slice(0, 90) + (prompt.length > 90 ? '…' : ''),
    prompt,
    category: baseTemplate?.category || 'SaaS',
    visibility,
    author: 'You',
    authorInitials: 'YO',
    remixes: 0,
    accent,
    gradient,
    createdAt: now,
    updatedAt: now,
    files,
    messages: [
      { id: 'msg-u-' + now, role: 'user', content: prompt, timestamp: now, mode: 'build' },
      {
        id: 'msg-a-' + now,
        role: 'assistant',
        content: `I've generated **${name}** with responsive layout, clean styling, and interactive JavaScript ready to iterate on.\n\nTry asking me to:\n- **Change the color theme** (e.g. "switch to emerald green" or "make it dark mode")\n- **Add a section** (e.g. "add a pricing section" or "add an FAQ")\n- **Update text or headings** (or click the **Select** icon in the toolbar to target any element!)`,
        timestamp: now + 1500,
        mode: 'build',
        thought: `Analyzed "${prompt.slice(0, 72)}", mapped layout archetype${baseTemplate ? ` (${baseTemplate.name})` : ' (custom editorial app)'}, compiled HTML, CSS design tokens, and interactive JS handlers.`,
        thoughtDuration: 3,
        actions: [
          { type: 'create', path: 'index.html' },
          { type: 'create', path: 'styles.css' },
          { type: 'create', path: 'app.js' },
        ],
        snapshotId: snapId,
      },
    ],
    snapshots: [{ id: snapId, label: 'Initial build', timestamp: now, files: files.map((f) => ({ ...f })) }],
  }
}

export function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function nowTimestamp(): number {
  return Date.now()
}

export interface IterativeEditResult {
  reply: string
  thought: string
  thoughtDuration: number
  actions: ChatAction[]
  files: ProjectFile[]
}

/**
 * Applies smart client-side iterative edits to project files based on chat prompts.
 */
export function applyPromptToFiles(
  prompt: string,
  currentFiles: ProjectFile[],
  mode: 'build' | 'plan',
  selectedElement?: string
): IterativeEditResult {
  const p = prompt.toLowerCase()
  const files = currentFiles.map((f) => ({ ...f }))
  const actions: ChatAction[] = []

  if (mode === 'plan') {
    return {
      thought: 'Evaluating project structure, file tree, and requested feature scope without modifying files.',
      thoughtDuration: 2,
      actions: [{ type: 'read', path: 'index.html' }, { type: 'read', path: 'styles.css' }],
      files,
      reply: `Here is my implementation plan for **"${prompt}"**${selectedElement ? ` (targeting \`${selectedElement}\`)` : ''}:\n\n1. **Structure (\`index.html\`)**: Add clean semantic markup with accessible headings and interactive controls.\n2. **Design System (\`styles.css\`)**: Reuse existing CSS variables for spacing, contrast, and responsive breakpoints.\n3. **Behavior (\`app.js\`)**: Wire event listeners with clean console logging for easy debugging.\n\nSwitch to **Build** mode whenever you want me to apply these changes!`,
    }
  }

  const htmlFile = files.find((f) => f.path === 'index.html')
  const cssFile = files.find((f) => f.path === 'styles.css')
  const changes: string[] = []

  // Color theme swaps
  const colorMap: Array<[string[], string, string, string]> = [
    [['emerald', 'green', 'mint', 'forest'], '#059669', '#10b981', 'emerald green'],
    [['purple', 'violet', 'lavender'], '#7c3aed', '#a855f7', 'violet'],
    [['blue', 'ocean', 'sky', 'cyan'], '#2563eb', '#38bdf8', 'ocean blue'],
    [['orange', 'amber', 'sunset', 'warm'], '#ea580c', '#f59e0b', 'warm sunset orange'],
    [['pink', 'rose', 'magenta'], '#db2777', '#ec4899', 'rose pink'],
    [['red', 'crimson'], '#dc2626', '#f97316', 'crimson'],
  ]
  for (const [keys, c1, c2, label] of colorMap) {
    if (keys.some((k) => p.includes(k)) && cssFile) {
      cssFile.content += `\n/* Theme override: ${label} */\n:root { --accent: ${c1}; --accent-2: ${c2}; }\n`
      cssFile.content = cssFile.content.replace(/--accent:\s*#[0-9a-fA-F]{3,8}/, `--accent: ${c1}`)
      actions.push({ type: 'edit', path: 'styles.css' })
      changes.push(`Updated the primary palette to **${label}** (\`${c1}\`)`)
      break
    }
  }

  // Dark mode
  if (p.includes('dark mode') || p.includes('dark theme') || (p.includes('dark') && !p.includes('light'))) {
    if (cssFile) {
      cssFile.content += `\n/* Applied dark mode override */\nbody { background: #0f1117 !important; color: #f4f4f8 !important; }\nheader, .nav, .card, .price-card, .demo-box, .panel, .kpi { background: #181b25 !important; border-color: #272c3a !important; color: #f4f4f8 !important; }\n`
      if (!actions.some((a) => a.path === 'styles.css')) actions.push({ type: 'edit', path: 'styles.css' })
      changes.push('Switched the layout surface and text tokens to **Dark Mode**')
    }
  }

  // Light mode
  if (p.includes('light mode') || p.includes('light theme') || p.includes('warm parchment')) {
    if (cssFile) {
      cssFile.content += `\n/* Light parchment override */\nbody { background: #f7f4ed !important; color: #1c1c1c !important; }\nheader, .nav, .card, .price-card, .demo-box, .panel, .kpi { background: #ffffff !important; border-color: #e6e3da !important; color: #1c1c1c !important; }\n`
      if (!actions.some((a) => a.path === 'styles.css')) actions.push({ type: 'edit', path: 'styles.css' })
      changes.push('Switched surfaces to a clean **warm light** palette')
    }
  }

  // Larger heading
  if ((p.includes('bigger') || p.includes('larger')) && (p.includes('heading') || p.includes('title') || p.includes('hero') || p.includes('h1'))) {
    if (cssFile) {
      cssFile.content += `\nh1 { font-size: clamp(44px, 7vw, 72px) !important; letter-spacing: -0.045em; }\n`
      if (!actions.some((a) => a.path === 'styles.css')) actions.push({ type: 'edit', path: 'styles.css' })
      changes.push('Increased the main hero `h1` scale for stronger visual presence')
    }
  }

  // Change headline text if quoted
  const quoteMatch = prompt.match(/["“]([^"”]{2,80})["”]/)
  if (quoteMatch && htmlFile && (p.includes('title') || p.includes('heading') || p.includes('change') || p.includes('rename'))) {
    htmlFile.content = htmlFile.content.replace(/<h1[^>]*>[\s\S]*?<\/h1>/i, `<h1>${escapeHtml(quoteMatch[1])}</h1>`)
    if (!actions.some((a) => a.path === 'index.html')) actions.push({ type: 'edit', path: 'index.html' })
    changes.push(`Updated the main heading to **"${quoteMatch[1]}"**`)
  }

  // Add FAQ section
  if (p.includes('faq') || p.includes('questions')) {
    if (htmlFile && !htmlFile.content.includes('id="lv-faq"')) {
      const faqHtml = `\n<section id="lv-faq" style="max-width:860px;margin:48px auto;padding:0 24px;font-family:inherit">
  <h2 style="text-align:center;font-size:28px;margin-bottom:22px;letter-spacing:-0.03em">Frequently Asked Questions</h2>
  <details style="background:rgba(128,128,128,0.06);border:1px solid rgba(128,128,128,0.18);border-radius:12px;padding:14px 16px;margin-bottom:10px;cursor:pointer"><summary style="font-weight:600">How quickly can I launch?</summary><p style="margin-top:8px;opacity:.78;font-size:14px">You can customize, preview, and publish your app directly from this workspace in under a minute.</p></details>
  <details style="background:rgba(128,128,128,0.06);border:1px solid rgba(128,128,128,0.18);border-radius:12px;padding:14px 16px;margin-bottom:10px;cursor:pointer"><summary style="font-weight:600">Can I export the source code?</summary><p style="margin-top:8px;opacity:.78;font-size:14px">Yes! Open the Code tab anytime to edit files or download the complete HTML bundle.</p></details>
</section>\n`
      htmlFile.content = htmlFile.content.replace('</body>', `${faqHtml}</body>`)
      if (!actions.some((a) => a.path === 'index.html')) actions.push({ type: 'edit', path: 'index.html' })
      changes.push('Added an expandable **FAQ section** before the footer')
    }
  }

  // Add Testimonials section
  if (p.includes('testimonial') || p.includes('review') || p.includes('social proof')) {
    if (htmlFile && !htmlFile.content.includes('id="lv-testimonials"')) {
      const html = `\n<section id="lv-testimonials" style="max-width:1000px;margin:48px auto;padding:0 24px">
  <h2 style="text-align:center;font-size:28px;margin-bottom:24px;letter-spacing:-0.03em">Loved by builders</h2>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px">
    <blockquote style="background:rgba(128,128,128,0.06);border:1px solid rgba(128,128,128,0.16);border-radius:14px;padding:20px"><p style="font-size:14px;margin-bottom:10px">"We went from concept to live demo in one afternoon. Easily the fastest workflow we've tried."</p><footer style="font-size:12px;opacity:.7;font-weight:600">— Maya Lin, Product Lead</footer></blockquote>
    <blockquote style="background:rgba(128,128,128,0.06);border:1px solid rgba(128,128,128,0.16);border-radius:14px;padding:20px"><p style="font-size:14px;margin-bottom:10px">"Clean design right out of the box, with real code I can inspect and ship immediately."</p><footer style="font-size:12px;opacity:.7;font-weight:600">— Jordan Park, Founder</footer></blockquote>
  </div>
</section>\n`
      htmlFile.content = htmlFile.content.replace('</body>', `${html}</body>`)
      if (!actions.some((a) => a.path === 'index.html')) actions.push({ type: 'edit', path: 'index.html' })
      changes.push('Added a responsive **Testimonials** grid')
    }
  }

  // Add Footer / Banner / Pricing
  if (p.includes('pricing') || p.includes('plan')) {
    if (htmlFile && !htmlFile.content.includes('id="lv-pricing"')) {
      const html = `\n<section id="lv-pricing" style="max-width:940px;margin:48px auto;padding:0 24px">
  <h2 style="text-align:center;font-size:28px;margin-bottom:24px;letter-spacing:-0.03em">Simple Pricing</h2>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px">
    <div style="border:1px solid rgba(128,128,128,0.2);border-radius:16px;padding:22px"><h3>Free</h3><div style="font-size:32px;font-weight:800;margin:8px 0">$0</div><p style="opacity:.75;font-size:13px">Everything you need to start prototyping.</p></div>
    <div style="border:2px solid #5b5cf6;border-radius:16px;padding:22px"><h3>Pro</h3><div style="font-size:32px;font-weight:800;margin:8px 0">$25<span style="font-size:14px;font-weight:500">/mo</span></div><p style="opacity:.75;font-size:13px">Custom domains, exports & unlimited projects.</p></div>
  </div>
</section>\n`
      htmlFile.content = htmlFile.content.replace('</body>', `${html}</body>`)
      if (!actions.some((a) => a.path === 'index.html')) actions.push({ type: 'edit', path: 'index.html' })
      changes.push('Inserted a **Pricing section** with Free and Pro tiers')
    }
  }

  // Add announcement banner
  if (p.includes('banner') || p.includes('announcement')) {
    if (htmlFile && !htmlFile.content.includes('id="lv-banner"')) {
      const banner = `<div id="lv-banner" style="background:linear-gradient(90deg,#4f46e5,#ec4899);color:#fff;text-align:center;padding:9px 16px;font-size:13px;font-weight:600">🎉 New release available — Try our updated live preview experience!</div>\n`
      htmlFile.content = htmlFile.content.replace(/<body[^>]*>/i, (m) => `${m}\n${banner}`)
      if (!actions.some((a) => a.path === 'index.html')) actions.push({ type: 'edit', path: 'index.html' })
      changes.push('Added a gradient **announcement banner** at the top of the page')
    }
  }

  // Generic smart fallback: append a refined section reflecting the request
  if (changes.length === 0 && htmlFile) {
    const safeReq = escapeHtml(prompt)
    const section = `\n<section style="max-width:960px;margin:40px auto;padding:24px;border:1px solid rgba(128,128,128,0.18);border-radius:16px;background:rgba(128,128,128,0.04)">
  <span style="display:inline-block;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;opacity:.65;margin-bottom:6px">${selectedElement ? `Updated ${escapeHtml(selectedElement)}` : 'Added Feature'}</span>
  <h3 style="font-size:20px;margin-bottom:6px;letter-spacing:-0.02em">${safeReq}</h3>
  <p style="font-size:14px;opacity:.78">Scaffolded cleanly into the layout. You can refine the copy, colors, or code directly in the <strong>Code</strong> editor.</p>
</section>\n`
    htmlFile.content = htmlFile.content.includes('</body>')
      ? htmlFile.content.replace('</body>', `${section}</body>`)
      : htmlFile.content + section
    actions.push({ type: 'edit', path: 'index.html' })
    changes.push(`Applied your update${selectedElement ? ` near \`${selectedElement}\`` : ''} to \`index.html\``)
  }

  return {
    thought: `Parsed intent from "${prompt.slice(0, 70)}", checked ${files.length} project files, and applied ${changes.length} targeted update(s) while keeping existing layout intact.`,
    thoughtDuration: Math.max(2, changes.length + 1),
    actions,
    files,
    reply: `Done! Here's what I updated:\n\n${changes.map((c) => `- ${c}`).join('\n')}\n\nYou can click any file chip above to inspect the diff in the **Code** editor, or hit **Restore** to roll back to the previous checkpoint.`,
  }
}
