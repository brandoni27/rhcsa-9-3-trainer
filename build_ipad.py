#!/usr/bin/env python3
"""Builds the iPad-optimized single-file HTML app and full offline PWA ZIP bundle."""

import base64
import io
import json
import os
import zipfile
from PIL import Image, ImageDraw, ImageFont

ROOT = "/home/antigravity/rhcsa-9-3-trainer"
WWW = os.path.join(ROOT, "app/src/main/assets/www")
ART_DIR = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/75f7c855-ae3d-4072-af91-7d5df9544455"

IPAD_EXTRA_CSS = """
/* ==================== iPadOS & Tablet Optimizations ==================== */
html {
  -webkit-text-size-adjust: 100%;
}

body {
  padding-top: env(safe-area-inset-top);
  padding-bottom: calc(var(--nav-h) + env(safe-area-inset-bottom) + 18px);
}

.drag-handle, .match-chip, .order-item, .chip, .btn, .mcq-opt {
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
}

.ipad-top-nav {
  display: none;
  gap: 6px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  padding: 4px;
  border-radius: 12px;
}

.ipad-top-nav .top-tab {
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-family: var(--sans);
  font-size: 13.5px;
  font-weight: 700;
  padding: 7px 14px;
  border-radius: 9px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: background 0.15s, color 0.15s;
}

.ipad-top-nav .top-tab.active {
  background: var(--accent);
  color: #fff;
}

.kb-hint {
  display: none;
  font-size: 12px;
  color: var(--text-dim);
  text-align: center;
  margin-top: 10px;
}

/* iPad Portrait & Landscape Split Layouts */
@media (min-width: 768px) {
  body {
    padding-bottom: calc(env(safe-area-inset-bottom) + 28px);
    font-size: 16px;
  }

  .app-header {
    padding: 12px 24px;
  }

  .ipad-top-nav {
    display: flex;
  }

  .bottom-nav {
    display: none;
  }

  .container {
    max-width: 1120px;
    padding: 20px 24px 36px;
  }

  /* Home 2-column dashboard */
  .home-layout {
    display: grid;
    grid-template-columns: 380px 1fr;
    gap: 20px;
    align-items: start;
  }

  .home-left {
    position: sticky;
    top: 76px;
  }

  .domain-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 11px;
  }

  .domain-card {
    height: 100%;
    align-items: flex-start;
  }

  .domain-name {
    white-space: normal;
  }

  /* Practice wide centered layout */
  #screen-practice {
    max-width: 860px;
    margin: 0 auto;
  }

  .q-prompt {
    font-size: 18px;
  }

  .mcq-opt {
    font-size: 15.5px;
    padding: 15px 16px;
  }

  /* Side-by-side Drag & Drop Match on iPad! */
  .match-layout {
    display: grid;
    grid-template-columns: 280px 1fr;
    gap: 14px;
    align-items: start;
  }

  .match-bank {
    flex-direction: column;
    align-items: stretch;
    margin-bottom: 0;
    position: sticky;
    top: 84px;
  }

  .match-chip {
    text-align: left;
    font-size: 13.5px;
    padding: 10px 12px;
  }

  .kb-hint {
    display: block;
  }

  /* Rhythms 2-column reference grid */
  #rhythms-list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
    align-items: start;
  }

  .rhythm-card {
    margin-bottom: 0;
  }

  /* Stats 2-column detail grid */
  .stats-split {
    display: grid;
    grid-template-columns: 1fr 1.35fr;
    gap: 16px;
    align-items: start;
  }
}
"""

