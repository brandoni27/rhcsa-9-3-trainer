(function () {
  "use strict";

  const STORAGE_KEY = "rhcsa_93_trainer_v1";

  // ---------------------------------------------------------------------------
  // State & Persistence
  // ---------------------------------------------------------------------------
  const defaultProgress = () => ({
    answered: 0,
    correct: 0,
    streak: 0,
    bestStreak: 0,
    masteredIds: {},     // { qid: true }
    missedIds: {},       // { qid: true }
    typeStats: {
      mcq: { answered: 0, correct: 0 },
      dnd: { answered: 0, correct: 0 },
      fib: { answered: 0, correct: 0 }
    },
    prefs: {
      weakFocus: true,
      weakScope: "critical50", // critical50 | under85 | missed
      qtype: "all",            // all | mcq | dnd | fib
      length: 10,
      timerEnabled: false
    }
  });

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultProgress();
      const parsed = JSON.parse(raw);
      const base = defaultProgress();
      return {
        ...base,
        ...parsed,
        typeStats: { ...base.typeStats, ...(parsed.typeStats || {}) },
        prefs: { ...base.prefs, ...(parsed.prefs || {}) }
      };
    } catch (_) {
      return defaultProgress();
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
    } catch (_) {}
  }

  const state = {
    tab: "home",
    progress: loadProgress(),
    session: null,       // { questions, idx, results, timerId, secondsLeft }
    currentUI: null,     // per-question interactive state
    lastFocusedInput: null
  };

  const domainMap = {};
  window.RHCSA_DOMAINS.forEach((d) => { domainMap[d.id] = d; });

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------
  function $(id) { return document.getElementById(id); }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function typeCategory(qType) {
    if (qType === "mcq") return "mcq";
    if (qType === "fib") return "fib";
    return "dnd";
  }

  function typeLabel(qType) {
    if (qType === "mcq") return "Multiple Choice";
    if (qType === "dnd-order") return "Drag & Drop • Order Steps";
    if (qType === "dnd-match") return "Drag & Drop • Match Pairs";
    if (qType === "fib") return "Fill in the Blank";
    return qType;
  }

  function normalizeAnswer(str) {
    return String(str || "").trim().replace(/\s+/g, " ");
  }

  function getMatchingQuestions(overrideDomainId) {
    const prefs = state.progress.prefs;
    let pool = window.RHCSA_QUESTIONS.slice();

    if (overrideDomainId) {
      pool = pool.filter((q) => q.domain === overrideDomainId);
    } else if (prefs.weakFocus) {
      if (prefs.weakScope === "critical50") {
        pool = pool.filter((q) => domainMap[q.domain].baselineScore <= 50);
      } else if (prefs.weakScope === "under85") {
        pool = pool.filter((q) => domainMap[q.domain].baselineScore < 85);
      } else if (prefs.weakScope === "missed") {
        pool = pool.filter((q) => !!state.progress.missedIds[q.id]);
      }
    }

    if (prefs.qtype !== "all") {
      pool = pool.filter((q) => typeCategory(q.type) === prefs.qtype);
    }

    return pool;
  }

  function computeProjectedScore() {
    // Baseline: 195/300 across 10 domains (approx 30 pts each on average)
    // As weak domains gain mastery in the app, project readiness cleanly up to 300!
    let totalPct = 0;
    window.RHCSA_DOMAINS.forEach((d) => {
      const qs = window.RHCSA_QUESTIONS.filter((q) => q.domain === d.id);
      const mastered = qs.filter((q) => state.progress.masteredIds[q.id]).length;
      const appPct = qs.length ? (mastered / qs.length) * 100 : 0;
      const effectivePct = Math.max(d.baselineScore, Math.round(d.baselineScore + (100 - d.baselineScore) * (appPct / 100)));
      totalPct += effectivePct;
    });
    // Weighted average scaled to 300 (user baseline sums to 576/1000 -> ~195 on Red Hat's weighted scale)
    // Keep exact 195 when 0 mastered, scaling smoothly toward 295+ as all weak domains are mastered
    const baselineSum = window.RHCSA_DOMAINS.reduce((acc, d) => acc + d.baselineScore, 0); // 576
    const gained = totalPct - baselineSum; // max 424
    const projected = Math.min(300, Math.round(195 + (gained / 424) * 105));
    return projected;
  }

  // ---------------------------------------------------------------------------
  // Navigation & Android Back Bridge
  // ---------------------------------------------------------------------------
  function switchTab(tabName) {
    state.tab = tabName;
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    $("screen-" + tabName).classList.add("active");
    document.querySelectorAll(".nav-item").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tabName);
    });

    if (tabName === "home") renderHome();
    if (tabName === "practice") renderPracticeTabState();
    if (tabName === "rhythms") renderRhythms();
    if (tabName === "stats") renderStats();

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  window.handleAndroidBack = function () {
    if (state.tab === "practice" && state.session) {
      stopTimer();
      state.session = null;
      switchTab("home");
      return "handled";
    }
    if (state.tab !== "home") {
      switchTab("home");
      return "handled";
    }
    return "exit";
  };

  // ---------------------------------------------------------------------------
  // Home Screen Rendering
  // ---------------------------------------------------------------------------
  function renderHeader() {
    $("header-streak").textContent = "🔥 " + state.progress.streak + " streak";
  }

  function renderHome() {
    renderHeader();
    const prefs = state.progress.prefs;
    const totalQs = window.RHCSA_QUESTIONS.length;
    const masteredCount = Object.keys(state.progress.masteredIds).length;
    const projected = computeProjectedScore();

    $("hero-projected").innerHTML = `${projected} <span>/ 300 (Pass: 210)</span>`;
    const gap = 210 - projected;
    const badge = $("hero-gap-badge");
    if (gap > 0) {
      badge.textContent = `+${gap} to pass`;
      badge.style.background = "var(--accent-soft)";
      badge.style.color = "#ff6b6b";
      badge.style.borderColor = "rgba(238,0,0,0.35)";
    } else {
      badge.textContent = `PASS ZONE (+${projected - 210})`;
      badge.style.background = "var(--green-soft)";
      badge.style.color = "#4ade80";
      badge.style.borderColor = "rgba(34,197,94,0.45)";
    }

    $("hero-progress-bar").style.width = Math.min(100, Math.round((projected / 300) * 100)) + "%";
    $("hero-mastered-count").textContent = `${masteredCount} / ${totalQs} questions mastered`;
    const acc = state.progress.answered
      ? Math.round((state.progress.correct / state.progress.answered) * 100) + "%"
      : "—";
    $("hero-accuracy").textContent = `Accuracy: ${acc}`;

    // Weak focus toggle state
    $("toggle-weak-focus").checked = !!prefs.weakFocus;
    $("weak-scope-wrap").classList.toggle("hidden", !prefs.weakFocus);
    $("weak-toggle-desc").textContent = prefs.weakFocus
      ? "ON — targeting your weakest areas first. Toggle OFF anytime to practice all 10 domains."
      : "OFF — practicing across ALL 10 RHCSA 9.3 exam domains evenly.";

    document.querySelectorAll("#weak-scope-chips .chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.scope === prefs.weakScope);
    });
    document.querySelectorAll("#type-filter-chips .chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.qtype === prefs.qtype);
    });
    document.querySelectorAll("#length-chips .chip[data-len]").forEach((c) => {
      c.classList.toggle("active", Number(c.dataset.len) === Number(prefs.length));
    });
    const timerChip = $("chip-timer-toggle");
    timerChip.classList.toggle("active", !!prefs.timerEnabled);
    timerChip.textContent = prefs.timerEnabled ? "⏱ Timer: ON" : "⏱ Timer: Off";

    // Start button label
    const matching = getMatchingQuestions(null);
    const startBtn = $("btn-start-session");
    if (matching.length === 0) {
      startBtn.disabled = true;
      startBtn.textContent = prefs.weakFocus && prefs.weakScope === "missed"
        ? "No Missed Questions Yet — Switch Scope!"
        : "No Matching Questions — Adjust Filters";
    } else {
      startBtn.disabled = false;
      const count = Math.min(prefs.length, matching.length);
      startBtn.textContent = `▶ Start Practice (${count} of ${matching.length} matching)`;
    }

    // Domain cards
    const listEl = $("home-domain-list");
    listEl.innerHTML = "";
    window.RHCSA_DOMAINS.forEach((d) => {
      const qs = window.RHCSA_QUESTIONS.filter((q) => q.domain === d.id);
      const mastered = qs.filter((q) => state.progress.masteredIds[q.id]).length;
      const pct = qs.length ? Math.round((mastered / qs.length) * 100) : 0;
      const pillClass =
        d.baselineScore === 0 ? "pill-critical" :
        d.baselineScore <= 50 ? "pill-high" :
        d.baselineScore < 100 ? "pill-medium" : "pill-mastered";

      const isWeak = prefs.weakFocus && (
        (prefs.weakScope === "critical50" && d.baselineScore <= 50) ||
        (prefs.weakScope === "under85" && d.baselineScore < 85)
      );

      const card = document.createElement("div");
      card.className = "domain-card" + (isWeak ? " weak-highlight" : "");
      card.innerHTML = `
        <div class="domain-icon">${d.icon}</div>
        <div class="domain-body">
          <div class="domain-head">
            <div class="domain-name">${escapeHtml(d.name)}</div>
            <span class="score-pill ${pillClass}">Last: ${d.baselineScore}%</span>
          </div>
          <div class="domain-sub">${mastered}/${qs.length} mastered • ${escapeHtml(d.summary)}</div>
          <div class="mini-bar"><div class="mini-bar-fill" style="width:${pct}%"></div></div>
        </div>
      `;
      card.addEventListener("click", () => startSession({ domainId: d.id }));
      listEl.appendChild(card);
    });
  }

  // ---------------------------------------------------------------------------
  // Quiz Session Lifecycle
  // ---------------------------------------------------------------------------
  function startSession(opts) {
    opts = opts || {};
    stopTimer();

    let pool;
    if (opts.customPool) {
      pool = opts.customPool.slice();
    } else {
      pool = getMatchingQuestions(opts.domainId || null);
      if (opts.domainId && pool.length === 0) {
        // Fallback: ignore qtype filter if user tapped a domain card with a filter that has 0 items
        pool = window.RHCSA_QUESTIONS.filter((q) => q.domain === opts.domainId);
      }
    }

    if (!pool.length) return;

    // Smart ordering: prioritize missed -> unmastered -> mastered
    const missed = shuffle(pool.filter((q) => state.progress.missedIds[q.id]));
    const fresh = shuffle(pool.filter((q) => !state.progress.missedIds[q.id] && !state.progress.masteredIds[q.id]));
    const mastered = shuffle(pool.filter((q) => !state.progress.missedIds[q.id] && state.progress.masteredIds[q.id]));
    const ordered = [...missed, ...fresh, ...mastered];

    const limit = opts.domainId ? Math.min(ordered.length, Math.max(state.progress.prefs.length, 10))
      : opts.customPool ? ordered.length
      : Math.min(ordered.length, state.progress.prefs.length);

    const questions = ordered.slice(0, limit);
    state.session = {
      questions,
      idx: 0,
      results: [],
      finished: false,
      timerId: null,
      secondsLeft: state.progress.prefs.timerEnabled ? questions.length * 60 : null
    };

    switchTab("practice");
    if (state.session.secondsLeft !== null) startTimer();
    renderCurrentQuestion();
  }

  function startTimer() {
    const el = $("quiz-timer");
    el.classList.remove("hidden");
    const update = () => {
      if (!state.session || state.session.secondsLeft === null) return;
      const m = Math.floor(state.session.secondsLeft / 60);
      const s = state.session.secondsLeft % 60;
      el.textContent = `⏱ ${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
      el.style.color = state.session.secondsLeft <= 60 ? "#f87171" : "var(--amber)";
    };
    update();
    state.session.timerId = setInterval(() => {
      if (!state.session) { stopTimer(); return; }
      state.session.secondsLeft = Math.max(0, state.session.secondsLeft - 1);
      update();
      if (state.session.secondsLeft === 0) {
        stopTimer();
        finishSession();
      }
    }, 1000);
  }

  function stopTimer() {
    if (state.session && state.session.timerId) {
      clearInterval(state.session.timerId);
      state.session.timerId = null;
    }
    const el = $("quiz-timer");
    if (el) el.classList.add("hidden");
  }

  function renderPracticeTabState() {
    const hasSession = Boolean(state.session);
    const isFinished = Boolean(state.session && state.session.finished);
    $("quiz-empty-state").classList.toggle("hidden", hasSession);
    $("quiz-active-wrap").classList.toggle("hidden", !hasSession || isFinished);
    $("quiz-summary-wrap").classList.toggle("hidden", !hasSession || !isFinished);
  }

  function renderCurrentQuestion() {
    renderPracticeTabState();
    const sess = state.session;
    if (!sess || sess.finished) return;

    const q = sess.questions[sess.idx];
    const dom = domainMap[q.domain];

    $("quiz-counter").textContent = `${sess.idx + 1} / ${sess.questions.length}`;
    $("quiz-progress-bar").style.width = `${Math.round(((sess.idx + 1) / sess.questions.length) * 100)}%`;

    $("q-domain-badge").textContent = `${dom.icon} ${dom.shortName}`;
    const tb = $("q-type-badge");
    tb.textContent = typeLabel(q.type);
    tb.className = "q-badge type-" + typeCategory(q.type);
    $("q-baseline-badge").textContent = `Last Exam: ${dom.baselineScore}%`;

    $("q-prompt").textContent = q.prompt;
    $("q-hint-box").classList.add("hidden");
    $("q-hint-box").textContent = "💡 " + (q.hint || "Check man pages or --help on RHEL 9!");
    $("q-feedback-box").classList.add("hidden");
    $("q-actions-pre").classList.remove("hidden");
    $("q-actions-post").classList.add("hidden");
    $("btn-check-answer").disabled = false;

    const area = $("q-interactive-area");
    area.innerHTML = "";
    state.lastFocusedInput = null;

    if (q.type === "mcq") renderMCQ(q, area);
    else if (q.type === "dnd-order") renderDndOrder(q, area);
    else if (q.type === "dnd-match") renderDndMatch(q, area);
    else if (q.type === "fib") renderFIB(q, area);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ---------------------------------------------------------------------------
  // Question Type 1: Multiple Choice (MCQ)
  // ---------------------------------------------------------------------------
  function renderMCQ(q, container) {
    const indexed = q.options.map((text, origIdx) => ({ text, origIdx }));
    const shuffled = shuffle(indexed);
    state.currentUI = { type: "mcq", options: shuffled, selectedIdx: null, checked: false };

    const list = document.createElement("div");
    list.className = "mcq-list";
    const letters = ["A", "B", "C", "D", "E"];

    shuffled.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mcq-opt";
      btn.dataset.idx = String(i);
      btn.innerHTML = `<span class="mcq-letter">${letters[i]}</span><span>${escapeHtml(opt.text)}</span>`;
      btn.addEventListener("click", () => {
        if (state.currentUI.checked) return;
        state.currentUI.selectedIdx = i;
        list.querySelectorAll(".mcq-opt").forEach((b, j) => {
          b.classList.toggle("selected", j === i);
        });
      });
      list.appendChild(btn);
    });

    container.appendChild(list);
  }

  // ---------------------------------------------------------------------------
  // Question Type 2A: Drag & Drop — Step Ordering (Pointer Events + Arrows)
  // ---------------------------------------------------------------------------
  function renderDndOrder(q, container) {
    // Shuffle until not accidentally already in exact order (for >=2 items)
    let order = q.items.map((text, origIdx) => ({ text, origIdx }));
    if (order.length > 1) {
      for (let tries = 0; tries < 6; tries++) {
        order = shuffle(order);
        if (order.some((it, idx) => it.origIdx !== idx)) break;
      }
    }

    state.currentUI = { type: "dnd-order", items: order, checked: false };

    const info = document.createElement("div");
    info.className = "dnd-instructions";
    info.textContent = "↕ Drag the ⋮⋮ handle to reorder steps (or use ↑ / ↓ arrows):";
    container.appendChild(info);

    const list = document.createElement("div");
    list.className = "order-list";
    list.id = "active-order-list";
    container.appendChild(list);

    function drawList() {
      list.innerHTML = "";
      state.currentUI.items.forEach((item, idx) => {
        const row = document.createElement("div");
        row.className = "order-item";
        row.dataset.pos = String(idx);
        row.innerHTML = `
          <div class="drag-handle" title="Drag to reorder">⋮⋮</div>
          <div class="order-num">${idx + 1}</div>
          <div class="order-text">${escapeHtml(item.text)}</div>
          <div class="order-arrows">
            <button type="button" class="arrow-btn" data-dir="-1" ${idx === 0 ? "disabled" : ""} aria-label="Move up">↑</button>
            <button type="button" class="arrow-btn" data-dir="1" ${idx === state.currentUI.items.length - 1 ? "disabled" : ""} aria-label="Move down">↓</button>
          </div>
        `;

        // Arrow buttons
        row.querySelectorAll(".arrow-btn").forEach((ab) => {
          ab.addEventListener("click", (e) => {
            e.stopPropagation();
            if (state.currentUI.checked) return;
            const dir = Number(ab.dataset.dir);
            const target = idx + dir;
            if (target < 0 || target >= state.currentUI.items.length) return;
            const arr = state.currentUI.items;
            [arr[idx], arr[target]] = [arr[target], arr[idx]];
            drawList();
          });
        });

        // Pointer Events drag-and-drop on handle
        const handle = row.querySelector(".drag-handle");
        handle.addEventListener("pointerdown", (e) => {
          if (state.currentUI.checked) return;
          e.preventDefault();
          startOrderDrag(e, idx, row, list, drawList);
        });

        list.appendChild(row);
      });
    }

    drawList();
  }

  function startOrderDrag(downEvent, fromIdx, sourceRow, listEl, redraw) {
    const rect = sourceRow.getBoundingClientRect();
    const offsetY = downEvent.clientY - rect.top;
    const offsetX = downEvent.clientX - rect.left;

    const ghost = sourceRow.cloneNode(true);
    ghost.classList.add("drag-ghost");
    ghost.style.width = rect.width + "px";
    ghost.style.left = rect.left + "px";
    ghost.style.top = rect.top + "px";
    document.body.appendChild(ghost);

    sourceRow.classList.add("dragging-source");
    let hoverIdx = fromIdx;

    function onMove(ev) {
      ev.preventDefault();
      ghost.style.top = (ev.clientY - offsetY) + "px";
      ghost.style.left = (ev.clientX - offsetX) + "px";

      const rows = Array.from(listEl.querySelectorAll(".order-item"));
      rows.forEach((r) => r.classList.remove("drop-target"));

      let bestIdx = fromIdx;
      for (let i = 0; i < rows.length; i++) {
        const rRect = rows[i].getBoundingClientRect();
        if (ev.clientY >= rRect.top - 6 && ev.clientY <= rRect.bottom + 6) {
          bestIdx = i;
          break;
        }
        if (ev.clientY < rRect.top) {
          bestIdx = i;
          break;
        }
        bestIdx = rows.length - 1;
      }
      hoverIdx = bestIdx;
      if (hoverIdx !== fromIdx && rows[hoverIdx]) {
        rows[hoverIdx].classList.add("drop-target");
      }
    }

    function onUp() {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      ghost.remove();
      sourceRow.classList.remove("dragging-source");

      if (hoverIdx !== fromIdx) {
        const arr = state.currentUI.items;
        const [moved] = arr.splice(fromIdx, 1);
        arr.splice(hoverIdx, 0, moved);
        redraw();
      } else {
        listEl.querySelectorAll(".order-item").forEach((r) => r.classList.remove("drop-target"));
      }
    }

    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }

  // ---------------------------------------------------------------------------
  // Question Type 2B: Drag & Drop — Pair Matching (Pointer Drag + Tap Fallback)
  // ---------------------------------------------------------------------------
  function renderDndMatch(q, container) {
    const chips = shuffle(q.pairs.map((p, idx) => ({ id: idx, label: p.left })));
    const slots = shuffle(q.pairs.map((p, idx) => ({ targetId: idx, desc: p.right, placedChipId: null })));

    state.currentUI = {
      type: "dnd-match",
      chips,
      slots,
      selectedChipId: null,
      checked: false
    };

    const info = document.createElement("div");
    info.className = "dnd-instructions";
    info.textContent = "⇄ Drag each command chip onto its matching box (or tap a chip, then tap a box):";
    container.appendChild(info);

    const bank = document.createElement("div");
    bank.className = "match-bank";
    bank.id = "match-bank";
    container.appendChild(bank);

    const slotsWrap = document.createElement("div");
    slotsWrap.className = "match-slots";
    slotsWrap.id = "match-slots";
    container.appendChild(slotsWrap);

    function drawMatch() {
      const ui = state.currentUI;
      const placedSet = new Set(ui.slots.map((s) => s.placedChipId).filter((v) => v !== null));

      bank.innerHTML = "";
      const unplaced = ui.chips.filter((c) => !placedSet.has(c.id));
      if (unplaced.length === 0) {
        bank.innerHTML = `<span class="match-placeholder">All chips placed! Tap any placed chip to return it here.</span>`;
      } else {
        unplaced.forEach((chip) => {
          const el = document.createElement("div");
          el.className = "match-chip" + (ui.selectedChipId === chip.id ? " selected-chip" : "");
          el.textContent = chip.label;
          el.dataset.chipId = String(chip.id);

          attachChipDragOrTap(el, chip.id, drawMatch, slotsWrap);
          bank.appendChild(el);
        });
      }

      slotsWrap.innerHTML = "";
      ui.slots.forEach((slot, sIdx) => {
        const row = document.createElement("div");
        row.className = "match-row";
        row.dataset.slotIdx = String(sIdx);

        const desc = document.createElement("div");
        desc.className = "match-desc";
        desc.textContent = slot.desc;

        const dz = document.createElement("div");
        dz.className = "match-dropzone";

        if (slot.placedChipId !== null) {
          const chipObj = ui.chips.find((c) => c.id === slot.placedChipId);
          dz.innerHTML = `<span class="match-chip in-slot" style="margin:0;cursor:pointer;">${escapeHtml(chipObj.label)}</span><span style="font-size:12px;color:var(--text-muted);">✕</span>`;
        } else {
          dz.innerHTML = `<span class="match-placeholder">Drop command here or tap to place...</span>`;
        }

        dz.addEventListener("click", () => {
          if (ui.checked) return;
          if (ui.selectedChipId !== null) {
            // Place selected chip here (removing from any prior slot)
            ui.slots.forEach((s) => { if (s.placedChipId === ui.selectedChipId) s.placedChipId = null; });
            slot.placedChipId = ui.selectedChipId;
            ui.selectedChipId = null;
            drawMatch();
          } else if (slot.placedChipId !== null) {
            // Return chip to bank
            slot.placedChipId = null;
            drawMatch();
          }
        });

        row.appendChild(desc);
        row.appendChild(dz);
        slotsWrap.appendChild(row);
      });
    }

    drawMatch();
  }

  function attachChipDragOrTap(chipEl, chipId, redraw, slotsWrap) {
    chipEl.addEventListener("pointerdown", (downEv) => {
      const ui = state.currentUI;
      if (ui.checked) return;
      downEv.preventDefault();

      const startX = downEv.clientX;
      const startY = downEv.clientY;
      let dragging = false;
      let ghost = null;
      let hoveredSlotIdx = null;

      function onMove(ev) {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!dragging && Math.hypot(dx, dy) > 8) {
          dragging = true;
          const r = chipEl.getBoundingClientRect();
          ghost = chipEl.cloneNode(true);
          ghost.classList.add("drag-ghost");
          ghost.style.left = r.left + "px";
          ghost.style.top = r.top + "px";
          document.body.appendChild(ghost);
          chipEl.style.opacity = "0.35";
        }
        if (!dragging || !ghost) return;
        ev.preventDefault();
        ghost.style.left = (ev.clientX - ghost.offsetWidth / 2) + "px";
        ghost.style.top = (ev.clientY - ghost.offsetHeight / 2) + "px";

        const rows = Array.from(slotsWrap.querySelectorAll(".match-row"));
        rows.forEach((r) => r.classList.remove("drop-target"));
        hoveredSlotIdx = null;
        for (let i = 0; i < rows.length; i++) {
          const rr = rows[i].getBoundingClientRect();
          if (ev.clientX >= rr.left && ev.clientX <= rr.right && ev.clientY >= rr.top && ev.clientY <= rr.bottom) {
            hoveredSlotIdx = i;
            rows[i].classList.add("drop-target");
            break;
          }
        }
      }

      function onUp() {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);

        if (dragging) {
          if (ghost) ghost.remove();
          chipEl.style.opacity = "1";
          slotsWrap.querySelectorAll(".match-row").forEach((r) => r.classList.remove("drop-target"));
          if (hoveredSlotIdx !== null) {
            ui.slots.forEach((s) => { if (s.placedChipId === chipId) s.placedChipId = null; });
            ui.slots[hoveredSlotIdx].placedChipId = chipId;
            ui.selectedChipId = null;
            redraw();
          }
        } else {
          // Treat as tap select/deselect
          ui.selectedChipId = ui.selectedChipId === chipId ? null : chipId;
          redraw();
        }
      }

      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });
  }

  // ---------------------------------------------------------------------------
  // Question Type 3: Fill in the Blank (Terminal Command Builder)
  // ---------------------------------------------------------------------------
  function renderFIB(q, container) {
    state.currentUI = { type: "fib", inputs: [], checked: false };

    const box = document.createElement("div");
    box.className = "terminal-box";
    box.innerHTML = `
      <div class="terminal-bar">
        <span class="term-dot" style="background:#ef4444;"></span>
        <span class="term-dot" style="background:#f59e0b;"></span>
        <span class="term-dot" style="background:#22c55e;"></span>
        <span style="margin-left:6px;">rhel9.3 — bash</span>
      </div>
    `;

    const body = document.createElement("div");
    body.className = "terminal-body";

    const parts = q.template.split("______");
    parts.forEach((segment, idx) => {
      body.appendChild(document.createTextNode(segment));
      if (idx < q.blanks.length) {
        const blank = q.blanks[idx];
        const inp = document.createElement("input");
        inp.type = "text";
        inp.className = "fib-input";
        inp.placeholder = blank.placeholder || "type...";
        inp.autocomplete = "off";
        inp.autocapitalize = "off";
        inp.spellcheck = false;
        inp.setAttribute("autocorrect", "off");
        inp.dataset.blankIdx = String(idx);
        // Set comfortable width based on longest accepted answer
        const maxLen = Math.max(8, ...blank.accept.map((a) => a.length));
        inp.style.width = Math.min(220, Math.max(95, maxLen * 10 + 22)) + "px";

        inp.addEventListener("focus", () => { state.lastFocusedInput = inp; });
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            if (idx + 1 < state.currentUI.inputs.length) {
              state.currentUI.inputs[idx + 1].focus();
            } else if (!state.currentUI.checked) {
              checkAnswer();
            }
          }
        });

        state.currentUI.inputs.push(inp);
        body.appendChild(inp);
      }
    });

    box.appendChild(body);
    container.appendChild(box);

    // Quick-insert Linux symbol helper bar for mobile thumbs
    const symBar = document.createElement("div");
    symBar.className = "symbol-bar";
    ["-", "--", "/", ">", ":", "*", "&", "|", "\\;", "$"].forEach((sym) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "sym-btn";
      b.textContent = sym;
      b.addEventListener("click", () => {
        if (state.currentUI.checked) return;
        const target = state.lastFocusedInput || state.currentUI.inputs[0];
        if (!target) return;
        const start = target.selectionStart ?? target.value.length;
        const end = target.selectionEnd ?? target.value.length;
        target.value = target.value.slice(0, start) + sym + target.value.slice(end);
        target.focus();
        const pos = start + sym.length;
        try { target.setSelectionRange(pos, pos); } catch (_) {}
      });
      symBar.appendChild(b);
    });
    container.appendChild(symBar);

    if (state.currentUI.inputs[0]) {
      state.lastFocusedInput = state.currentUI.inputs[0];
    }
  }

  // ---------------------------------------------------------------------------
  // Answer Grading
  // ---------------------------------------------------------------------------
  function checkAnswer() {
    const sess = state.session;
    const ui = state.currentUI;
    if (!sess || !ui || ui.checked) return;

    const q = sess.questions[sess.idx];
    let isCorrect = false;
    let revealText = "";

    if (q.type === "mcq") {
      if (ui.selectedIdx === null) {
        $("q-hint-box").textContent = "👆 Tap an answer choice first!";
        $("q-hint-box").classList.remove("hidden");
        return;
      }
      const chosenOrig = ui.options[ui.selectedIdx].origIdx;
      isCorrect = chosenOrig === q.answer;
      const btns = document.querySelectorAll("#q-interactive-area .mcq-opt");
      btns.forEach((b, i) => {
        b.classList.remove("selected");
        if (ui.options[i].origIdx === q.answer) b.classList.add("correct");
        else if (i === ui.selectedIdx && !isCorrect) b.classList.add("wrong");
      });
    } else if (q.type === "dnd-order") {
      let allRight = true;
      const rows = document.querySelectorAll("#active-order-list .order-item");
      ui.items.forEach((it, idx) => {
        const ok = it.origIdx === idx;
        if (!ok) allRight = false;
        if (rows[idx]) rows[idx].classList.add(ok ? "correct" : "wrong");
      });
      isCorrect = allRight;
      if (!isCorrect) {
        revealText = "Correct Step Order:\n" + q.items.map((t, i) => `${i + 1}. ${t}`).join("\n");
      }
    } else if (q.type === "dnd-match") {
      const anyEmpty = ui.slots.some((s) => s.placedChipId === null);
      if (anyEmpty) {
        $("q-hint-box").textContent = "👆 Place all chips into the matching boxes before checking!";
        $("q-hint-box").classList.remove("hidden");
        return;
      }
      let allRight = true;
      const rows = document.querySelectorAll("#match-slots .match-row");
      ui.slots.forEach((slot, i) => {
        const ok = slot.placedChipId === slot.targetId;
        if (!ok) allRight = false;
        if (rows[i]) rows[i].classList.add(ok ? "correct" : "wrong");
      });
      isCorrect = allRight;
      if (!isCorrect) {
        revealText = "Correct Pairs:\n" + q.pairs.map((p) => `• ${p.left}  →  ${p.right}`).join("\n");
      }
    } else if (q.type === "fib") {
      const vals = ui.inputs.map((inp) => normalizeAnswer(inp.value));
      if (vals.every((v) => v === "")) {
        $("q-hint-box").textContent = "⌨️ Type your answer in the terminal blank(s) first (or tap 💡 Hint)!";
        $("q-hint-box").classList.remove("hidden");
        return;
      }
      let allRight = true;
      if (q.unordered && q.blanks.length === 2) {
        // Accept both blanks matching in either order without duplicates
        const ok0 = q.blanks[0].accept.includes(vals[0]);
        const ok1 = q.blanks[1].accept.includes(vals[1]);
        const distinct = vals[0] !== vals[1];
        if (ok0 && ok1 && distinct) {
          ui.inputs[0].classList.add("correct");
          ui.inputs[1].classList.add("correct");
          allRight = true;
        } else {
          ui.inputs[0].classList.add(ok0 ? "correct" : "wrong");
          ui.inputs[1].classList.add(ok1 && distinct ? "correct" : "wrong");
          allRight = false;
        }
      } else {
        q.blanks.forEach((blank, i) => {
          const ok = blank.accept.some((a) => normalizeAnswer(a) === vals[i]);
          if (!ok) allRight = false;
          ui.inputs[i].classList.add(ok ? "correct" : "wrong");
        });
      }
      ui.inputs.forEach((inp) => { inp.disabled = true; });
      isCorrect = allRight;
      if (!isCorrect) {
        let filled = q.template;
        q.blanks.forEach((b) => { filled = filled.replace("______", b.accept[0]); });
        revealText = "Expected Command:\n" + filled;
      }
    }

    ui.checked = true;

    // Record progress
    const cat = typeCategory(q.type);
    state.progress.answered += 1;
    state.progress.typeStats[cat].answered += 1;
    if (isCorrect) {
      state.progress.correct += 1;
      state.progress.typeStats[cat].correct += 1;
      state.progress.streak += 1;
      state.progress.bestStreak = Math.max(state.progress.bestStreak, state.progress.streak);
      state.progress.masteredIds[q.id] = true;
      delete state.progress.missedIds[q.id];
    } else {
      state.progress.streak = 0;
      state.progress.missedIds[q.id] = true;
    }
    saveProgress();
    renderHeader();

    sess.results.push({ qid: q.id, domain: q.domain, type: cat, correct: isCorrect });

    // Show feedback box
    const fb = $("q-feedback-box");
    fb.className = "feedback-box " + (isCorrect ? "ok" : "bad");
    fb.innerHTML = `
      <div class="feedback-title">${isCorrect ? "✅ Spot on!" : "❌ Not quite — lock this in:"}</div>
      <div>${escapeHtml(q.explanation)}</div>
      ${revealText ? `<div class="answer-reveal">${escapeHtml(revealText)}</div>` : ""}
    `;
    fb.classList.remove("hidden");
    $("q-actions-pre").classList.add("hidden");
    $("q-actions-post").classList.remove("hidden");
    $("btn-next-question").textContent =
      sess.idx + 1 >= sess.questions.length ? "Finish & View Score →" : "Next Question →";
  }

  function nextQuestion() {
    const sess = state.session;
    if (!sess) return;
    if (sess.idx + 1 >= sess.questions.length) {
      finishSession();
    } else {
      sess.idx += 1;
      renderCurrentQuestion();
    }
  }

  function finishSession() {
    stopTimer();
    const sess = state.session;
    if (!sess) return;
    sess.finished = true;
    renderPracticeTabState();

    const total = sess.results.length;
    const right = sess.results.filter((r) => r.correct).length;
    const pct = total ? Math.round((right / total) * 100) : 0;

    $("summary-emoji").textContent = pct >= 85 ? "🏆" : pct >= 70 ? "💪" : "🎯";
    $("summary-title").textContent = pct >= 85 ? "Crushing It!" : pct >= 70 ? "Solid Progress!" : "Great Warm-Up!";
    $("summary-subtitle").textContent = `You scored ${right} / ${total} (${pct}%). Projected RHCSA readiness is now ${computeProjectedScore()}/300.`;

    $("summary-stats").innerHTML = `
      <div class="stat-tile"><div class="stat-val" style="color:var(--green);">${right}</div><div class="stat-lbl">Correct</div></div>
      <div class="stat-tile"><div class="stat-val" style="color:var(--red);">${total - right}</div><div class="stat-lbl">Missed</div></div>
      <div class="stat-tile"><div class="stat-val" style="color:var(--blue);">${pct}%</div><div class="stat-lbl">Score</div></div>
    `;

    // Domain breakdown
    const byDom = {};
    sess.results.forEach((r) => {
      if (!byDom[r.domain]) byDom[r.domain] = { right: 0, total: 0 };
      byDom[r.domain].total += 1;
      if (r.correct) byDom[r.domain].right += 1;
    });
    const bd = $("summary-domain-breakdown");
    bd.innerHTML = `<div class="section-label">Session Breakdown</div>`;
    Object.keys(byDom).forEach((domId) => {
      const d = domainMap[domId];
      const s = byDom[domId];
      const dp = Math.round((s.right / s.total) * 100);
      bd.innerHTML += `
        <div style="display:flex;justify-content:space-between;font-size:13.5px;padding:6px 0;border-bottom:1px solid var(--border);">
          <span>${d.icon} ${escapeHtml(d.shortName)}</span>
          <strong style="color:${dp >= 70 ? "var(--green)" : "var(--amber)"};">${s.right}/${s.total} (${dp}%)</strong>
        </div>
      `;
    });

    const missedQs = sess.results
      .filter((r) => !r.correct)
      .map((r) => window.RHCSA_QUESTIONS.find((q) => q.id === r.qid))
      .filter(Boolean);

    const retryBtn = $("btn-summary-retry-missed");
    if (missedQs.length > 0) {
      retryBtn.classList.remove("hidden");
      retryBtn.textContent = `🔁 Retry ${missedQs.length} Missed`;
      retryBtn.onclick = () => startSession({ customPool: missedQs });
    } else {
      retryBtn.classList.remove("hidden");
      retryBtn.textContent = "▶ New Session";
      retryBtn.onclick = () => startSession({});
    }
  }

  // ---------------------------------------------------------------------------
  // Rhythms Screen Rendering
  // ---------------------------------------------------------------------------
  function renderRhythms() {
    const wrap = $("rhythms-list");
    if (wrap.dataset.rendered === "1") return;
    wrap.dataset.rendered = "1";

    wrap.innerHTML = "";
    window.RHCSA_RHYTHMS.forEach((r) => {
      const pillClass =
        r.badgeType === "critical" ? "pill-critical" :
        r.badgeType === "high" ? "pill-high" : "pill-medium";

      const card = document.createElement("div");
      card.className = "rhythm-card";
      let stepsHtml = r.steps.map((s) => `
        <div class="rhythm-step">
          <div class="rhythm-step-label">${escapeHtml(s.label)}</div>
          <pre class="code-block">${escapeHtml(s.cmd)}</pre>
        </div>
      `).join("");

      card.innerHTML = `
        <div class="rhythm-header">
          <div class="rhythm-title">${escapeHtml(r.title)}</div>
          <span class="score-pill ${pillClass}">${escapeHtml(r.badge)}</span>
        </div>
        ${stepsHtml}
        <div class="rescue-bar">🛟 ${escapeHtml(r.rescue)}</div>
      `;
      wrap.appendChild(card);
    });
  }

  // ---------------------------------------------------------------------------
  // Stats Screen Rendering
  // ---------------------------------------------------------------------------
  function renderStats() {
    const p = state.progress;
    const totalQs = window.RHCSA_QUESTIONS.length;
    const mastered = Object.keys(p.masteredIds).length;
    const missedCount = Object.keys(p.missedIds).length;
    const acc = p.answered ? Math.round((p.correct / p.answered) * 100) + "%" : "—";

    $("stat-mastered").textContent = String(mastered);
    $("stat-accuracy").textContent = acc;
    $("stat-missed").textContent = String(missedCount);

    const typeNames = [
      { key: "mcq", label: "Multiple Choice", color: "var(--blue)" },
      { key: "dnd", label: "Drag & Drop (Order + Match)", color: "var(--purple)" },
      { key: "fib", label: "Fill in the Blank (Terminal)", color: "var(--amber)" }
    ];
    $("stats-by-type").innerHTML = typeNames.map((t) => {
      const st = p.typeStats[t.key] || { answered: 0, correct: 0 };
      const pct = st.answered ? Math.round((st.correct / st.answered) * 100) : 0;
      return `
        <div style="margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;font-size:13.5px;margin-bottom:4px;">
            <span>${t.label}</span>
            <strong>${st.answered ? `${st.correct}/${st.answered} (${pct}%)` : "Not attempted"}</strong>
          </div>
          <div class="mini-bar"><div class="mini-bar-fill" style="width:${pct}%;background:${t.color};"></div></div>
        </div>
      `;
    }).join("");

    $("stats-by-domain").innerHTML = window.RHCSA_DOMAINS.map((d) => {
      const qs = window.RHCSA_QUESTIONS.filter((q) => q.domain === d.id);
      const m = qs.filter((q) => p.masteredIds[q.id]).length;
      const pct = qs.length ? Math.round((m / qs.length) * 100) : 0;
      return `
        <div style="margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;">
            <span>${d.icon} ${escapeHtml(d.shortName)} <span style="color:var(--text-dim);">(Last: ${d.baselineScore}%)</span></span>
            <strong>${m}/${qs.length} (${pct}%)</strong>
          </div>
          <div class="mini-bar"><div class="mini-bar-fill" style="width:${pct}%;"></div></div>
        </div>
      `;
    }).join("");

    const drillMissedBtn = $("btn-drill-missed");
    drillMissedBtn.disabled = missedCount === 0;
    drillMissedBtn.textContent = missedCount > 0
      ? `🔁 Drill Missed Queue (${missedCount} questions)`
      : "🔁 Missed Queue Empty (Nice!)";
  }

  // ---------------------------------------------------------------------------
  // Event Bindings
  // ---------------------------------------------------------------------------
  function bindEvents() {
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    $("toggle-weak-focus").addEventListener("change", (e) => {
      state.progress.prefs.weakFocus = e.target.checked;
      saveProgress();
      renderHome();
    });

    document.querySelectorAll("#weak-scope-chips .chip").forEach((c) => {
      c.addEventListener("click", () => {
        state.progress.prefs.weakScope = c.dataset.scope;
        saveProgress();
        renderHome();
      });
    });

    document.querySelectorAll("#type-filter-chips .chip").forEach((c) => {
      c.addEventListener("click", () => {
        state.progress.prefs.qtype = c.dataset.qtype;
        saveProgress();
        renderHome();
      });
    });

    document.querySelectorAll("#length-chips .chip[data-len]").forEach((c) => {
      c.addEventListener("click", () => {
        state.progress.prefs.length = Number(c.dataset.len);
        saveProgress();
        renderHome();
      });
    });

    $("chip-timer-toggle").addEventListener("click", () => {
      state.progress.prefs.timerEnabled = !state.progress.prefs.timerEnabled;
      saveProgress();
      renderHome();
    });

    $("btn-start-session").addEventListener("click", () => startSession({}));
    $("btn-quick-launch").addEventListener("click", () => startSession({}));

    $("btn-quiz-exit").addEventListener("click", () => {
      stopTimer();
      state.session = null;
      switchTab("home");
    });

    $("btn-show-hint").addEventListener("click", () => {
      $("q-hint-box").classList.remove("hidden");
    });

    $("btn-check-answer").addEventListener("click", checkAnswer);
    $("btn-next-question").addEventListener("click", nextQuestion);

    $("btn-summary-home").addEventListener("click", () => {
      state.session = null;
      switchTab("home");
    });

    $("btn-drill-missed").addEventListener("click", () => {
      const missed = window.RHCSA_QUESTIONS.filter((q) => state.progress.missedIds[q.id]);
      if (missed.length) startSession({ customPool: missed });
    });

    $("btn-reset-progress").addEventListener("click", () => {
      if (confirm("Reset all saved mastery, accuracy, and streak progress?")) {
        state.progress = defaultProgress();
        saveProgress();
        renderStats();
        renderHome();
      }
    });
  }

  // Boot
  bindEvents();
  renderHome();
})();
