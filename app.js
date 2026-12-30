/* ==========================================================================
   Formation NetVie — Interactive Liquid Glass Engine (Live Demo Orisha)
   0 screenshots, 0 resident data, private speaker notes (localStorage),
   Presentation Mode, Dual-Screen Presenter Console
   ========================================================================== */
(() => {
  'use strict';

  const STORAGE_NOTES = 'netvie_formation_notes_v1';
  const STORAGE_THEME = 'netvie_formation_theme_v1';
  const STORAGE_CHECKS = 'netvie_formation_checks_v1';
  const STORAGE_DOCK = 'netvie_formation_dock_collapsed_v1';
  const STORAGE_SLIDES = 'netvie_formation_slides_html_v1';

  /* Exact oral script & blue-italic action markers from Formation net vie interne.docx */
  const SLIDE_SCRIPTS = [
    [
      '<strong>Poser le cadre (15 min) :</strong> « Bonjour à toutes et à tous, merci d’être là. Vous avez déjà suivi la formation sur NetVie, donc aujourd’hui, l’idée n’est pas de tout reprendre depuis zéro. On se réunit pour un rappel opérationnel avant la mise en place définitive du logiciel à la MAS : rafraîchir les automatismes, harmoniser nos pratiques entre équipes et lever les derniers blocages pour que chacun démarre sereinement le jour J. »'
    ],
    [
      '<strong>Rappel de l’enjeu : le lien avec SERAPHIN-PH :</strong> « Avant de repasser sur l’outil, je vous rappelle pourquoi cette rigueur dès le lancement est aussi importante. NetVie est notre outil centralisé au quotidien : il nous permet de tracer chaque action — les soins, l’accompagnement éducatif, les activités — pour ensuite justifier et valider les besoins réels des résidents. C’est concrètement ce qui alimente les financements et les moyens de la MAS. Donc tout ce qu’on trace ensemble rend visible notre vrai travail sur le terrain. »'
    ],
    [
      '<strong>Le programme (2h) :</strong> « On est ensemble pour 2 heures, en mode rappels concrets, démonstrations ciblées et remises en main rapides — avec une petite pause possible si vous en ressentez le besoin. »',
      '<strong>Les 3 règles du jeu :</strong> 1. « Pas de jugement — chacun a son rythme et son niveau d’aisance avec l’outil. » 2. « Toutes les questions sont les bienvenues : il n’y a pas de question bête, c’est maintenant qu’il faut les poser. » 3. « On s’écoute, parce que la question d’un collègue aide souvent les autres. »',
      '<strong>Soutien technique :</strong> « Notre alternant est présent dans la salle tout au long de la session : si un identifiant, un mot de passe ou un favori coince, faites-lui signe tout de suite, il vous débloque sans ralentir le groupe. »',
      '<span class="script-action">[Transition] Ouvrir Google Chrome sur le vidéoprojecteur.</span>'
    ],
    [
      '<strong>Accès Chrome & favori (20–25 min) :</strong> « Depuis votre session d’ordinateur, on passe par Google Chrome et on rappelle l’adresse : https://fondation-sjd.netsoins.com/. Assurez-vous bien que le lien est enregistré dans vos favoris (la petite étoile à droite du lien) sur votre poste habituel : dès le jour J, vous y accédez en un clic. »',
      '<span class="script-action">[Démo écran] Afficher l’URL exacte, ouvrir NetVie et pointer l’étoile dans la barre d’adresse Chrome.</span>',
      '<strong>Identifiants :</strong> « Votre adresse mail professionnelle et votre mot de passe — c’est le même que Outlook. En cas d’oubli ou de blocage au quotidien : contacter le pôle SI. »',
      '<strong>Session personnelle :</strong> « Ne travaillez jamais sur la session d’un collègue. Chaque validation et chaque signature sont nominatives et horodatées. Dès que vous vous éloignez du poste, vous verrouillez ou fermez votre session. »',
      '<span class="script-action">[Démo écran] Cliquer sur le bouton « éteindre » pour rappeler la déconnexion propre de NetVie.</span>'
    ],
    [
      '<span class="script-action">[Démo écran] Projeter la vraie page d’accueil NetVie / Orisha en parallèle.</span>',
      '« Je vous fais un rapide rappel visuel de la page d’accueil : en haut, la barre de navigation regroupe les icônes clés pour circuler sans vous perdre. »',
      '« Et sur votre tableau de bord, gardez le réflexe de regarder quatre zones en arrivant en poste : la <strong>barre de recherche résident</strong>, les <strong>alertes du jour</strong>, les <strong>transmissions récentes</strong> et les <strong>tâches en attente</strong>. »'
    ],
    [
      '<strong>Point clé MAS — la boîte « Filtre » :</strong> « Les filtres ont été créés en amont par unité — M1 A, M1 B, M2A, M2B, M3A, M3B — et chacun affichera exactement les tâches inscrites dans les plans de soins de votre unité. Pour les AS et IDE, il faudra aussi adapter les plannings à ce fonctionnement pour rester fluides dès le démarrage. »',
      '« Point de vigilance : vérifiez toujours quel filtre est activé en haut de l’écran. Un mauvais filtre coché peut faire croire qu’un résident ou une tâche a “disparu”, alors qu’il est juste masqué. »',
      '<span class="script-action">[Pratique — 5 min] Circuler dans la salle avec l’alternant pour contrôler que chaque accès, favori et filtre fonctionnent avant le jour J.</span>'
    ],
    [
      '<strong>Les Transmissions (25 min) :</strong> « L’objectif est qu’on ait tous les mêmes réflexes dès le premier jour. Deux chemins d’accès : l’icône transmission flash dans la barre de navigation, ou l’onglet Soins / Transmissions dans le dossier du résident. »',
      '<span class="script-action">[Démo écran] Rappeler rapidement l’icône « transmission flash » puis l’onglet « Soins / Transmissions » d’une fiche résident.</span>',
      '<strong>Quand écrire ?</strong> « Au fil de l’eau, dès qu’un événement significatif survient — on évite absolument d’attendre la fin de poste. Et systématiquement avant les relèves d’équipe. Ce qui n’est pas tracé n’existe pas (lien SERAPHIN-PH). »',
      '<strong>Qualité & dictée vocale :</strong> « Rédaction factuelle, objective, professionnelle et concise. Sans interprétation ni jugement. »',
      '<span class="script-action">[Démo écran] Refaire une démo express de la dictée vocale puis relire la phrase avant de valider.</span>'
    ],
    [
      '<strong>Narrative vs Ciblée (DAR) :</strong> « La transmission narrative : pour une info ponctuelle du quotidien ou de l’éducatif qui ne demande pas de suivi d’un poste à l’autre (atelier, repas, visite, nuit calme). »',
      '« La transmission ciblée : dès qu’il y a un problème de santé, un symptôme nouveau, un événement indésirable, une douleur, un trouble du comportement ou une situation à surveiller en équipe. »',
      '<span class="script-action">[Démo écran] Ouvrir une transmission ciblée et rappeler les quatre champs DAR (Cible, Données, Actions, Résultats).</span>'
    ],
    [
      '<strong>Suivi sans doublon & clôture :</strong> « Quand une cible est déjà ouverte, on ne recrée pas de doublon. Je la retrouve (tableau de bord, onglet Transmissions ou filtres) et j’ajoute un suivi pour écrire la suite. »',
      '« Une fois la situation résolue ou stabilisée, on la clôture : IDE ou médecin pour une cible médicale, équipe ou éducateur pour une cible éducative ou quotidienne. »',
      '<span class="script-action">[Démo écran] Retrouver une cible ouverte via les filtres, ajouter un suivi puis pointer le bouton de clôture.</span>',
      '<span class="script-action">[Pratique — 5 à 10 min] Accompagner la remise en main sur le dossier test (avec l’alternant) : 1 narrative, 1 ciblée DAR, 1 suivi + repérer la clôture.</span>'
    ],
    [
      '<strong>Le Plan de Soin (25 min) :</strong> « Notre feuille de route quotidienne personnalisée : quels actes réaliser, à quel moment, selon quelles consignes et par quel corps de métier. C’est là que nos filtres d’unités (M1A à M3B) prennent tout leur sens — en lien avec SERAPHIN-PH. »',
      '<span class="script-action">[Démo écran] Basculer de la vue globale par unité (filtre) vers le plan de soin individuel d’un résident.</span>',
      '<strong>Fenêtre 2h avant / 8h après :</strong> « Vous disposez d’une fenêtre de 2 heures avant à 8 heures après l’horaire prévu pour signer un soin. Passé ce délai, il n’est plus validable normalement. On valide bien pendant son poste, sans reporter au lendemain — toujours sur sa propre session. »'
    ],
    [
      '<strong>Validation : réalisé & NON réalisé :</strong> « Pour un soin réalisé, je signe l’acte (individuellement ou par créneau), avec un petit commentaire si utile. »',
      '« On ne laisse jamais une ligne vide. Si un soin n’est pas fait, je coche “Non réalisé” et je mets un motif court et factuel (refus, absence / sortie / activité, hospitalisation, contre-indication…). Dès qu’il y a refus répété ou motif médical : transmission ciblée + alerte à l’IDE. »',
      '<span class="script-action">[Démo écran] Valider un soin réalisé, puis passer un second acte en « Non réalisé » avec un motif court.</span>',
      '<span class="script-action">[Pratique — 5 min] Sélectionner son filtre d’unité, signer 1 soin réalisé et tracer 1 soin non réalisé avec son motif sur le dossier test.</span>'
    ],
    [
      '<strong>Agendas & RDV médicaux (20 min) :</strong> « Trois vues à bien avoir en tête selon votre métier : agenda du résident, agendas des professionnels / services, et repérer les RDV ou activités où vous êtes accompagnant(e). »',
      '<span class="script-action">[Démo écran] Ouvrir Agenda / Planning et basculer entre la vue résident et la vue professionnel.</span>',
      '« Dès qu’un RDV ou une séance est fixé, on l’inscrit sans attendre : date, heure de début et de fin, lieu, motif, accompagnant désigné, mode de transport et consignes particulières (“à jeun”, “prévoir DLU + carte vitale + ordonnance”). »'
    ],
    [
      '<strong>Focus Éducateurs / Accompagnants :</strong> « Vos trois réflexes après une activité : 1. Valider les présences (présent, absent, refus — indispensable pour SERAPHIN-PH). 2. Rédiger un court compte rendu factuel. 3. Lier au Projet Personnalisé (PP). »',
      '<span class="script-action">[Démo écran] Rappeler rapidement le pointage des présences et la zone compte rendu / lien PP.</span>',
      '<strong>Focus AS / IDE / Équipe encadrante — Mouvements :</strong> « Urgence, hospitalisation, absence, retour famille… On saisit immédiatement au départ et dès le retour : dossier résident → onglet Mouvements → Ajouter un mouvement → motif + date et heure → valider. »',
      '<span class="script-action">[Pratique — 5 min] Selon votre métier, testez soit une présence + un court CR d’activité, soit un mouvement d’absence sur votre dossier test.</span>'
    ],
    [
      '<strong>Les Relevés (10 min) :</strong> « Deux familles : constantes vitales (T°, TA, pouls, SpO2, glycémie) et suivis cliniques/quotidiens (poids, selles/transit, hydratation, douleur, suivi des crises). »',
      '<span class="script-action">[Démo écran] Ouvrir l’onglet Relevés / Constantes / Diagrammes et montrer une saisie rapide.</span>',
      '<strong>Seuils d’alerte :</strong> « Devant une valeur anormale, saisir dans NetVie ne suffit pas. Je préviens immédiatement l’IDE (ou le médecin) et je complète par une transmission ciblée. »',
      '<span class="script-action">[Pratique express — 1 à 2 min] Saisissez une température et un suivi de selles sur le dossier test et vérifiez que la courbe se met bien à jour.</span>'
    ],
    [
      '<strong>Le DLU — Dossier de Liaison d’Urgence (5–10 min) :</strong> « C’est le document vital remis au SAMU, aux pompiers et aux urgences lors d’un transfert. Je veux être sûr que chacun sache le retrouver en quelques secondes, même sous stress ou en pleine nuit. »',
      '<span class="script-action">[Démo écran] Afficher l’accès rapide au module DLU, parcourir les rubriques critiques puis rappeler l’export PDF / l’impression.</span>',
      '<strong>Réflexe en 3 étapes lors d’un départ aux urgences :</strong> 1. J’imprime le DLU (et joins les documents utiles). 2. Je déclare le mouvement “Hospitalisation / Urgence” dans NetVie. 3. Je rédige une transmission ciblée pour informer l’équipe et assurer la relève.'
    ],
    [
      '<strong>Clôture (5 min) — Les 5 réflexes clés :</strong> 1. Ma propre session + déconnexion bouton éteindre. 2. Mon filtre d’unité dès l’accueil. 3. Transmissions factuelles au fil de l’eau (narrative / DAR). 4. Plan de soin dans la fenêtre 2h avant / 8h après + motif si non réalisé. 5. Mouvements et impression du DLU en urgence/hospitalisation/absence.',
      '<span class="script-action">[Clôture salle] Ouvrir les dernières questions et finaliser le check des accès / favoris avec l’alternant.</span>',
      '« Pour tout souci technique ou mot de passe : pôle SI. Pour les questions d’usage au quotidien : référents NetVie et équipe encadrante. Merci à toutes et à tous pour votre implication, et très bon démarrage sur NetVie ! »'
    ]
  ];

  const HOTSPOTS = {
    1: {
      badge: 'Zone 1 / 4',
      title: 'Barre de recherche résident',
      desc: 'Tapez un nom ou ouvrez le trombinoscope pour accéder au dossier.'
    },
    2: {
      badge: 'Zone 2 / 4',
      title: 'Alertes du jour & Urgences',
      desc: 'Accès direct au DLU, prescriptions et situations urgentes.'
    },
    3: {
      badge: 'Zone 3 / 4',
      title: 'Transmissions récentes',
      desc: 'Dernières relèves avec pastilles O (ouverte) et C (clôturée).'
    },
    4: {
      badge: 'Zone 4 / 4',
      title: 'Activités, séances & tâches',
      desc: 'Ateliers, séances et tâches en attente de votre unité.'
    }
  };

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
    return clone.outerHTML;
  });

  /* Restore user-edited slides from localStorage (if any) */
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
        });
      }
    }
  } catch { /* ignore corrupted storage */ }

  const slideCounter = document.getElementById('slide-counter');
  const presCounter = document.getElementById('pres-counter');
  const progressFill = document.getElementById('progress-fill');
  const progressTrack = document.getElementById('progress-track');
  const topbarNoteDot = document.getElementById('topbar-note-dot');
  const dockNoteDot = document.getElementById('dock-note-dot');
  const notesTextarea = document.getElementById('notes-textarea');
  const scriptView = document.getElementById('script-view');
  const saveStatus = document.getElementById('save-status');
  const notesCountLabel = document.getElementById('notes-count-label');
  const dock = document.getElementById('presenter-notes-dock');
  const dockToggleLabel = document.getElementById('dock-toggle-label');
  const btnPresent = document.getElementById('btn-present');
  const presentLabel = document.getElementById('present-label');
  const btnTheme = document.getElementById('btn-theme');
  const themeLabel = document.getElementById('theme-label');
  const btnEditMode = document.getElementById('btn-edit-mode');
  const editSaveStatus = document.getElementById('edit-save-status');
  const toastEl = document.getElementById('toast');

  let current = 0;
  let isEditMode = false;
  let lastEditableTarget = null;
  let notes = loadJSON(STORAGE_NOTES, {});
  let checks = loadJSON(STORAGE_CHECKS, {});
  let saveTimer = null;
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

  /* Navigation */
  function goToSlide(index, fromSync = false) {
    const list = getSlides();
    if (!list.length) return;
    const next = Math.max(0, Math.min(list.length - 1, index));
    if (next === current && list[current] && list[current].classList.contains('is-active')) {
      updateMetaAndDock();
      return;
    }
    current = next;
    list.forEach((s, i) => {
      s.classList.toggle('is-active', i === current);
      s.classList.toggle('is-prev', i < current);
    });
    if (list[current]) list[current].scrollTop = 0;
    updateMetaAndDock();
    if (!fromSync) syncPresenterWin();
  }

  function updateMetaAndDock() {
    const list = getSlides();
    const total = list.length;
    if (current >= total) current = Math.max(0, total - 1);
    const activeSlide = list[current];
    const label = `${current + 1} / ${total}`;
    slideCounter.textContent = label;
    presCounter.textContent = label;
    progressFill.style.width = `${total ? ((current + 1) / total) * 100 : 0}%`;

    const slideNote = (notes[current] || '').trim();
    notesTextarea.value = notes[current] || '';
    const hasNote = slideNote.length > 0;
    topbarNoteDot.classList.toggle('active', hasNote);
    dockNoteDot.classList.toggle('active', hasNote);

    const totalNotes = Object.values(notes).filter((v) => String(v || '').trim().length > 0).length;
    notesCountLabel.textContent = `${totalNotes} note${totalNotes > 1 ? 's' : ''}`;

    const origIdx = activeSlide && activeSlide.dataset.origIndex !== undefined ? Number(activeSlide.dataset.origIndex) : -1;
    const lines = (origIdx >= 0 && SLIDE_SCRIPTS[origIdx])
      ? SLIDE_SCRIPTS[origIdx]
      : ['Slide personnalisée ajoutée dans le mode édition. Utilisez l’onglet « Mes commentaires » pour vos notes.'];
    scriptView.innerHTML = lines.map((p) => `<p>${p}</p>`).join('');

    const btnPrev = document.getElementById('btn-prev');
    const btnNext = document.getElementById('btn-next');
    const presPrev = document.getElementById('pres-prev');
    const presNext = document.getElementById('pres-next');
    if (btnPrev) btnPrev.disabled = current === 0;
    if (btnNext) btnNext.disabled = current >= total - 1;
    if (presPrev) presPrev.disabled = current === 0;
    if (presNext) presNext.disabled = current >= total - 1;

    const btnDelSlide = document.getElementById('ed-del-slide');
    if (btnDelSlide) btnDelSlide.disabled = total <= 1;
    const btnResetSlide = document.getElementById('ed-reset-slide');
    if (btnResetSlide) btnResetSlide.disabled = !(origIdx >= 0 && ORIGINAL_SLIDES_HTML[origIdx]);

    renderOverviewHighlight();
  }

  /* Touch swipe navigation on slide stage */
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
        if (dx < 0) goToSlide(current + 1);
        else goToSlide(current - 1);
      }
    }, { passive: true });
  })();

  document.getElementById('btn-prev').addEventListener('click', () => goToSlide(current - 1));
  document.getElementById('btn-next').addEventListener('click', () => goToSlide(current + 1));
  document.getElementById('pres-prev').addEventListener('click', () => goToSlide(current - 1));
  document.getElementById('pres-next').addEventListener('click', () => goToSlide(current + 1));

  progressTrack.addEventListener('click', (e) => {
    const r = progressTrack.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    goToSlide(Math.round(ratio * Math.max(0, getSlides().length - 1)));
  });

  /* Private Comments Dock */
  function updateBadgesOnly() {
    const hasNote = Boolean((notes[current] || '').trim());
    topbarNoteDot.classList.toggle('active', hasNote);
    dockNoteDot.classList.toggle('active', hasNote);
    const totalNotes = Object.values(notes).filter((v) => String(v || '').trim().length > 0).length;
    notesCountLabel.textContent = `${totalNotes} note${totalNotes > 1 ? 's' : ''}`;
  }

  notesTextarea.addEventListener('input', () => {
    const val = notesTextarea.value;
    if (val.trim().length > 0) notes[current] = val;
    else delete notes[current];
    saveStatus.textContent = 'Sauvegarde…';
    saveStatus.classList.add('is-visible');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveJSON(STORAGE_NOTES, notes);
      saveStatus.textContent = 'Sauvegardé';
      updateBadgesOnly();
      syncPresenterWin();
      setTimeout(() => saveStatus.classList.remove('is-visible'), 1200);
    }, 220);
  });

  document.querySelectorAll('[data-docktab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.docktab;
      document.querySelectorAll('[data-docktab]').forEach((t) => t.classList.toggle('is-active', t === tab));
      document.getElementById('pane-notes').classList.toggle('is-active', target === 'notes');
      document.getElementById('pane-script').classList.toggle('is-active', target === 'script');
      if (dock.classList.contains('is-collapsed')) {
        dock.classList.remove('is-collapsed');
        dockToggleLabel.textContent = 'Réduire';
      }
    });
  });

  function applyDockCollapsed(collapsed) {
    dock.classList.toggle('is-collapsed', collapsed);
    dockToggleLabel.textContent = collapsed ? 'Ouvrir' : 'Réduire';
    saveJSON(STORAGE_DOCK, Boolean(collapsed));
  }
  function toggleDock() {
    applyDockCollapsed(!dock.classList.contains('is-collapsed'));
  }
  applyDockCollapsed(loadJSON(STORAGE_DOCK, false));
  document.getElementById('btn-toggle-dock').addEventListener('click', toggleDock);

  document.getElementById('btn-clear-note').addEventListener('click', () => {
    if (!notes[current]) return;
    delete notes[current];
    saveJSON(STORAGE_NOTES, notes);
    notesTextarea.value = '';
    updateBadgesOnly();
    syncPresenterWin();
    showToast('Commentaire de cette slide effacé.');
  });

  document.getElementById('btn-export-notes').addEventListener('click', () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      presentation: 'Formation NetVie — MAS Paul de Magallon',
      notes
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `commentaires-formation-netvie-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    showToast('Commentaires exportés en JSON.');
  });

  const importInput = document.getElementById('import-notes-file');
  document.getElementById('btn-import-notes').addEventListener('click', () => importInput.click());
  importInput.addEventListener('change', () => {
    const file = importInput.files && importInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const incoming = parsed && typeof parsed.notes === 'object' ? parsed.notes : parsed;
        if (!incoming || typeof incoming !== 'object') throw new Error('Invalid');
        notes = { ...notes, ...incoming };
        saveJSON(STORAGE_NOTES, notes);
        updateMetaAndDock();
        syncPresenterWin();
        showToast('Commentaires importés.');
      } catch {
        showToast('Fichier JSON invalide.');
      }
      importInput.value = '';
    };
    reader.readAsText(file, 'utf-8');
  });

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_NOTES) {
      notes = loadJSON(STORAGE_NOTES, {});
      if (document.activeElement !== notesTextarea) notesTextarea.value = notes[current] || '';
      updateBadgesOnly();
    }
  });

  /* Presentation Mode & Auto-hiding Chrome */
  function setPresentationMode(active) {
    if (active && isEditMode) setEditMode(false);
    document.body.classList.toggle('presentation-mode', active);
    presentLabel.textContent = active ? 'Formateur' : 'Présenter';
    if (active) {
      notesTextarea.blur();
      resetChromeIdle();
    } else {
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

  /* Dual-Screen Presenter Console */
  function openPresenterWindow() {
    if (presenterWin && !presenterWin.closed) {
      presenterWin.focus();
      syncPresenterWin();
      return;
    }
    presenterWin = window.open('', 'NetViePresenterView', 'width=1160,height=780');
    if (!presenterWin) {
      showToast('Autorisez les pop-ups pour ouvrir la console formateur.');
      return;
    }
    const slidesMeta = getSlides().map((s, i) => ({
      index: i,
      title: s.dataset.title || `Slide ${i + 1}`,
      module: s.dataset.module || '',
      duration: s.dataset.duration || ''
    }));
    const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<title>Console Formateur — Formation NetVie (Privé)</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;font-family:'Plus Jakarta Sans','Segoe UI',sans-serif;background:radial-gradient(circle at 10% 10%,#2b1046,#0d0716 55%,#081922);color:#f8f5fc;min-height:100vh;height:100vh;display:flex;flex-direction:column;overflow:hidden}
  header{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px 12px;padding:10px 16px;background:rgba(255,255,255,.07);border-bottom:1px solid rgba(255,255,255,.18);backdrop-filter:blur(22px)}
  .badge{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:11.5px;font-weight:700;background:rgba(245,158,11,.18);border:1px solid rgba(251,191,36,.42);color:#fde68a}
  .btn{border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.10);color:#fff;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap}
  .btn:hover{background:rgba(255,255,255,.18)}
  .btn-p{background:linear-gradient(135deg,#a824b8,#d946ef);border-color:rgba(245,208,254,.5)}
  .timer{font-size:18px;font-weight:800;font-variant-numeric:tabular-nums;color:#5eead4;white-space:nowrap}
  main{flex:1;min-height:0;display:grid;grid-template-columns:1.1fr .9fr;gap:14px;padding:14px 16px;overflow-y:auto}
  .card{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.18);border-radius:18px;padding:14px 16px;display:flex;flex-direction:column;min-height:0;backdrop-filter:blur(20px)}
  h2{margin:0 0 6px;font-size:18px;letter-spacing:-.02em}
  h3{margin:0 0 8px;font-size:13px;color:#f0abfc;text-transform:uppercase;letter-spacing:.04em}
  .script{flex:1;overflow-y:auto;font-size:14px;line-height:1.58;color:rgba(236,229,248,.9)}
  .script p{margin:0 0 9px}
  .script .script-action{color:#7dd3fc;font-style:italic;font-weight:600}
  textarea{flex:1;min-height:140px;width:100%;resize:none;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(0,0,0,.35);color:#fff;padding:12px;font-size:14px;line-height:1.52;outline:none}
  textarea:focus{border-color:#e879f9}
  .next-box{margin-top:10px;padding:10px 12px;border-radius:12px;background:rgba(20,184,166,.12);border:1px solid rgba(45,212,191,.35);font-size:12.5px}
  @media(max-width:820px){body{height:auto;overflow-y:auto}main{grid-template-columns:1fr;overflow:visible}.script{max-height:42vh}}
</style>
</head>
<body>
  <header>
    <div style="display:flex;align-items:center;gap:10px">
      <strong style="font-size:14px">Console Formateur NetVie</strong>
      <span class="badge">Privé • 2e écran</span>
      <span id="pv-mod" style="font-size:12px;color:rgba(255,255,255,.7)"></span>
    </div>
    <div style="display:flex;align-items:center;gap:8px">
      <span class="timer" id="pv-timer">00:00 / 2:00:00</span>
      <button class="btn" id="t-toggle">Démarrer</button>
      <button class="btn" id="t-reset">Reset</button>
    </div>
    <div style="display:flex;align-items:center;gap:6px">
      <button class="btn" id="pv-prev">← Préc.</button>
      <span id="pv-count" style="font-size:13px;font-weight:700;padding:0 6px;font-variant-numeric:tabular-nums">1 / 16</span>
      <button class="btn btn-p" id="pv-next">Suiv. →</button>
    </div>
  </header>
  <main>
    <div class="card">
      <h3 id="pv-kicker">Slide active</h3>
      <h2 id="pv-title">—</h2>
      <div class="script" id="pv-script"></div>
      <div class="next-box" id="pv-next-preview"></div>
    </div>
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <h3 style="margin:0">Mes commentaires personnels (synchro temps réel)</h3>
        <span id="pv-saved" style="font-size:11.5px;color:#6ee7b7"></span>
      </div>
      <textarea id="pv-note" placeholder="Vos notes privées pour cette slide..."></textarea>
    </div>
  </main>
  <script>
    const META = ${JSON.stringify(slidesMeta)};
    const SCRIPTS = ${JSON.stringify(SLIDE_SCRIPTS)};
    let idx = ${current}, sec = 0, running = false, iv = null;
    const fmt = (s) => { const h=Math.floor(s/3600), m=Math.floor((s%3600)/60), ss=s%60, p=n=>String(n).padStart(2,'0'); return (h>0?h+':':'')+p(m)+':'+p(ss); };
    const renderTimer = () => { document.getElementById('pv-timer').textContent = fmt(sec) + ' / 2:00:00'; };
    document.getElementById('t-toggle').onclick = () => { running=!running; document.getElementById('t-toggle').textContent=running?'Pause':'Reprendre'; if(running) iv=setInterval(()=>{sec++;renderTimer();},1000); else clearInterval(iv); };
    document.getElementById('t-reset').onclick = () => { running=false; clearInterval(iv); sec=0; document.getElementById('t-toggle').textContent='Démarrer'; renderTimer(); };
    function applyState(state) {
      idx = state.current; const m = META[idx] || {};
      document.getElementById('pv-count').textContent = (idx+1)+' / '+META.length;
      document.getElementById('pv-mod').textContent = m.module || '';
      document.getElementById('pv-kicker').textContent = 'Slide '+(idx+1)+(m.duration?' • '+m.duration:'');
      document.getElementById('pv-title').textContent = m.title || '';
      document.getElementById('pv-script').innerHTML = (SCRIPTS[idx]||[]).map(p=>'<p>'+p+'</p>').join('');
      const nxt = META[idx+1];
      document.getElementById('pv-next-preview').innerHTML = nxt ? '<strong>Suivante :</strong> Slide '+(nxt.index+1)+' — '+nxt.title : '<strong>Fin de présentation</strong>';
      const ta = document.getElementById('pv-note');
      if (document.activeElement !== ta || ta.dataset.slide != idx) { ta.value = state.note || ''; ta.dataset.slide = idx; }
    }
    window.addEventListener('message', e => { if (e.data && e.data.type === 'NETVIE_SYNC') applyState(e.data); });
    document.getElementById('pv-prev').onclick = () => window.opener && window.opener.postMessage({type:'NETVIE_GOTO', index: idx-1}, '*');
    document.getElementById('pv-next').onclick = () => window.opener && window.opener.postMessage({type:'NETVIE_GOTO', index: idx+1}, '*');
    let nt = null;
    document.getElementById('pv-note').addEventListener('input', e => {
      document.getElementById('pv-saved').textContent = 'Synchro…';
      clearTimeout(nt);
      nt = setTimeout(() => { window.opener && window.opener.postMessage({type:'NETVIE_NOTE', index: idx, value: e.target.value}, '*'); document.getElementById('pv-saved').textContent = 'Sauvegardé'; }, 150);
    });
    window.addEventListener('keydown', e => { if(e.target.tagName==='TEXTAREA') return; if(e.key==='ArrowRight'||e.key===' '){e.preventDefault();document.getElementById('pv-next').click();} if(e.key==='ArrowLeft'){e.preventDefault();document.getElementById('pv-prev').click();} });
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
    presenterWin.postMessage({ type: 'NETVIE_SYNC', current, note: notes[current] || '' }, '*');
  }
  window.addEventListener('message', (e) => {
    if (!e.data || !e.data.type) return;
    if (e.data.type === 'NETVIE_READY') syncPresenterWin();
    if (e.data.type === 'NETVIE_GOTO') goToSlide(Number(e.data.index));
    if (e.data.type === 'NETVIE_NOTE') {
      const i = Number(e.data.index);
      const val = String(e.data.value || '');
      if (val.trim().length > 0) notes[i] = val;
      else delete notes[i];
      saveJSON(STORAGE_NOTES, notes);
      if (i === current && document.activeElement !== notesTextarea) notesTextarea.value = val;
      updateBadgesOnly();
    }
  });
  document.getElementById('btn-presenter-win').addEventListener('click', openPresenterWindow);

  /* Overview Modal */
  const overviewModal = document.getElementById('overview-modal');
  const overviewGrid = document.getElementById('overview-grid');
  function openOverview() {
    const list = getSlides();
    overviewGrid.innerHTML = list.map((s, i) => {
      const hasNote = Boolean((notes[i] || '').trim());
      return `<button class="overview-tile ${i === current ? 'is-current' : ''}" type="button" data-ov="${i}">
        ${hasNote ? '<span class="overview-note-badge" title="Contient un commentaire privé"></span>' : ''}
        <span class="num">Slide ${i + 1}</span>
        <strong>${s.dataset.title || ''}</strong>
        <span class="mod">${s.dataset.module || ''}</span>
      </button>`;
    }).join('');
    overviewGrid.querySelectorAll('[data-ov]').forEach((b) => {
      b.addEventListener('click', () => { goToSlide(Number(b.dataset.ov)); closeOverview(); });
    });
    const ovTitle = overviewModal.querySelector('.modal-bar strong');
    if (ovTitle) ovTitle.textContent = `Plan de la présentation (${list.length} diapositives)`;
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

  /* QR Modal for Participants (pro.html) */
  const qrModal = document.getElementById('qr-modal');
  function openQrModal() { if (qrModal) qrModal.classList.add('is-open'); }
  function closeQrModal() { if (qrModal) qrModal.classList.remove('is-open'); }
  document.getElementById('btn-qr')?.addEventListener('click', openQrModal);
  document.getElementById('qr-close')?.addEventListener('click', closeQrModal);
  qrModal?.addEventListener('click', (e) => { if (e.target === qrModal) closeQrModal(); });
  document.getElementById('btn-copy-pro-url')?.addEventListener('click', () => {
    const url = document.getElementById('pro-app-url').textContent.trim();
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(() => showToast('Lien participant copié !')).catch(() => fallbackCopy(url));
    else fallbackCopy(url);
  });

  /* Live Podium & Evaluations Modal (Firestore Real-Time) */
  const QUIZ_META = [
    { label: 'Q1 • Session personnelle', ans: 1 },
    { label: 'Q2 • Boîte Filtres', ans: 0 },
    { label: 'Q3 • Rédaction factuelle', ans: 2 },
    { label: 'Q4 • Ciblée DAR & 0 doublon', ans: 1 },
    { label: 'Q5 • Fenêtre 2h / 8h', ans: 1 },
    { label: 'Q6 • Non réalisé motivé', ans: 2 },
    { label: 'Q7 • Seuils d’alerte Relevés', ans: 1 },
    { label: 'Q8 • Ordre DLU urgences', ans: 1 }
  ];
  const podiumModal = document.getElementById('podium-modal');
  let liveScoresData = [];
  let liveEvalsData = [];
  let unsubTrScores = null;
  let unsubTrEvals = null;
  const escHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const fmtElapsed = (ms) => {
    const s = Math.max(0, Math.round((ms || 0) / 1000));
    const m = Math.floor(s / 60), r = s % 60;
    return m ? `${m}m${String(r).padStart(2, '0')}s` : `${r}s`;
  };

  function openPodiumModal() { if (podiumModal) { podiumModal.classList.add('is-open'); renderTrainerPodium(); renderTrainerEvals(); } }
  function closePodiumModal() { if (podiumModal) podiumModal.classList.remove('is-open'); }
  document.getElementById('btn-podium')?.addEventListener('click', openPodiumModal);
  document.getElementById('pod-close')?.addEventListener('click', closePodiumModal);
  document.getElementById('pod-open-qr')?.addEventListener('click', () => { closePodiumModal(); openQrModal(); });
  podiumModal?.addEventListener('click', (e) => { if (e.target === podiumModal) closePodiumModal(); });

  document.querySelectorAll('#pod-tabs .seg-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const t = tab.dataset.podtab;
      document.querySelectorAll('#pod-tabs .seg-tab').forEach((b) => b.classList.toggle('is-active', b === tab));
      document.getElementById('pod-pane-quiz').style.display = t === 'quiz' ? 'block' : 'none';
      document.getElementById('pod-pane-evals').style.display = t === 'evals' ? 'block' : 'none';
    });
  });

  function renderTrainerPodium() {
    const stage = document.getElementById('tr-podium-stage');
    const rankList = document.getElementById('tr-ranking-list');
    const qList = document.getElementById('tr-qstats-list');
    const statsPill = document.getElementById('pod-stats-pill');
    if (!stage) return;

    const done = liveScoresData.filter((r) => r.completed).length;
    statsPill.textContent = `${liveScoresData.length} participant${liveScoresData.length > 1 ? 's' : ''} • ${done} terminé${done > 1 ? 's' : ''}`;

    if (!liveScoresData.length) {
      stage.innerHTML = `<div style="text-align:center;padding:22px;color:var(--text-muted);">
        <div style="font-size:38px;margin-bottom:6px;">🏆</div>
        <strong>En attente des premières réponses…</strong>
        <p style="margin:6px 0 0;font-size:12.5px;">Affichez le <strong>QR code</strong> pour que les professionnels rejoignent le quiz avec leur surnom !</p>
      </div>`;
      rankList.innerHTML = '<div style="font-size:12.5px;color:var(--text-muted);">Aucun participant connecté pour cette session.</div>';
    } else {
      const p1 = liveScoresData[0], p2 = liveScoresData[1], p3 = liveScoresData[2];
      const slot = (p, cls, medal) => p ? `
        <div class="podium-slot">
          <div class="podium-avatar">${escHtml(p.avatar || '🦊')}</div>
          <div class="podium-name">${escHtml(p.nickname || 'Pro')}</div>
          <div class="podium-meta">${escHtml(p.role || 'Pro')}${p.elapsedMs ? ` • ${fmtElapsed(p.elapsedMs)}` : ''}</div>
          <div class="podium-block ${cls}"><span class="podium-rank">${medal}</span><span class="podium-score">${p.score || 0}/${p.totalQuestions || 8}</span></div>
        </div>` : `<div class="podium-slot" style="opacity:0.3;"><div class="podium-avatar">•</div><div class="podium-name">—</div><div class="podium-block ${cls}"><span class="podium-rank">${medal}</span></div></div>`;
      stage.innerHTML = `<div class="podium-grid">${slot(p2,'p2','🥈')}${slot(p1,'p1','🥇')}${slot(p3,'p3','🥉')}</div>`;

      rankList.innerHTML = liveScoresData.map((p, i) => `
        <div class="rank-row">
          <div style="display:flex;align-items:center;gap:9px;min-width:0;">
            <strong style="width:24px;color:var(--text-accent);">#${i + 1}</strong>
            <span style="font-size:19px;">${escHtml(p.avatar || '🦊')}</span>
            <div style="min-width:0;"><strong style="font-size:13px;">${escHtml(p.nickname || 'Pro')}</strong><br><span style="font-size:11px;color:var(--text-muted);">${escHtml(p.role || 'Pro')} • ${p.answeredCount || 0}/8${p.elapsedMs ? ` • ${fmtElapsed(p.elapsedMs)}` : ''}</span></div>
          </div>
          <span class="pill ${i === 0 ? 'amber' : 'accent'}" style="font-size:12.5px;">${p.score || 0}/8</span>
        </div>`).join('');
    }

    qList.innerHTML = QUIZ_META.map((qm, idx) => {
      let total = 0, ok = 0;
      liveScoresData.forEach((p) => {
        const a = p.answers && p.answers[String(idx)];
        if (a !== undefined) { total++; if (Number(a) === qm.ans) ok++; }
      });
      const pct = total ? Math.round((ok / total) * 100) : 0;
      const cls = !total ? '' : pct >= 75 ? 'good' : pct < 50 ? 'warn' : '';
      return `<div class="qbar-row">
        <div class="qbar-head"><span>${qm.label}</span><strong>${total ? `${pct}% (${ok}/${total})` : '—'}</strong></div>
        <div class="qbar-track"><div class="qbar-fill ${cls}" style="width:${pct}%;"></div></div>
      </div>`;
    }).join('');
  }

  function renderTrainerEvals() {
    const sumEl = document.getElementById('tr-evals-summary');
    const listEl = document.getElementById('tr-evals-list');
    const cntEl = document.getElementById('pod-eval-count');
    if (!sumEl) return;
    cntEl.textContent = String(liveEvalsData.length);
    if (!liveEvalsData.length) {
      sumEl.innerHTML = `<div class="glass-card card-pad" style="grid-column:1/-1;text-align:center;color:var(--text-muted);">Aucune évaluation reçue pour cette session.</div>`;
      listEl.innerHTML = '';
      return;
    }
    const avg = (fn) => {
      const vals = liveEvalsData.map(fn).filter((v) => v > 0);
      return vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
    };
    const avgStars = avg((e) => e.stars);
    const helpCount = liveEvalsData.filter((e) => e.accessStatus === 'help').length;
    const crits = [
      ['Clarté', avg((e) => e.clarte)],
      ['Utilité', avg((e) => e.utilite)],
      ['Confiance jour J', avg((e) => e.confiance)],
      ['Rythme (2h)', avg((e) => e.rythme)]
    ];
    sumEl.innerHTML = `
      <div class="glass-card card-pad" style="text-align:center;">
        <div style="font-size:34px;font-weight:800;color:#fbbf24;">★ ${avgStars.toFixed(1)} / 5</div>
        <div style="font-size:12.5px;color:var(--text-secondary);margin:4px 0 8px;">${liveEvalsData.length} évaluation${liveEvalsData.length > 1 ? 's' : ''} reçue${liveEvalsData.length > 1 ? 's' : ''}</div>
        ${helpCount ? `<span class="glass-pill-badge danger">⚠️ ${helpCount} pro(s) ont un souci d’accès SI</span>` : '<span class="glass-pill-badge emerald">✅ Tous les accès signalés sont OK</span>'}
      </div>
      <div class="glass-card card-pad" style="display:flex;flex-direction:column;gap:7px;">
        ${crits.map(([lbl, v]) => `<div class="qbar-row"><div class="qbar-head"><span>${lbl}</span><strong>${v.toFixed(1)} / 5</strong></div><div class="qbar-track"><div class="qbar-fill good" style="width:${(v/5)*100}%;"></div></div></div>`).join('')}
      </div>`;
    listEl.innerHTML = liveEvalsData.map((e) => `
      <div class="rank-row" style="flex-direction:column;align-items:flex-start;gap:4px;">
        <div style="display:flex;justify-content:space-between;width:100%;gap:8px;flex-wrap:wrap;">
          <strong>${escHtml(e.nickname || 'Anonyme')} ${e.role ? `• ${escHtml(e.role)}` : ''} ${e.unit ? `(${escHtml(e.unit)})` : ''}</strong>
          <span>${'★'.repeat(e.stars || 0)}${'☆'.repeat(5 - (e.stars || 0))} • Quiz ${e.quizScore || 0}/8</span>
        </div>
        ${e.liked ? `<div style="font-size:12px;color:var(--emerald-text);">👍 ${escHtml(e.liked)}</div>` : ''}
        ${e.needs ? `<div style="font-size:12px;color:var(--amber-text);">❓ ${escHtml(e.needs)}</div>` : ''}
      </div>`).join('');
  }

  document.getElementById('pod-new-session')?.addEventListener('click', async () => {
    if (!window.NetVieLive || window.NetVieLive.status !== 'online') {
      showToast('Non connecté à Firestore.');
      return;
    }
    if (!confirm('Démarrer une nouvelle session vierge ? Le podium actuel sera archivé sous l’ancien code session.')) return;
    await window.NetVieLive.startNewSession('Rappel NetVie MAS');
    showToast('Nouvelle session en direct démarrée !');
  });

  document.getElementById('pod-export-csv')?.addEventListener('click', () => {
    const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = liveScoresData.map((p, i) => [i + 1, p.nickname, p.role, p.score, p.totalQuestions || 8, p.answeredCount || 0, Math.round((p.elapsedMs || 0) / 1000)].map(csvCell).join(';'));
    const csv = '\uFEFF' + [['Rang','Surnom','Métier','Score','Total','Répondu','Temps (s)'].map(csvCell).join(';'), ...rows].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `podium-netvie-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    showToast('Podium exporté en CSV.');
  });

  function wireTrainerLive() {
    if (!window.NetVieLive) return;
    const pill = document.getElementById('pod-live-pill');
    const lbl = document.getElementById('pod-session-label');
    window.NetVieLive.onStatus((st) => {
      if (!pill) return;
      if (st === 'online') { pill.textContent = '● En direct'; pill.className = 'glass-pill-badge emerald'; }
      else { pill.textContent = '● Local'; pill.className = 'glass-pill-badge amber'; }
    });
    window.NetVieLive.onSession(({ sessionCode }) => {
      if (lbl) lbl.textContent = `Session : ${sessionCode}`;
      if (unsubTrScores) unsubTrScores();
      if (unsubTrEvals) unsubTrEvals();
      unsubTrScores = window.NetVieLive.subscribeScores(sessionCode, (rows) => { liveScoresData = rows; renderTrainerPodium(); });
      unsubTrEvals = window.NetVieLive.subscribeEvaluations(sessionCode, (rows) => { liveEvalsData = rows; renderTrainerEvals(); });
    });
  }
  if (window.NetVieLive) wireTrainerLive();
  window.addEventListener('netvie-live-ready', wireTrainerLive, { once: true });

  /* Keyboard Shortcuts */
  document.addEventListener('keydown', (e) => {
    const tag = e.target.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT' || e.target.isContentEditable) {
      if (e.key === 'Escape') e.target.blur();
      return;
    }
    if (e.key === 'Escape') {
      if (podiumModal?.classList.contains('is-open')) return closePodiumModal();
      if (qrModal?.classList.contains('is-open')) return closeQrModal();
      if (overviewModal.classList.contains('is-open')) return closeOverview();
      if (isEditMode) return setEditMode(false);
      if (document.body.classList.contains('presentation-mode')) setPresentationMode(false);
      return;
    }
    if (overviewModal.classList.contains('is-open') || qrModal?.classList.contains('is-open') || podiumModal?.classList.contains('is-open')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); goToSlide(current + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); goToSlide(current - 1); }
    else if (e.key === 'Home') { e.preventDefault(); goToSlide(0); }
    else if (e.key === 'End') { e.preventDefault(); goToSlide(Math.max(0, getSlides().length - 1)); }
    else if (e.key.toLowerCase() === 'p') { e.preventDefault(); setPresentationMode(!document.body.classList.contains('presentation-mode')); }
    else if (e.key.toLowerCase() === 'e') { if (!document.body.classList.contains('presentation-mode')) { e.preventDefault(); setEditMode(!isEditMode); } }
    else if (e.key.toLowerCase() === 'f') { e.preventDefault(); toggleFullscreen(); }
    else if (e.key.toLowerCase() === 'n') { if (!document.body.classList.contains('presentation-mode')) toggleDock(); }
    else if (e.key.toLowerCase() === 'o' || e.key.toLowerCase() === 'g') { openOverview(); }
  });

  function fallbackCopy(text) {
    const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); showToast('URL copiée !');
  }

  /* Slide 5 — Schematic Wireframe Hotspots helper */
  function selectHotspot(pinId) {
    const info = HOTSPOTS[pinId];
    if (!info) return;
    viewport.querySelectorAll('[data-pin]').forEach((el) => el.classList.toggle('is-active', el.dataset.pin === String(pinId)));
    const badgeEl = document.getElementById('hs-detail-badge');
    const titleEl = document.getElementById('hs-detail-title');
    const descEl = document.getElementById('hs-detail-desc');
    if (badgeEl) badgeEl.textContent = info.badge;
    if (titleEl) titleEl.textContent = info.title;
    if (descEl) descEl.textContent = info.desc;
  }

  /* Slide 10 — Interactive -2h / +8h Timeline Simulator helper */
  function updateTimelineSim() {
    const slider = document.getElementById('timeline-slider');
    const simTimePill = document.getElementById('sim-time-pill');
    const simStatusPill = document.getElementById('sim-status-pill');
    if (!slider || !simTimePill || !simStatusPill) return;
    const offset = parseFloat(slider.value);
    const totalMin = Math.round((9 + offset) * 60);
    const hh = String(Math.floor(totalMin / 60)).padStart(2, '0');
    const mm = String(totalMin % 60).padStart(2, '0');
    simTimePill.textContent = `Heure actuelle : ${hh}h${mm} (H${offset >= 0 ? '+' : ''}${offset}h)`;
    simStatusPill.className = 'glass-pill-badge';
    if (offset < -2) simStatusPill.textContent = '🔒 Trop tôt — hors fenêtre (ouvre à 07h00)';
    else if (offset <= 8) { simStatusPill.classList.add('emerald'); simStatusPill.textContent = '✅ Fenêtre de signature ouverte (07h00 – 17h00)'; }
    else { simStatusPill.classList.add('danger'); simStatusPill.textContent = '⚠️ Délai dépassé : en retard / non validable normalement'; }
  }

  /* Slide 16 — Checklist + Progress Ring helper */
  const CIRC = 2 * Math.PI * 50;
  function renderChecklist() {
    const ringEl = document.getElementById('checklist-ring');
    const checkCountEl = document.getElementById('checklist-count');
    const checkMsgEl = document.getElementById('checklist-msg');
    const items = viewport.querySelectorAll('#final-checklist .check-item');
    if (!items.length || !ringEl || !checkCountEl || !checkMsgEl) return;
    let done = 0;
    items.forEach((btn) => {
      const id = btn.dataset.check;
      const isChecked = Boolean(checks[id]);
      btn.classList.toggle('is-checked', isChecked);
      const box = btn.querySelector('.check-box');
      if (box) {
        box.innerHTML = isChecked
          ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" width="14" height="14"><polyline points="20 6 9 17 4 12"/></svg>'
          : '';
      }
      if (isChecked) done++;
    });
    const total = items.length;
    checkCountEl.textContent = `${done}/${total}`;
    ringEl.style.strokeDashoffset = String(CIRC * (1 - done / total));
    checkMsgEl.textContent = done === total
      ? 'Équipe prête pour la bascule définitive sur NetVie !'
      : 'Check final des accès & favoris en cours avec l’alternant.';
  }

  /* ==========================================================================
     Unified Event Delegation inside #slides-viewport
     (Supports dynamic slides, reset, and Edit Mode click guard)
     ========================================================================== */
  viewport.addEventListener('click', (e) => {
    const delBtn = e.target.closest('.custom-del-btn');
    if (delBtn) {
      e.preventDefault();
      e.stopPropagation();
      const victim = delBtn.closest('.is-custom-bullet, .is-custom-card');
      if (victim) {
        victim.remove();
        saveSlidesEdits();
      }
      return;
    }

    /* Segmented tabs work even in Edit Mode so hidden panels (DAR, Mouvements) stay editable */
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

    const darTab = e.target.closest('#dar-toggle-tabs .seg-tab');
    if (darTab) {
      const mode = darTab.dataset.dar;
      viewport.querySelectorAll('#dar-toggle-tabs .seg-tab').forEach((t) => t.classList.toggle('is-active', t === darTab));
      const viewNarr = document.getElementById('dar-view-narrative');
      const viewCib = document.getElementById('dar-view-ciblee');
      if (viewNarr) viewNarr.style.display = mode === 'narrative' ? 'grid' : 'none';
      if (viewCib) viewCib.style.display = mode === 'ciblee' ? 'grid' : 'none';
      return;
    }

    const s13Tab = e.target.closest('#s13-role-tabs .seg-tab');
    if (s13Tab) {
      const m = s13Tab.dataset.s13;
      viewport.querySelectorAll('#s13-role-tabs .seg-tab').forEach((t) => t.classList.toggle('is-active', t === s13Tab));
      const s13Educ = document.getElementById('s13-panel-educ');
      const s13Mouv = document.getElementById('s13-panel-mouv');
      if (s13Educ) s13Educ.style.display = m === 'educ' ? 'grid' : 'none';
      if (s13Mouv) s13Mouv.style.display = m === 'mouv' ? 'grid' : 'none';
      return;
    }

    /* Guard interactive buttons while editing so users can click text to edit without navigating */
    if (isEditMode) {
      if (e.target.closest('a, [data-goto], [data-pin], #final-checklist .check-item, #unit-filter-pills .unit-chip, #btn-copy-url, #btn-reveal-good, #btn-qr-cover, #btn-qr-slide16, #btn-podium-slide16')) {
        if (e.target.closest('a')) e.preventDefault();
        return;
      }
      return;
    }

    if (e.target.closest('#btn-qr-cover, #btn-qr-slide16')) { openQrModal(); return; }
    if (e.target.closest('#btn-podium-slide16')) { openPodiumModal(); return; }

    const copyBtn = e.target.closest('#btn-copy-url');
    if (copyBtn) {
      const urlEl = document.getElementById('netvie-url');
      const url = urlEl ? urlEl.textContent.trim() : '';
      if (url) {
        if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(() => showToast('URL copiée !')).catch(() => fallbackCopy(url));
        else fallbackCopy(url);
      }
      return;
    }

    const revealBtn = e.target.closest('#btn-reveal-good');
    if (revealBtn) {
      const goodBox = document.getElementById('good-example-box');
      if (goodBox) goodBox.classList.toggle('is-hidden-state');
      return;
    }

    const pinEl = e.target.closest('[data-pin]');
    if (pinEl) { selectHotspot(pinEl.dataset.pin); return; }

    const unitChip = e.target.closest('#unit-filter-pills .unit-chip');
    if (unitChip) {
      const unit = unitChip.dataset.unit;
      viewport.querySelectorAll('#unit-filter-pills .unit-chip').forEach((c) => c.classList.toggle('is-active', c === unitChip));
      const badge = document.getElementById('active-unit-badge');
      if (badge) badge.textContent = `Filtre actif : ${unit}`;
      const r = document.getElementById('fp-residents');
      const t = document.getElementById('fp-trans');
      const a = document.getElementById('fp-alerts');
      const g = document.getElementById('fp-agenda');
      if (r) r.innerHTML = `Présents, absents, hospitalisés (<strong>${unit}</strong>).`;
      if (t) t.innerHTML = `Par unité <strong>${unit}</strong>, métier ou non lues.`;
      if (a) a.innerHTML = `Tâches & retards du secteur <strong>${unit}</strong>.`;
      if (g) g.innerHTML = `RDV, séances & activités (<strong>${unit}</strong>).`;
      return;
    }

    const checkBtn = e.target.closest('#final-checklist .check-item');
    if (checkBtn) {
      const id = checkBtn.dataset.check;
      checks[id] = !checks[id];
      saveJSON(STORAGE_CHECKS, checks);
      renderChecklist();
      return;
    }

    const gotoBtn = e.target.closest('[data-goto]');
    if (gotoBtn) { goToSlide(Number(gotoBtn.dataset.goto)); return; }
  });

  viewport.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'timeline-slider') {
      updateTimelineSim();
      return;
    }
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
    '.roadmap-item strong', '.roadmap-top span',
    '.v-step strong', '.v-step span',
    '.dar-card > strong', '.dar-card > span',
    '.narrative-ex-card strong', '.narrative-ex-card span',
    '.filter-preview-card > strong', '.filter-preview-card > span',
    '.compare-quote', '.compare-box > strong',
    '.field-memo strong', '.field-memo span',
    '.step-row strong', '.step-row div > span',
    '.check-item span.txt',
    '.hotspot-list-btn strong',
    '.unit-chip.alt'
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
    if (editSaveStatus) {
      editSaveStatus.textContent = ok ? 'Sauvegardé ✓' : 'Erreur stockage';
    }
  }

  function scheduleSlidesSave() {
    if (editSaveStatus) editSaveStatus.textContent = 'Sauvegarde…';
    clearTimeout(slidesSaveTimer);
    slidesSaveTimer = setTimeout(saveSlidesEdits, 300);
  }

  function setEditMode(active) {
    if (active && document.body.classList.contains('presentation-mode')) {
      setPresentationMode(false);
    }
    isEditMode = Boolean(active);
    document.body.classList.toggle('edit-mode', isEditMode);
    if (btnEditMode) btnEditMode.classList.toggle('is-active', isEditMode);
    applyEditableAttributes(isEditMode);
    if (isEditMode) {
      if (editSaveStatus) editSaveStatus.textContent = 'Prêt';
      updateMetaAndDock();
    } else {
      lastEditableTarget = null;
      if (document.activeElement && document.activeElement.isContentEditable) {
        document.activeElement.blur();
      }
      saveSlidesEdits();
    }
  }

  btnEditMode?.addEventListener('click', () => setEditMode(!isEditMode));
  document.getElementById('ed-done')?.addEventListener('click', () => setEditMode(false));

  /* Keep text selection when clicking Bold / Italic */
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
    let list = lastEditableTarget?.closest?.('.clean-list');
    if (!list || !activeSlide.contains(list)) list = activeSlide.querySelector('.clean-list');
    if (!list) {
      const body = activeSlide.querySelector('.slide-body');
      if (!body) { showToast('Impossible d’ajouter une puce sur cette slide.'); return; }
      const card = document.createElement('div');
      card.className = 'glass-card card-pad is-custom-card';
      card.innerHTML = `<button class="custom-del-btn" type="button" title="Supprimer cette carte">×</button>
        <h3 class="card-title">Points clés</h3>
        <ul class="clean-list"></ul>`;
      body.appendChild(card);
      list = card.querySelector('.clean-list');
    }
    const li = document.createElement('li');
    li.className = 'is-custom-bullet';
    li.innerHTML = `<span class="dot"></span><span>Nouveau point à compléter</span><button class="custom-del-btn" type="button" title="Supprimer cette puce">×</button>`;
    list.appendChild(li);
    applyEditableAttributes(true);
    const span = li.querySelector('span:not(.dot)');
    span?.focus();
    saveSlidesEdits();
    showToast('Puce ajoutée.');
  });

  document.getElementById('ed-add-card')?.addEventListener('click', () => {
    const activeSlide = getSlides()[current];
    if (!activeSlide) return;
    const container = activeSlide.querySelector('.slide-body') || activeSlide;
    const card = document.createElement('div');
    card.className = 'glass-card card-pad is-custom-card';
    card.style.flexShrink = '0';
    card.innerHTML = `<button class="custom-del-btn" type="button" title="Supprimer cette carte">×</button>
      <h3 class="card-title">Nouvelle carte</h3>
      <p class="card-text">Cliquez ici pour modifier le texte.</p>`;
    container.appendChild(card);
    applyEditableAttributes(true);
    card.querySelector('.card-title')?.focus();
    saveSlidesEdits();
    showToast('Carte ajoutée.');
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
        <div class="glass-card card-pad is-custom-card" style="flex-shrink:0;">
          <button class="custom-del-btn" type="button" title="Supprimer cette carte">×</button>
          <h3 class="card-title">Points essentiels</h3>
          <ul class="clean-list">
            <li class="is-custom-bullet"><span class="dot"></span><span>Premier point clé</span><button class="custom-del-btn" type="button" title="Supprimer cette puce">×</button></li>
            <li class="is-custom-bullet"><span class="dot"></span><span>Deuxième point clé</span><button class="custom-del-btn" type="button" title="Supprimer cette puce">×</button></li>
          </ul>
        </div>
      </div>`;
    if (activeSlide && activeSlide.nextSibling) viewport.insertBefore(newSlide, activeSlide.nextSibling);
    else viewport.appendChild(newSlide);
    goToSlide(current + 1);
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
    const nextIdx = Math.max(0, current - 1);
    current = nextIdx;
    getSlides().forEach((s, i) => {
      s.classList.toggle('is-active', i === current);
      s.classList.toggle('is-prev', i < current);
    });
    updateMetaAndDock();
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
    updateTimelineSim();
    renderChecklist();
    updateMetaAndDock();
    saveSlidesEdits();
    showToast('Slide restaurée.');
  });

  document.getElementById('ed-reset-all')?.addEventListener('click', () => {
    if (!confirm('Réinitialiser TOUTES les slides à leur version d’origine ? Vos modifications HTML enregistrées localement seront effacées.')) return;
    try { localStorage.removeItem(STORAGE_SLIDES); } catch { /* ignore */ }
    viewport.innerHTML = ORIGINAL_SLIDES_HTML.join('\n');
    current = 0;
    getSlides().forEach((s, i) => {
      s.classList.toggle('is-active', i === 0);
      s.classList.remove('is-prev');
    });
    if (isEditMode) applyEditableAttributes(true);
    updateTimelineSim();
    renderChecklist();
    updateMetaAndDock();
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
    docClone.querySelectorAll('[contenteditable]').forEach((el) => {
      el.removeAttribute('contenteditable');
      el.removeAttribute('spellcheck');
    });
    docClone.querySelectorAll('.modal-backdrop.is-open').forEach((m) => m.classList.remove('is-open'));
    const editBtn = docClone.querySelector('#btn-edit-mode');
    if (editBtn) editBtn.classList.remove('is-active');
    const ovGrid = docClone.querySelector('#overview-grid');
    if (ovGrid) ovGrid.innerHTML = '';
    const scView = docClone.querySelector('#script-view');
    if (scView) scView.innerHTML = '';
    const nTa = docClone.querySelector('#notes-textarea');
    if (nTa) nTa.textContent = '';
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

  updateTimelineSim();
  renderChecklist();
  updateMetaAndDock();
})();