IPAD_EXTRA_JS = """
// ==================== iPad Top Nav, Side-by-Side Match & Keyboard Shortcuts ====================
(function () {
  // Sync iPad top segmented navigation with bottom nav
  const topTabs = document.querySelectorAll(".ipad-top-nav .top-tab");
  const bottomTabs = document.querySelectorAll(".bottom-nav .nav-item");

  function syncTopNav(tabName) {
    topTabs.forEach((t) => t.classList.toggle("active", t.dataset.tab === tabName));
  }

  topTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.querySelector('.bottom-nav .nav-item[data-tab="' + btn.dataset.tab + '"]');
      if (target) target.click();
      syncTopNav(btn.dataset.tab);
    });
  });

  bottomTabs.forEach((btn) => {
    btn.addEventListener("click", () => syncTopNav(btn.dataset.tab));
  });

  // Also observe screen visibility so programmatic tab switches (like Start Practice) keep top nav synced
  const observer = new MutationObserver(() => {
    const activeScreen = document.querySelector(".screen.active");
    if (activeScreen) {
      syncTopNav(activeScreen.id.replace("screen-", ""));
    }
    // Wrap match-bank + match-slots in a side-by-side .match-layout container on iPad
    const area = document.getElementById("q-interactive-area");
    if (area) {
      const bank = area.querySelector("#match-bank");
      const slots = area.querySelector("#match-slots");
      if (bank && slots && !bank.parentElement.classList.contains("match-layout")) {
        const wrap = document.createElement("div");
        wrap.className = "match-layout";
        bank.parentNode.insertBefore(wrap, bank);
        wrap.appendChild(bank);
        wrap.appendChild(slots);
      }
    }
  });
  observer.observe(document.body, { subtree: true, attributes: true, childList: true });

  // iPad Magic Keyboard / Bluetooth Keyboard shortcuts during Practice
  document.addEventListener("keydown", (e) => {
    const practice = document.getElementById("screen-practice");
    if (!practice || !practice.classList.contains("active")) return;
    const tag = (e.target && e.target.tagName || "").toUpperCase();
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    const key = e.key.toLowerCase();
    if (["1", "2", "3", "4"].includes(key)) {
      const opt = document.querySelectorAll("#q-interactive-area .mcq-opt")[Number(key) - 1];
      if (opt) opt.click();
    } else if (key === "h") {
      const hintBtn = document.getElementById("btn-show-hint");
      if (hintBtn && !hintBtn.closest(".hidden")) hintBtn.click();
    } else if (key === "enter") {
      const post = document.getElementById("q-actions-post");
      const pre = document.getElementById("q-actions-pre");
      if (post && !post.classList.contains("hidden")) {
        document.getElementById("btn-next-question").click();
      } else if (pre && !pre.classList.contains("hidden")) {
        document.getElementById("btn-check-answer").click();
      }
    }
  });
})();
"""


