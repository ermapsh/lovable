import type { ProjectFile } from '../types'

/**
 * Compiles virtual project files (index.html, styles.css, app.js) into a single
 * sandboxed srcdoc HTML document with optional console forwarding and element picker.
 */
export function compileProjectToHtml(
  files: ProjectFile[],
  options: { enableRuntimeBridge?: boolean; inspectMode?: boolean; forExport?: boolean } = {}
): string {
  const htmlFile = files.find((f) => f.path === 'index.html') ?? files.find((f) => f.language === 'html')
  const cssFiles = files.filter((f) => f.language === 'css')
  const jsFiles = files.filter((f) => f.language === 'js')

  let doc = htmlFile
    ? htmlFile.content
    : `<!doctype html><html><head><meta charset="utf-8" /><title>App Preview</title></head><body><div style="padding:40px;font-family:system-ui">No index.html found.</div></body></html>`

  const combinedCss = cssFiles.map((f) => f.content).join('\n\n')
  const combinedJs = jsFiles.map((f) => f.content).join('\n\n')

  // Strip local external refs to files we inline
  doc = doc.replace(/<link[^>]+href=["'](?:\.\/)?styles\.css["'][^>]*>/gi, '')
  doc = doc.replace(/<script[^>]+src=["'](?:\.\/)?app\.js["'][^>]*><\/script>/gi, '')

  const styleBlock = combinedCss ? `<style>\n${combinedCss}\n</style>` : ''
  const bridgeScript =
    options.enableRuntimeBridge && !options.forExport
      ? `<script>
(function() {
  const send = (payload) => {
    try { window.parent.postMessage({ source: 'lovable-preview', ...payload }, '*'); } catch (e) {}
  };
  ['log', 'info', 'warn', 'error'].forEach((level) => {
    const orig = console[level];
    console[level] = function(...args) {
      const text = args.map((a) => {
        if (typeof a === 'string') return a;
        try { return JSON.stringify(a); } catch { return String(a); }
      }).join(' ');
      send({ type: 'console', level, text });
      return orig && orig.apply(console, args);
    };
  });
  window.addEventListener('error', (e) => {
    send({ type: 'console', level: 'error', text: e.message + (e.lineno ? ' (line ' + e.lineno + ')' : '') });
  });
  window.addEventListener('unhandledrejection', (e) => {
    send({ type: 'console', level: 'error', text: 'Unhandled rejection: ' + (e.reason && e.reason.message || e.reason) });
  });

  // Element inspector
  let inspectEnabled = ${options.inspectMode ? 'true' : 'false'};
  let overlay = null;
  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;pointer-events:none;z-index:2147483647;border:2px solid #2563eb;background:rgba(37,99,235,0.12);border-radius:4px;transition:all 80ms ease;display:none;';
    const label = document.createElement('div');
    label.id = '__lv_label';
    label.style.cssText = 'position:absolute;top:-22px;left:-2px;background:#2563eb;color:#fff;font:600 10px/1 ui-monospace,monospace;padding:4px 6px;border-radius:4px;white-space:nowrap;';
    overlay.appendChild(label);
    document.documentElement.appendChild(overlay);
    return overlay;
  }
  function describe(el) {
    if (!el || !el.tagName) return 'element';
    const tag = el.tagName.toLowerCase();
    const id = el.id ? '#' + el.id : '';
    const cls = (typeof el.className === 'string' ? el.className.trim().split(/\\s+/).filter(Boolean).slice(0,2).map(c => '.' + c).join('') : '');
    const text = (el.innerText || '').trim().replace(/\\s+/g, ' ').slice(0, 28);
    return tag + id + cls + (text ? ' ("' + text + '")' : '');
  }
  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'lovable-set-inspect') {
      inspectEnabled = !!e.data.enabled;
      if (!inspectEnabled && overlay) overlay.style.display = 'none';
    }
  });
  document.addEventListener('mousemove', (e) => {
    if (!inspectEnabled) return;
    const target = e.target;
    if (!target || target === overlay || overlay && overlay.contains(target)) return;
    const ov = ensureOverlay();
    const r = target.getBoundingClientRect();
    ov.style.display = 'block';
    ov.style.top = r.top + 'px';
    ov.style.left = r.left + 'px';
    ov.style.width = r.width + 'px';
    ov.style.height = r.height + 'px';
    const lbl = ov.querySelector('#__lv_label');
    if (lbl) lbl.textContent = describe(target);
  }, true);
  document.addEventListener('click', (e) => {
    if (!inspectEnabled) return;
    const target = e.target;
    if (!target || target === overlay) return;
    e.preventDefault();
    e.stopPropagation();
    send({ type: 'element-selected', selector: describe(target) });
  }, true);
})();
</script>`
      : ''

  const appScript = combinedJs
    ? `<script>\ntry {\n${combinedJs}\n} catch (err) { console.error(err); }\n</script>`
    : ''

  if (doc.includes('</head>')) {
    doc = doc.replace('</head>', `${styleBlock}\n${bridgeScript}\n</head>`)
  } else {
    doc = `${styleBlock}\n${bridgeScript}\n${doc}`
  }

  if (doc.includes('</body>')) {
    doc = doc.replace('</body>', `${appScript}\n</body>`)
  } else {
    doc = `${doc}\n${appScript}`
  }

  return doc
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
