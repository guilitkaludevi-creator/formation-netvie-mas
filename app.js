/* ==========================================================================
   Formation NetVie — 3-Slide Interactive Liquid Glass Engine
   Step-by-step presenter-controlled reveal, Dual Theme, Dual-Screen Console,
   Live WYSIWYG HTML Edit Mode (localStorage + HTML export)
   ========================================================================== */
(() => {
  'use strict';

  const STORAGE_THEME = 'netvie_formation_theme_v1';
  const STORAGE_SLIDES = 'netvie_formation_slides_html_v2';

  /* Oral scripts aligned to the new 3-slide order: [Couverture, Programme, SERAPHIN-PH] */
  const SLIDE_SCRIPTS = [
    [
      '<strong>Poser le cadre (15 min) :</strong> « Bonjour à toutes et à tous, merci d’être là. Vous avez déjà suivi la formation sur NetVie, donc aujourd’hui, l’idée n’est pas de tout reprendre depuis zéro. On se réunit pour un rappel opérationnel avant la mise en place définitive du logiciel à la MAS : rafraîchir les automatismes, harmoniser nos pratiques entre équipes et lever les derniers blocages pour démarrer sereinement le jour J. »'
    ],
    [
      '<strong>Le programme (2h) :</strong> « On est ensemble pour 2 heures, en mode rappels concrets, démonstrations ciblées et remises en main rapides — avec une petite pause possible si vous en ressentez le besoin. »',
      '<strong>Les 3 règles du jeu :</strong> 1. « Pas de jugement — chacun a son rythme et son niveau d’aisance avec l’outil. » 2. « Toutes les questions sont les bienvenues : il n’y a pas de question bête, c’est maintenant qu’il faut les poser. » 3. « On s’écoute, parce que la question d’un collègue aide souvent les autres. »',
      '<strong>Soutien technique :</strong> « Notre alternant est présent dans la salle tout au long de la session : si un identifiant, un mot de passe ou un favori coince, faites-lui signe tout de suite, il vous débloque sans ralentir le groupe. »',
      '<span class="script-action">[Astuce] Cliquez sur la slide (ou Espace / →) pour révéler chaque module et chaque règle un par un.</span>'
    ],
    [
      '<strong>Rappel de l’enjeu — le lien avec SERAPHIN-PH :</strong> « Avant de repasser sur l’outil, je vous rappelle pourquoi cette rigueur dès le lancement est aussi importante. NetVie est notre outil centralisé au quotidien : il nous permet de tracer chaque action — les soins, l’accompagnement éducatif, les activités — pour ensuite justifier et valider les besoins réels des résidents. C’est concrètement ce qui alimente les financements et les moyens de la MAS. Donc tout ce qu’on trace ensemble rend visible notre vrai travail sur le terrain. »',
      '<span class="script-action">[Démo Orisha] Ouvrir le catalogue des Séances et montrer la colonne Prestations Serafin-PH.</span>'
    ]
  ];

  /* DOM refs */
  const viewport = document.getElementById('slides-viewport');
  const getSlides = () => Array.from(viewport.querySelectorAll('.slide'));

  /* Tag original slides and capture pristine snapshots BEFORE any restore */
  Array.from(viewport.querySelectorAll('.slide')).forEach((s, i) => {
    if (!s.dataset.origIndex) s.dataset.origIndex = String(i);
  });
  const ORIGINAL_SLIDES_HTML = Array.from(viewport.querySelectorAll('.slide')).map((s) => {
    const clone = s.cloneNode(true);
    clone.classList.remove('is-active', 'is-prev');
    clone.querySelectorAll('.is-revealed').forEach((el) => el.classList.remove('is-revealed'));
    return clone.outerHTML;
  });

  /* Restore user-edited slides from localStorage (v2 = 3-slide edition) */
  try {
    const savedSlidesRaw = localStorage.getItem(STORAGE_SLIDES);
    if (savedSlidesRaw) {
      const parsed = JSON.parse(savedSlidesRaw);
      if (parsed && Array.isArray(parsed.slides) && parsed.slides.length > 0) {
        viewport.innerHTML = parsed.slides.join('\n');
        viewport.querySelectorAll('[contenteditable]').forEach((el) => {
          el.removeAttribute('contenteditable');
          el.removeAttribute('spellcheck');
        });
        getSlides().forEach((s, i) => {
          s.classList.toggle('is-active', i === 0);
          s.classList.remove('is-prev');
          s.querySelectorAll('.is-revealed').forEach((el) => el.classList.remove('is-revealed'));
        });
      }
    }
  } catch { /* ignore corrupted storage */ }

  const slideCounter = document.getElementById('slide-counter');
  const presCounter = document.getElementById('pres-counter');
  const stepIndicator = document.getElementById('step-indicator');
  const presStep = document.getElementById('pres-step');
  const btnRevealAll = document.getElementById('btn-reveal-all');
  const presRevealAll = document.getElementById('pres-reveal-all');
  const progressFill = document.getElementById('progress-fill');
  const progressTrack = document.getElementById('progress-track');
  const btnPresent = document.getElementById('btn-present');
  const presentLabel = document.getElementById('present-label');
  const btnTheme = document.getElementById('btn-theme');
  const themeLabel = document.getElementById('theme-label');
  const btnEditMode = document.getElementById('btn-edit-mode');
  const editSaveStatus = document.getElementById('edit-save-status');
  const toastEl = document.getElementById('toast');

  let current = 0;
  let currentStep = 0;
  let isEditMode = false;
  let lastEditableTarget = null;
  let slidesSaveTimer = null;
  let toastTimer = null;
  let idleTimer = null;
  let presenterWin = null;

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }
  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
  }

  /* Theme (Sombre Prisme / Cristal Clair) */
  function applyTheme(theme) {
    const t = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    themeLabel.textContent = t === 'dark' ? 'Cristal Clair' : 'Sombre Prisme';
    saveJSON(STORAGE_THEME, t);
  }
  applyTheme(loadJSON(STORAGE_THEME, 'dark'));
  btnTheme.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });

  /* Pointer-tracking specular sheen */
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest('.glass-card');
    if (card) {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }
    if (document.body.classList.contains('presentation-mode')) resetChromeIdle();
  }, { passive: true });

  /* ==========================================================================
     Step-by-step Reveal Engine
     ========================================================================== */
  function getMaxStep(slide) {
    if (!slide) return 0;
    let max = 0;
    slide.querySelectorAll('[data-step]').forEach((el) => {
      const n = Number(el.dataset.step);
      if (Number.isFinite(n) && n > max) max = n;
    });
    return max;
  }

  function applySteps(slide, step) {
    const max = getMaxStep(slide);
    currentStep = Math.max(0, Math.min(max, step));
    if (slide) {
      slide.querySelectorAll('[data-step]').forEach((el) => {
        const n = Number(el.dataset.step);
        el.classList.toggle('is-revealed', n <= currentStep);
      });
    }
    const stepText = `${currentStep} / ${max}`;
    if (stepIndicator) stepIndicator.textContent = stepText;
    if (presStep) presStep.textContent = `${currentStep}/${max}`;
    const revealLbl = (max > 0 && currentStep >= max) ? 'Rejouer' : 'Tout';
    if (btnRevealAll) {
      btnRevealAll.textContent = revealLbl;
      btnRevealAll.disabled = max === 0;
    }
    if (presRevealAll) {
      presRevealAll.textContent = revealLbl;
      presRevealAll.disabled = max === 0;
    }
    updateNavDisabled();
  }

  function updateNavDisabled() {
    const list = getSlides();
    const total = list.length;
    const max = getMaxStep(list[current]);
    const atStart = current === 0 && currentStep === 0;
    const atEnd = current >= total - 1 && currentStep >= max;
    const btnPrev = document.getElementById('btn-prev');
    const btnNext = document.getElementById('btn-next');
    const presPrev = document.getElementById('pres-prev');
    const presNext = document.getElementById('pres-next');
    if (btnPrev) btnPrev.disabled = atStart;
    if (btnNext) btnNext.disabled = atEnd;
    if (presPrev) presPrev.disabled = atStart;
    if (presNext) presNext.disabled = atEnd;
  }

  function goToSlide(index, initialStep = 0, fromSync = false) {
    const list = getSlides();
    if (!list.length) return;
    const next = Math.max(0, Math.min(list.length - 1, index));
    current = next;
    list.forEach((s, i) => {
      s.classList.toggle('is-active', i === current);
      s.classList.toggle('is-prev', i < current);
    });
    const activeSlide = list[current];
    if (activeSlide) activeSlide.scrollTop = 0;
    applySteps(activeSlide, initialStep);
    updateMeta();
    if (!fromSync) syncPresenterWin();
  }

  function stepNext() {
    const list = getSlides();
    const activeSlide = list[current];
    const max = getMaxStep(activeSlide);
    if (currentStep < max) {
      applySteps(activeSlide, currentStep + 1);
      syncPresenterWin();
    } else if (current < list.length - 1) {
      goToSlide(current + 1, 0);
    }
  }

  function stepPrev() {
    const list = getSlides();
    const activeSlide = list[current];
    if (currentStep > 0) {
      applySteps(activeSlide, currentStep - 1);
      syncPresenterWin();
    } else if (current > 0) {
      const prevSlide = list[current - 1];
      goToSlide(current - 1, getMaxStep(prevSlide));
    }
  }

  function toggleRevealAll() {
    const activeSlide = getSlides()[current];
    if (!activeSlide) return;
    const max = getMaxStep(activeSlide);
    if (max === 0) return;
    applySteps(activeSlide, currentStep < max ? max : 0);
    syncPresenterWin();
  }

  function updateMeta() {
    const list = getSlides();
    const total = list.length;
    if (current >= total) current = Math.max(0, total - 1);
    const activeSlide = list[current];
    const label = `${current + 1} / ${total}`;
    slideCounter.textContent = label;
    presCounter.textContent = label;
    progressFill.style.width = `${total ? ((current + 1) / total) * 100 : 0}%`;

    const origIdx = activeSlide && activeSlide.dataset.origIndex !== undefined ? Number(activeSlide.dataset.origIndex) : -1;
    const btnDelSlide = document.getElementById('ed-del-slide');
    if (btnDelSlide) btnDelSlide.disabled = total <= 1;
    const btnResetSlide = document.getElementById('ed-reset-slide');
    if (btnResetSlide) btnResetSlide.disabled = !(origIdx >= 0 && ORIGINAL_SLIDES_HTML[origIdx]);

    updateNavDisabled();
    renderOverviewHighlight();
  }

  /* Touch swipe navigation */
  (() => {
    let sx = 0, sy = 0, tracking = false;
    viewport.addEventListener('touchstart', (e) => {
      if (isEditMode || e.target.closest('input, textarea, button, a, [contenteditable="true"]')) { tracking = false; return; }
      const t = e.touches[0];
      sx = t.clientX; sy = t.clientY; tracking = true;
    }, { passive: true });
    viewport.addEventListener('touchend', (e) => {
      if (!tracking) return;
      tracking = false;
      const t = e.changedTouches[0];
      const dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) stepNext();
        else stepPrev();
      }
    }, { passive: true });
  })();

  document.getElementById('btn-prev').addEventListener('click', stepPrev);
  document.getElementById('btn-next').addEventListener('click', stepNext);
  document.getElementById('pres-prev').addEventListener('click', stepPrev);
  document.getElementById('pres-next').addEventListener('click', stepNext);
  btnRevealAll?.addEventListener('click', toggleRevealAll);
  presRevealAll?.addEventListener('click', toggleRevealAll);

  progressTrack.addEventListener('click', (e) => {
    const r = progressTrack.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    goToSlide(Math.round(ratio * Math.max(0, getSlides().length - 1)), 0);
  });

  /* Presentation Mode & Auto-hiding Chrome */
  function setPresentationMode(active) {
    if (active && isEditMode) setEditMode(false);
    document.body.classList.toggle('presentation-mode', active);
    presentLabel.textContent = active ? 'Formateur' : 'Présenter';
    if (active) resetChromeIdle();
    else {
      clearTimeout(idleTimer);
      document.body.classList.remove('chrome-idle');
    }
  }
  function resetChromeIdle() {
    document.body.classList.remove('chrome-idle');
    clearTimeout(idleTimer);
    if (document.body.classList.contains('presentation-mode')) {
      idleTimer = setTimeout(() => document.body.classList.add('chrome-idle'), 2500);
    }
  }
  btnPresent.addEventListener('click', () => setPresentationMode(!document.body.classList.contains('presentation-mode')));
  document.getElementById('pres-exit').addEventListener('click', () => setPresentationMode(false));

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().then(() => setPresentationMode(true)).catch(() => setPresentationMode(true));
    } else {
      document.exitFullscreen?.();
    }
  }
  document.getElementById('btn-fullscreen').addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && document.body.classList.contains('presentation-mode')) setPresentationMode(false);
  });

  /* Dual-Screen Presenter Console (script + timer + step-by-step remote, no comments) */
  function openPresenterWindow() {
    if (presenterWin && !presenterWin.closed) {
      presenterWin.focus();
      syncPresenterWin();
      return;
    }
    presenterWin = window.open('', 'NetViePresenterView', 'width=980,height=700');
    if (!presenterWin) {
      showToast('Autorisez les pop-ups pour ouvrir la console formateur.');
      return;
    }
    const slidesMeta = getSlides().map((s, i) => ({
      index: i,
      title: s.dataset.title || `Slide ${i + 1}`,
      module: s.dataset.module || '',
      duration: s.dataset.duration || '',
      origIndex: s.dataset.origIndex !== undefined ? Number(s.dataset.origIndex) : -1
    }));
    const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<title>Console Formateur — Formation NetVie</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;font-family:'Plus Jakarta Sans','Segoe UI',sans-serif;background:radial-gradient(circle at 10% 10%,#2b1046,#0d0716 55%,#081922);color:#f8f5fc;height:100vh;display:flex;flex-direction:column;overflow:hidden}
  header{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px 12px;padding:10px 16px;background:rgba(255,255,255,.07);border-bottom:1px solid rgba(255,255,255,.18);backdrop-filter:blur(22px)}
  .badge{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:11.5px;font-weight:700;background:rgba(192,38,211,.24);border:1px solid rgba(232,121,249,.45);color:#f0abfc}
  .btn{border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.10);color:#fff;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap}
  .btn:hover{background:rgba(255,255,255,.18)}
  .btn-p{background:linear-gradient(135deg,#a824b8,#d946ef);border-color:rgba(245,208,254,.5)}
  .timer{font-size:18px;font-weight:800;font-variant-numeric:tabular-nums;color:#5eead4;white-space:nowrap}
  main{flex:1;min-height:0;padding:16px;display:flex;flex-direction:column;gap:12px;overflow-y:auto}
  .card{flex:1;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.18);border-radius:18px;padding:18px 20px;display:flex;flex-direction:column;min-height:0;backdrop-filter:blur(20px)}
  h2{margin:0 0 10px;font-size:20px;letter-spacing:-.02em}
  h3{margin:0 0 8px;font-size:12px;color:#f0abfc;text-transform:uppercase;letter-spacing:.05em}
  .script{flex:1;overflow-y:auto;font-size:15.5px;line-height:1.62;color:rgba(236,229,248,.92)}
  .script p{margin:0 0 10px}
  .script .script-action{color:#7dd3fc;font-style:italic;font-weight:600}
  .next-box{padding:11px 14px;border-radius:14px;background:rgba(20,184,166,.12);border:1px solid rgba(45,212,191,.35);font-size:13.5px}
</style>
</head>
<body>
  <header>
    <div style="display:flex;align-items:center;gap:10px">
      <strong style="font-size:14px">Console Formateur NetVie</strong>
      <span class="badge" id="pv-step">Étape 0 / 0</span>
    </div>
    <div style="display:flex;align-items:center;gap:8px">
      <span class="timer" id="pv-timer">00:00 / 2:00:00</span>
      <button class="btn" id="t-toggle">Démarrer</button>
      <button class="btn" id="t-reset">Reset</button>
    </div>
    <div style="display:flex;align-items:center;gap:6px">
      <button class="btn" id="pv-prev">← Préc.</button>
      <span id="pv-count" style="font-size:13px;font-weight:700;padding:0 6px;font-variant-numeric:tabular-nums">1 / ${slidesMeta.length}</span>
      <button class="btn btn-p" id="pv-next">Étape suiv. →</button>
      <button class="btn" id="pv-all">Tout</button>
    </div>
  </header>
  <main>
    <div class="card">
      <h3 id="pv-kicker">Slide active</h3>
      <h2 id="pv-title">—</h2>
      <div class="script" id="pv-script"></div>
    </div>
    <div class="next-box" id="pv-next-preview"></div>
  </main>
  <script>
    const META = ${JSON.stringify(slidesMeta)};
    const SCRIPTS = ${JSON.stringify(SLIDE_SCRIPTS)};
    let sec = 0, running = false, iv = null;
    const fmt = (s) => { const h=Math.floor(s/3600), m=Math.floor((s%3600)/60), ss=s%60, p=n=>String(n).padStart(2,'0'); return (h>0?h+':':'')+p(m)+':'+p(ss); };
    const renderTimer = () => { document.getElementById('pv-timer').textContent = fmt(sec) + ' / 2:00:00'; };
    document.getElementById('t-toggle').onclick = () => { running=!running; document.getElementById('t-toggle').textContent=running?'Pause':'Reprendre'; if(running) iv=setInterval(()=>{sec++;renderTimer();},1000); else clearInterval(iv); };
    document.getElementById('t-reset').onclick = () => { running=false; clearInterval(iv); sec=0; document.getElementById('t-toggle').textContent='Démarrer'; renderTimer(); };
    function applyState(state) {
      const idx = state.current; const m = META[idx] || {};
      document.getElementById('pv-count').textContent = (idx+1)+' / '+META.length;
      document.getElementById('pv-step').textContent = 'Étape '+state.step+' / '+state.maxStep;
      document.getElementById('pv-kicker').textContent = 'Slide '+(idx+1)+(m.duration?' • '+m.duration:'');
      document.getElementById('pv-title').textContent = m.title || '';
      const lines = (m.origIndex >= 0 && SCRIPTS[m.origIndex]) ? SCRIPTS[m.origIndex] : ['Slide personnalisée.'];
      document.getElementById('pv-script').innerHTML = lines.map(p=>'<p>'+p+'</p>').join('');
      const nxt = META[idx+1];
      document.getElementById('pv-next-preview').innerHTML = nxt ? '<strong>Slide suivante :</strong> '+(nxt.index+1)+' — '+nxt.title : '<strong>Fin de présentation</strong>';
    }
    window.addEventListener('message', e => { if (e.data && e.data.type === 'NETVIE_SYNC') applyState(e.data); });
    document.getElementById('pv-prev').onclick = () => window.opener && window.opener.postMessage({type:'NETVIE_STEP_PREV'}, '*');
    document.getElementById('pv-next').onclick = () => window.opener && window.opener.postMessage({type:'NETVIE_STEP_NEXT'}, '*');
    document.getElementById('pv-all').onclick = () => window.opener && window.opener.postMessage({type:'NETVIE_REVEAL_ALL'}, '*');
    window.addEventListener('keydown', e => { if(e.key==='ArrowRight'||e.key===' '){e.preventDefault();document.getElementById('pv-next').click();} if(e.key==='ArrowLeft'){e.preventDefault();document.getElementById('pv-prev').click();} if(e.key.toLowerCase()==='a'){document.getElementById('pv-all').click();} });
    window.opener && window.opener.postMessage({type:'NETVIE_READY'}, '*');
  <\/script>
</body>
</html>`;
    presenterWin.document.open();
    presenterWin.document.write(html);
    presenterWin.document.close();
  }

  function syncPresenterWin() {
    if (!presenterWin || presenterWin.closed) return;
    const activeSlide = getSlides()[current];
    presenterWin.postMessage({
      type: 'NETVIE_SYNC',
      current,
      step: currentStep,
      maxStep: getMaxStep(activeSlide)
    }, '*');
  }
  window.addEventListener('message', (e) => {
    if (!e.data || !e.data.type) return;
    if (e.data.type === 'NETVIE_READY') syncPresenterWin();
    if (e.data.type === 'NETVIE_STEP_NEXT') stepNext();
    if (e.data.type === 'NETVIE_STEP_PREV') stepPrev();
    if (e.data.type === 'NETVIE_REVEAL_ALL') toggleRevealAll();
  });
  document.getElementById('btn-presenter-win')?.addEventListener('click', openPresenterWindow);

  /* Overview Modal */
  const overviewModal = document.getElementById('overview-modal');
  const overviewGrid = document.getElementById('overview-grid');
  function openOverview() {
    const list = getSlides();
    overviewGrid.innerHTML = list.map((s, i) => `
      <button class="overview-tile ${i === current ? 'is-current' : ''}" type="button" data-ov="${i}">
        <span class="num">Slide ${i + 1}</span>
        <strong>${s.dataset.title || ''}</strong>
        <span class="mod">${s.dataset.module || ''}</span>
      </button>`).join('');
    overviewGrid.querySelectorAll('[data-ov]').forEach((b) => {
      b.addEventListener('click', () => { goToSlide(Number(b.dataset.ov), 0); closeOverview(); });
    });
    const ovTitle = overviewModal.querySelector('.modal-bar strong');
    if (ovTitle) ovTitle.textContent = `Plan de la présentation (${list.length} diapositive${list.length > 1 ? 's' : ''})`;
    overviewModal.classList.add('is-open');
  }
  function closeOverview() { overviewModal.classList.remove('is-open'); }
  function renderOverviewHighlight() {
    if (!overviewModal.classList.contains('is-open')) return;
    overviewGrid.querySelectorAll('.overview-tile').forEach((t, i) => t.classList.toggle('is-current', i === current));
  }
  document.getElementById('btn-overview').addEventListener('click', openOverview);
  document.getElementById('ov-close').addEventListener('click', closeOverview);
  overviewModal.addEventListener('click', (e) => { if (e.target === overviewModal) closeOverview(); });

  /* Keyboard Shortcuts */
  document.addEventListener('keydown', (e) => {
    const tag = e.target.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT' || e.target.isContentEditable) {
      if (e.key === 'Escape') e.target.blur();
      return;
    }
    if (e.key === 'Escape') {
      if (overviewModal.classList.contains('is-open')) return closeOverview();
      if (isEditMode) return setEditMode(false);
      if (document.body.classList.contains('presentation-mode')) setPresentationMode(false);
      return;
    }
    if (overviewModal.classList.contains('is-open')) return;

    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault();
      if (e.shiftKey) goToSlide(current + 1, 0);
      else stepNext();
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      if (e.shiftKey) goToSlide(current - 1, 0);
      else stepPrev();
    } else if (e.key === 'Home') { e.preventDefault(); goToSlide(0, 0); }
    else if (e.key === 'End') { e.preventDefault(); goToSlide(Math.max(0, getSlides().length - 1), 0); }
    else if (e.key.toLowerCase() === 'a') { e.preventDefault(); toggleRevealAll(); }
    else if (e.key.toLowerCase() === 'p') { e.preventDefault(); setPresentationMode(!document.body.classList.contains('presentation-mode')); }
    else if (e.key.toLowerCase() === 'e') { if (!document.body.classList.contains('presentation-mode')) { e.preventDefault(); setEditMode(!isEditMode); } }
    else if (e.key.toLowerCase() === 'f') { e.preventDefault(); toggleFullscreen(); }
    else if (e.key.toLowerCase() === 'o' || e.key.toLowerCase() === 'g') { openOverview(); }
  });

  /* Unified Event Delegation inside #slides-viewport */
  viewport.addEventListener('click', (e) => {
    const delBtn = e.target.closest('.custom-del-btn');
    if (delBtn) {
      e.preventDefault();
      e.stopPropagation();
      const victim = delBtn.closest('.is-custom-bullet, .is-custom-card');
      if (victim) {
        victim.remove();
        updateMeta();
        saveSlidesEdits();
      }
      return;
    }

    const roleTab = e.target.closest('#role-filter-tabs .seg-tab');
    if (roleTab) {
      const role = roleTab.dataset.role;
      viewport.querySelectorAll('#role-filter-tabs .seg-tab').forEach((t) => t.classList.toggle('is-active', t === roleTab));
      viewport.querySelectorAll('#roadmap-grid .roadmap-item').forEach((item) => {
        if (role === 'all') item.classList.remove('is-dim', 'is-highlight');
        else {
          const match = (item.dataset.roles || '').split(' ').includes(role);
          item.classList.toggle('is-dim', !match);
          item.classList.toggle('is-highlight', match);
        }
      });
      return;
    }

    if (isEditMode) {
      if (e.target.closest('a, [data-goto]')) e.preventDefault();
      return;
    }

    const gotoBtn = e.target.closest('[data-goto]');
    if (gotoBtn) { goToSlide(Number(gotoBtn.dataset.goto), 0); return; }

    /* Clicking slide background or non-interactive content reveals the next step */
    if (!e.target.closest('button, a, input, textarea, .seg-tab, .roadmap-item, .custom-del-btn')) {
      stepNext();
    }
  });

  viewport.addEventListener('input', (e) => {
    if (isEditMode && e.target && e.target.isContentEditable) {
      const activeSlide = e.target.closest('.slide');
      if (activeSlide && (e.target.classList.contains('slide-title') || e.target.classList.contains('cover-title'))) {
        activeSlide.dataset.title = e.target.textContent.trim().replace(/\s+/g, ' ');
      }
      scheduleSlidesSave();
    }
  });

  viewport.addEventListener('focusin', (e) => {
    if (isEditMode && e.target && e.target.isContentEditable) {
      lastEditableTarget = e.target;
    }
  });

  /* ==========================================================================
     Live HTML Edit Mode (WYSIWYG inline editing + localStorage + HTML Export)
     ========================================================================== */
  const EDITABLE_SELECTOR = [
    '.cover-title', '.cover-desc', '.cover-kicker',
    '.slide-title', '.slide-subtitle',
    '.card-title', '.card-text',
    '.clean-list li > span:not(.dot)',
    '.callout p', '.callout-title > span',
    '.practice-strip > span:not(.practice-badge)',
    '.live-demo-cue-left > span:not(.live-dot):not(.live-demo-tag)',
    '.cover-stat strong', '.cover-stat span',
    '.serafin-code', '.serafin-row strong', '.serafin-row span',
    '.roadmap-item strong', '.roadmap-top span'
  ].join(', ');

  function applyEditableAttributes(enable) {
    viewport.querySelectorAll(EDITABLE_SELECTOR).forEach((el) => {
      if (el.closest('.custom-del-btn')) return;
      if (enable) {
        el.setAttribute('contenteditable', 'true');
        el.setAttribute('spellcheck', 'true');
      } else {
        el.removeAttribute('contenteditable');
        el.removeAttribute('spellcheck');
      }
    });
  }

  function serializeSlidesArray() {
    return getSlides().map((s) => {
      const clone = s.cloneNode(true);
      clone.classList.remove('is-active', 'is-prev');
      clone.querySelectorAll('.is-revealed').forEach((el) => el.classList.remove('is-revealed'));
      clone.querySelectorAll('[contenteditable]').forEach((el) => {
        el.removeAttribute('contenteditable');
        el.removeAttribute('spellcheck');
      });
      return clone.outerHTML;
    });
  }

  function saveSlidesEdits() {
    const ok = saveJSON(STORAGE_SLIDES, {
      updatedAt: new Date().toISOString(),
      slides: serializeSlidesArray()
    });
    if (editSaveStatus) editSaveStatus.textContent = ok ? 'Sauvegardé ✓' : 'Erreur stockage';
  }

  function scheduleSlidesSave() {
    if (editSaveStatus) editSaveStatus.textContent = 'Sauvegarde…';
    clearTimeout(slidesSaveTimer);
    slidesSaveTimer = setTimeout(saveSlidesEdits, 300);
  }

  function setEditMode(active) {
    if (active && document.body.classList.contains('presentation-mode')) setPresentationMode(false);
    isEditMode = Boolean(active);
    document.body.classList.toggle('edit-mode', isEditMode);
    if (btnEditMode) btnEditMode.classList.toggle('is-active', isEditMode);
    applyEditableAttributes(isEditMode);
    if (isEditMode) {
      if (editSaveStatus) editSaveStatus.textContent = 'Prêt';
      updateMeta();
    } else {
      lastEditableTarget = null;
      if (document.activeElement && document.activeElement.isContentEditable) document.activeElement.blur();
      saveSlidesEdits();
      applySteps(getSlides()[current], currentStep);
    }
  }

  btnEditMode?.addEventListener('click', () => setEditMode(!isEditMode));
  document.getElementById('ed-done')?.addEventListener('click', () => setEditMode(false));

  ['ed-bold', 'ed-italic'].forEach((id) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('mousedown', (e) => e.preventDefault());
    btn.addEventListener('click', () => {
      if (!isEditMode) return;
      document.execCommand(id === 'ed-bold' ? 'bold' : 'italic', false, null);
      saveSlidesEdits();
    });
  });

  document.getElementById('ed-add-bullet')?.addEventListener('click', () => {
    const activeSlide = getSlides()[current];
    if (!activeSlide) return;
    const nextStep = getMaxStep(activeSlide) + 1;
    let list = lastEditableTarget?.closest?.('.clean-list');
    if (!list || !activeSlide.contains(list)) list = activeSlide.querySelector('.clean-list');
    if (!list) {
      const body = activeSlide.querySelector('.slide-body');
      if (!body) { showToast('Impossible d’ajouter une puce sur cette slide.'); return; }
      const card = document.createElement('div');
      card.className = 'glass-card card-pad is-custom-card';
      card.dataset.step = String(nextStep);
      card.innerHTML = `<button class="custom-del-btn" type="button" title="Supprimer cette carte">×</button>
        <h3 class="card-title">Points clés</h3>
        <ul class="clean-list"></ul>`;
      body.appendChild(card);
      list = card.querySelector('.clean-list');
    }
    const li = document.createElement('li');
    li.className = 'is-custom-bullet';
    li.dataset.step = String(getMaxStep(activeSlide) + 1);
    li.innerHTML = `<span class="dot"></span><span>Nouveau point à compléter</span><button class="custom-del-btn" type="button" title="Supprimer cette puce">×</button>`;
    list.appendChild(li);
    applyEditableAttributes(true);
    li.querySelector('span:not(.dot)')?.focus();
    updateMeta();
    applySteps(activeSlide, currentStep);
    saveSlidesEdits();
    showToast('Puce ajoutée (nouvelle étape).');
  });

  document.getElementById('ed-add-card')?.addEventListener('click', () => {
    const activeSlide = getSlides()[current];
    if (!activeSlide) return;
    const container = activeSlide.querySelector('.slide-body') || activeSlide;
    const card = document.createElement('div');
    card.className = 'glass-card card-pad is-custom-card';
    card.style.flexShrink = '0';
    card.dataset.step = String(getMaxStep(activeSlide) + 1);
    card.innerHTML = `<button class="custom-del-btn" type="button" title="Supprimer cette carte">×</button>
      <h3 class="card-title">Nouvelle carte</h3>
      <p class="card-text">Cliquez ici pour modifier le texte.</p>`;
    container.appendChild(card);
    applyEditableAttributes(true);
    card.querySelector('.card-title')?.focus();
    updateMeta();
    applySteps(activeSlide, currentStep);
    saveSlidesEdits();
    showToast('Carte ajoutée (nouvelle étape).');
  });

  document.getElementById('ed-add-slide')?.addEventListener('click', () => {
    const list = getSlides();
    const activeSlide = list[current];
    const newSlide = document.createElement('section');
    newSlide.className = 'slide';
    newSlide.dataset.customSlide = '1';
    newSlide.dataset.module = 'Slide personnalisée';
    newSlide.dataset.duration = '5 min';
    newSlide.dataset.title = 'Nouvelle diapositive';
    newSlide.innerHTML = `
      <div class="slide-head">
        <div class="slide-head-main">
          <div class="slide-eyebrow">
            <span class="glass-pill-badge accent">Nouvelle slide</span>
          </div>
          <h2 class="slide-title">Titre de la <span class="gradient-text">diapositive</span></h2>
        </div>
      </div>
      <div class="slide-body">
        <div class="glass-card card-pad is-custom-card" style="flex-shrink:0;" data-step="1">
          <button class="custom-del-btn" type="button" title="Supprimer cette carte">×</button>
          <h3 class="card-title">Points essentiels</h3>
          <ul class="clean-list">
            <li class="is-custom-bullet" data-step="2"><span class="dot"></span><span>Premier point clé</span><button class="custom-del-btn" type="button" title="Supprimer cette puce">×</button></li>
            <li class="is-custom-bullet" data-step="3"><span class="dot"></span><span>Deuxième point clé</span><button class="custom-del-btn" type="button" title="Supprimer cette puce">×</button></li>
          </ul>
        </div>
      </div>`;
    if (activeSlide && activeSlide.nextSibling) viewport.insertBefore(newSlide, activeSlide.nextSibling);
    else viewport.appendChild(newSlide);
    goToSlide(current + 1, 0);
    applyEditableAttributes(true);
    newSlide.querySelector('.slide-title')?.focus();
    saveSlidesEdits();
    showToast('Nouvelle slide insérée !');
  });

  document.getElementById('ed-del-slide')?.addEventListener('click', () => {
    const list = getSlides();
    if (list.length <= 1) { showToast('Impossible de supprimer la dernière slide.'); return; }
    if (!confirm(`Supprimer la slide ${current + 1} (« ${list[current].dataset.title || 'Sans titre'} ») ?`)) return;
    list[current].remove();
    current = Math.max(0, current - 1);
    goToSlide(current, 0);
    saveSlidesEdits();
    showToast('Slide supprimée.');
  });

  document.getElementById('ed-reset-slide')?.addEventListener('click', () => {
    const activeSlide = getSlides()[current];
    if (!activeSlide) return;
    const origIdx = activeSlide.dataset.origIndex !== undefined ? Number(activeSlide.dataset.origIndex) : -1;
    if (origIdx < 0 || !ORIGINAL_SLIDES_HTML[origIdx]) {
      showToast('Cette slide est personnalisée (utilisez « 🗑 Slide » pour la supprimer).');
      return;
    }
    if (!confirm(`Restaurer la slide ${current + 1} à sa version d’origine ?`)) return;
    const tmp = document.createElement('div');
    tmp.innerHTML = ORIGINAL_SLIDES_HTML[origIdx];
    const fresh = tmp.firstElementChild;
    fresh.classList.add('is-active');
    activeSlide.replaceWith(fresh);
    if (isEditMode) applyEditableAttributes(true);
    goToSlide(current, 0);
    saveSlidesEdits();
    showToast('Slide restaurée.');
  });

  document.getElementById('ed-reset-all')?.addEventListener('click', () => {
    if (!confirm('Réinitialiser TOUTES les slides à leur version d’origine ?')) return;
    try { localStorage.removeItem(STORAGE_SLIDES); } catch { /* ignore */ }
    viewport.innerHTML = ORIGINAL_SLIDES_HTML.join('\n');
    if (isEditMode) applyEditableAttributes(true);
    goToSlide(0, 0);
    if (editSaveStatus) editSaveStatus.textContent = 'Restauré ✓';
    showToast('Présentation restaurée à l’origine.');
  });

  document.getElementById('ed-download-html')?.addEventListener('click', () => {
    saveSlidesEdits();
    const docClone = document.documentElement.cloneNode(true);
    const bodyClone = docClone.querySelector('body');
    if (bodyClone) bodyClone.classList.remove('edit-mode', 'presentation-mode', 'chrome-idle');
    const vpClone = docClone.querySelector('#slides-viewport');
    if (vpClone) {
      vpClone.innerHTML = serializeSlidesArray().join('\n\n        ');
      const first = vpClone.querySelector('.slide');
      if (first) first.classList.add('is-active');
    }
    docClone.querySelectorAll('.is-revealed').forEach((el) => el.classList.remove('is-revealed'));
    docClone.querySelectorAll('[contenteditable]').forEach((el) => {
      el.removeAttribute('contenteditable');
      el.removeAttribute('spellcheck');
    });
    docClone.querySelectorAll('.modal-backdrop.is-open').forEach((m) => m.classList.remove('is-open'));
    const editBtn = docClone.querySelector('#btn-edit-mode');
    if (editBtn) editBtn.classList.remove('is-active');
    const ovGrid = docClone.querySelector('#overview-grid');
    if (ovGrid) ovGrid.innerHTML = '';
    const toastClone = docClone.querySelector('#toast');
    if (toastClone) { toastClone.textContent = ''; toastClone.classList.remove('is-visible'); }
    const htmlOut = '<!DOCTYPE html>\n' + docClone.outerHTML;
    const blob = new Blob([htmlOut], { type: 'text/html;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'index.html';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    showToast('index.html mis à jour téléchargé !');
  });

  /* Boot cleanly on Slide 1, Step 0 */
  goToSlide(0, 0);
})();