def make_apple_icon(size: int) -> bytes:
    """Generates a square non-transparent iPadOS Home Screen icon PNG."""
    S = size * 2
    img = Image.new("RGB", (S, S), (11, 15, 20))
    draw = ImageDraw.Draw(img)

    # Subtle crimson border inset
    pad = int(S * 0.05)
    r = int(S * 0.16)
    draw.rounded_rectangle([pad, pad, S - pad, S - pad], radius=r, fill=(16, 22, 31), outline=(238, 0, 0), width=max(4, S // 28))

    pill_w = int(S * 0.58)
    pill_h = int(S * 0.16)
    px0 = (S - pill_w) // 2
    py0 = int(S * 0.18)
    draw.rounded_rectangle([px0, py0, px0 + pill_w, py0 + pill_h], radius=pill_h // 2, fill=(238, 0, 0))

    font_paths = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ]
    fp = next((p for p in font_paths if os.path.exists(p)), None)
    f_small = ImageFont.truetype(fp, int(S * 0.105)) if fp else ImageFont.load_default()
    f_big = ImageFont.truetype(fp, int(S * 0.30)) if fp else ImageFont.load_default()
    f_sub = ImageFont.truetype(fp, int(S * 0.105)) if fp else ImageFont.load_default()

    def center_text(text, y, font, color):
        b = draw.textbbox((0, 0), text, font=font)
        w, h = b[2] - b[0], b[3] - b[1]
        draw.text(((S - w) / 2, y - b[1]), text, fill=color, font=font)

    b1 = draw.textbbox((0, 0), "RHCSA", font=f_small)
    center_text("RHCSA", py0 + (pill_h - (b1[3] - b1[1])) / 2, f_small, (255, 255, 255))
    center_text("9.3", int(S * 0.40), f_big, (248, 250, 252))
    center_text(">_ EX200", int(S * 0.74), f_sub, (56, 189, 248))

    out = img.resize((size, size), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    out.save(buf, format="PNG")
    return buf.getvalue()


def build():
    with open(os.path.join(WWW, "styles.css"), "r", encoding="utf-8") as f:
        css = f.read() + "\n" + IPAD_EXTRA_CSS
    with open(os.path.join(WWW, "questions.js"), "r", encoding="utf-8") as f:
        questions_js = f.read()
    with open(os.path.join(WWW, "rhythms.js"), "r", encoding="utf-8") as f:
        rhythms_js = f.read()
    with open(os.path.join(WWW, "app.js"), "r", encoding="utf-8") as f:
        app_js = f.read() + "\n" + IPAD_EXTRA_JS

    icon180 = make_apple_icon(180)
    icon167 = make_apple_icon(167)
    icon512 = make_apple_icon(512)
    icon180_b64 = base64.b64encode(icon180).decode("ascii")

    # Build iPad-optimized HTML body (2-column Home dashboard + top iPad nav + keyboard shortcut hint + Stats 2-col)
    ipad_body = """
  <header class="app-header">
    <div class="brand">
      <div class="brand-badge">9.3</div>
      <div>
        <div class="brand-title">RHCSA 9.3 Trainer</div>
        <span class="brand-sub">EX200 Retake Coach • iPad Edition • Offline</span>
      </div>
    </div>

    <nav class="ipad-top-nav" aria-label="iPad Navigation">
      <button type="button" class="top-tab active" data-tab="home">🏠 Home</button>
      <button type="button" class="top-tab" data-tab="practice">⚡ Practice</button>
      <button type="button" class="top-tab" data-tab="rhythms">🧭 Rhythms</button>
      <button type="button" class="top-tab" data-tab="stats">📊 Stats</button>
    </nav>

    <div class="streak-pill" id="header-streak">🔥 0 streak</div>
  </header>

  <main class="container">
    <!-- ==================== HOME SCREEN ==================== -->
    <section id="screen-home" class="screen active">
      <div class="home-layout">
        <div class="home-left">
          <div class="card card-hero">
            <div class="hero-top">
              <div>
                <div style="font-size:12px;color:var(--text-muted);font-weight:700;text-transform:uppercase;letter-spacing:.05em;">Projected Exam Readiness</div>
                <div class="score-big" id="hero-projected">195 <span>/ 300 (Pass: 210)</span></div>
              </div>
              <div class="hero-tag" id="hero-gap-badge">+15 to pass</div>
            </div>
            <div class="progress-track">
              <div class="progress-fill" id="hero-progress-bar" style="width: 65%;"></div>
            </div>
            <div class="hero-meta">
              <span id="hero-mastered-count">0 / 111 questions mastered</span>
              <span id="hero-accuracy">Accuracy: —</span>
            </div>
          </div>

          <div class="card">
            <div class="toggle-row">
              <div>
                <div class="toggle-title">🎯 Focus on My Weak Points</div>
                <div class="toggle-desc" id="weak-toggle-desc">Optional — currently practicing weak domains from your 195 score report.</div>
              </div>
              <label class="switch" aria-label="Toggle Weak Points Focus">
                <input type="checkbox" id="toggle-weak-focus" checked />
                <span class="slider"></span>
              </label>
            </div>

            <div id="weak-scope-wrap" style="margin-top:11px;">
              <div class="chips" id="weak-scope-chips">
                <button type="button" class="chip chip-sm active" data-scope="critical50">Weak ≤ 50% (5 domains)</button>
                <button type="button" class="chip chip-sm" data-scope="under85">Needs Work &lt; 85% (7 domains)</button>
                <button type="button" class="chip chip-sm" data-scope="missed">Missed Questions Only</button>
              </div>
            </div>

            <div class="section-label">Question Types</div>
            <div class="chips" id="type-filter-chips">
              <button type="button" class="chip active" data-qtype="all">All Types</button>
              <button type="button" class="chip" data-qtype="mcq">Multiple Choice</button>
              <button type="button" class="chip" data-qtype="dnd">Drag &amp; Drop</button>
              <button type="button" class="chip" data-qtype="fib">Fill in Blank</button>
            </div>

            <div class="section-label">Session Length &amp; Timer</div>
            <div class="chips" id="length-chips" style="align-items:center;">
              <button type="button" class="chip chip-sm" data-len="5">5 Quick</button>
              <button type="button" class="chip chip-sm active" data-len="10">10 Standard</button>
              <button type="button" class="chip chip-sm" data-len="20">20 Deep</button>
              <button type="button" class="chip chip-sm" data-len="999">All Matching</button>
              <button type="button" class="chip chip-sm" id="chip-timer-toggle">⏱ Timer: Off</button>
            </div>

            <div style="margin-top:14px;">
              <button type="button" class="btn btn-primary" id="btn-start-session">
                ▶ Start Practice (10 of 67 matching)
              </button>
            </div>
          </div>
        </div>

        <div class="home-right">
          <div style="display:flex;align-items:center;justify-content:space-between;margin:0 2px 10px;">
            <div class="section-label" style="margin:0;">All 10 RHCSA 9.3 Exam Domains</div>
            <span style="font-size:12px;color:var(--text-muted);" id="domain-hint-label">Tap any domain to drill it</span>
          </div>
          <div class="domain-grid" id="home-domain-list"></div>
        </div>
      </div>
    </section>

    <!-- ==================== PRACTICE / QUIZ SCREEN ==================== -->
    <section id="screen-practice" class="screen">
      <div id="quiz-empty-state" class="card hidden" style="text-align:center;padding:34px 20px;">
        <div style="font-size:36px;margin-bottom:8px;">🐧</div>
        <div style="font-weight:800;font-size:18px;margin-bottom:6px;">No Active Practice Session</div>
        <div style="color:var(--text-muted);font-size:14px;margin-bottom:16px;">Pick your focus on Home or start a quick session right now.</div>
        <button type="button" class="btn btn-primary" id="btn-quick-launch" style="max-width:340px;">▶ Start 10-Question Practice</button>
      </div>

      <div id="quiz-active-wrap" class="hidden">
        <div class="quiz-topbar">
          <button type="button" class="btn btn-ghost" id="btn-quiz-exit">← Exit</button>
          <div style="font-weight:800;font-size:14px;" id="quiz-counter">1 / 10</div>
          <div class="timer-pill hidden" id="quiz-timer">10:00</div>
        </div>

        <div class="progress-track" style="margin-bottom:14px;">
          <div class="progress-fill" id="quiz-progress-bar" style="width: 10%;"></div>
        </div>

        <div class="card">
          <div class="quiz-badges">
            <span class="q-badge" id="q-domain-badge">Containers</span>
            <span class="q-badge" id="q-type-badge">Multiple Choice</span>
            <span class="q-badge" id="q-baseline-badge">Baseline: 0%</span>
          </div>

          <div class="q-prompt" id="q-prompt">Question prompt loads here...</div>
          <div id="q-interactive-area"></div>
          <div id="q-hint-box" class="hint-box hidden"></div>
          <div id="q-feedback-box" class="feedback-box hidden"></div>

          <div class="btn-row" id="q-actions-pre">
            <button type="button" class="btn btn-secondary" id="btn-show-hint" style="flex:0.65;">💡 Hint</button>
            <button type="button" class="btn btn-primary" id="btn-check-answer" style="flex:1.35;">Check Answer</button>
          </div>
          <div class="btn-row hidden" id="q-actions-post">
            <button type="button" class="btn btn-primary" id="btn-next-question">Next Question →</button>
          </div>
          <div class="kb-hint">⌨️ iPad Keyboard Shortcuts: Keys 1–4 select MCQ • H for Hint • Enter to Check / Next</div>
        </div>
      </div>

      <div id="quiz-summary-wrap" class="card hidden" style="text-align:center;">
        <div style="font-size:44px;margin-bottom:6px;" id="summary-emoji">🎉</div>
        <div style="font-weight:800;font-size:22px;" id="summary-title">Session Complete!</div>
        <div style="font-size:14.5px;color:var(--text-muted);margin:6px 0 16px;" id="summary-subtitle"></div>
        <div class="stat-grid" id="summary-stats"></div>
        <div id="summary-domain-breakdown" style="text-align:left;margin-bottom:16px;"></div>
        <div class="btn-row">
          <button type="button" class="btn btn-secondary" id="btn-summary-home">🏠 Home</button>
          <button type="button" class="btn btn-primary" id="btn-summary-retry-missed">🔁 Retry Missed</button>
        </div>
      </div>
    </section>

    <!-- ==================== RHYTHMS / CHEAT SHEET SCREEN ==================== -->
    <section id="screen-rhythms" class="screen">
      <div class="card" style="padding:14px 16px;">
        <div style="font-weight:800;font-size:17px;">🧭 Calm Step-by-Step Rhythms</div>
        <div style="font-size:13.5px;color:var(--text-muted);margin-top:3px;">
          Don't panic-memorize 50 commands. Learn the short 3–5 beat rhythm for each scary topic — and remember you have <code style="color:var(--amber);">man</code> &amp; <code style="color:var(--amber);">--help</code> on the real exam!
        </div>
      </div>
      <div id="rhythms-list"></div>
    </section>

    <!-- ==================== STATS SCREEN ==================== -->
    <section id="screen-stats" class="screen">
      <div class="stat-grid">
        <div class="stat-tile">
          <div class="stat-val" id="stat-mastered" style="color:var(--green);">0</div>
          <div class="stat-lbl">Mastered / 111</div>
        </div>
        <div class="stat-tile">
          <div class="stat-val" id="stat-accuracy" style="color:var(--blue);">—</div>
          <div class="stat-lbl">Accuracy</div>
        </div>
        <div class="stat-tile">
          <div class="stat-val" id="stat-missed" style="color:var(--red);">0</div>
          <div class="stat-lbl">In Review Queue</div>
        </div>
      </div>

      <div class="stats-split">
        <div>
          <div class="card">
            <div class="section-label" style="margin-top:0;">Accuracy by Question Type</div>
            <div id="stats-by-type"></div>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-primary" id="btn-drill-missed">🔁 Drill Missed Queue</button>
          </div>
          <div class="btn-row" style="margin-top:8px;">
            <button type="button" class="btn btn-secondary" id="btn-reset-progress" style="color:#f87171;">🗑 Reset Saved Progress</button>
          </div>
        </div>

        <div class="card">
          <div class="section-label" style="margin-top:0;">All 10 Domains — Baseline vs App Mastery</div>
          <div id="stats-by-domain"></div>
        </div>
      </div>
    </section>
  </main>

  <nav class="bottom-nav" aria-label="Compact Navigation">
    <button type="button" class="nav-item active" data-tab="home"><span class="nav-ico">🏠</span><span>Home</span></button>
    <button type="button" class="nav-item" data-tab="practice"><span class="nav-ico">⚡</span><span>Practice</span></button>
    <button type="button" class="nav-item" data-tab="rhythms"><span class="nav-ico">🧭</span><span>Rhythms</span></button>
    <button type="button" class="nav-item" data-tab="stats"><span class="nav-ico">📊</span><span>Stats</span></button>
  </nav>
"""

    # 1) Single-file completely self-contained iPad HTML app
    single_html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="RHCSA 9.3" />
  <meta name="theme-color" content="#0b0f14" />
  <link rel="apple-touch-icon" href="data:image/png;base64,{icon180_b64}" />
  <title>RHCSA 9.3 Trainer — iPad Edition</title>
  <style>
{css}
  </style>
</head>
<body>
{ipad_body}
  <script>
{questions_js}
  </script>
  <script>
{rhythms_js}
  </script>
  <script>
{app_js}
  </script>
</body>
</html>
"""

    out_html_ws = os.path.join(ROOT, "RHCSA-9.3-Trainer-iPad.html")
    out_html_art = os.path.join(ART_DIR, "RHCSA-9.3-Trainer-iPad.html")
    for p in (out_html_ws, out_html_art):
        with open(p, "w", encoding="utf-8") as f:
            f.write(single_html)

    # 2) Full Offline PWA Bundle (index.html + manifest + sw.js + Apple touch icons)
    manifest = {
        "name": "RHCSA 9.3 Trainer",
        "short_name": "RHCSA 9.3",
        "description": "Offline RHCSA 9.3 (EX200) interactive exam trainer for iPad with MCQ, Drag & Drop, and Fill-in-the-Blank.",
        "start_url": "./index.html",
        "display": "standalone",
        "background_color": "#0b0f14",
        "theme_color": "#0b0f14",
        "orientation": "any",
        "icons": [
            {"src": "apple-touch-icon-167.png", "sizes": "167x167", "type": "image/png"},
            {"src": "apple-touch-icon-180.png", "sizes": "180x180", "type": "image/png"},
            {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"}
        ]
    }

    sw_js = """const CACHE_NAME = 'rhcsa-93-ipad-v1';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './apple-touch-icon-167.png', './apple-touch-icon-180.png', './icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
"""

    pwa_index = single_html.replace(
        '<title>RHCSA 9.3 Trainer — iPad Edition</title>',
        '<link rel="manifest" href="manifest.webmanifest" />\n'
        '  <link rel="apple-touch-icon" sizes="167x167" href="apple-touch-icon-167.png" />\n'
        '  <link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon-180.png" />\n'
        '  <title>RHCSA 9.3 Trainer — iPad Edition</title>'
    ).replace(
        '</body>',
        "  <script>if ('serviceWorker' in navigator && location.protocol.startsWith('http')) { navigator.serviceWorker.register('./sw.js').catch(() => {}); }</script>\n</body>"
    )

    out_zip_ws = os.path.join(ROOT, "RHCSA-9.3-Trainer-iPad-PWA.zip")
    out_zip_art = os.path.join(ART_DIR, "RHCSA-9.3-Trainer-iPad-PWA.zip")
    for zp in (out_zip_ws, out_zip_art):
        with zipfile.ZipFile(zp, "w", zipfile.ZIP_DEFLATED) as zf:
            zf.writestr("index.html", pwa_index)
            zf.writestr("manifest.webmanifest", json.dumps(manifest, indent=2))
            zf.writestr("sw.js", sw_js)
            zf.writestr("apple-touch-icon-167.png", icon167)
            zf.writestr("apple-touch-icon-180.png", icon180)
            zf.writestr("icon-512.png", icon512)

    print("Built:", out_html_ws, os.path.getsize(out_html_ws), "bytes")
    print("Built:", out_zip_ws, os.path.getsize(out_zip_ws), "bytes")


if __name__ == "__main__":
    build()
