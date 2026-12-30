/* ==========================================================================
   Formation NetVie — Espace Participant (Mobile & PC)
   Sans connexion • Suivi allégé • Quiz 8 scénarios • Évaluation fin de session
   ========================================================================== */
(() => {
  'use strict';

  const STORAGE_KEY = 'netvie_pro_state_v1';
  const STORAGE_THEME = 'netvie_formation_theme_v1';

  const DEFAULT_STATE = {
    clientId: '',
    sessionCode: '',
    nickname: '',
    avatar: '🦊',
    role: '',
    name: '',
    quizStartedAt: null,
    activeTab: 'guide',
    activeModule: 0,
    doneModules: {},
    checks: { session: false, fav: false, filter: false, power: false },
    quizAnswers: {},
    eval: {
      stars: 0,
      criteria: { clarte: 0, utilite: 0, confiance: 0, rythme: 0 },
      access: '',
      unit: '',
      liked: '',
      needs: '',
      submitted: false,
      submittedAt: null
    }
  };

  function makeClientId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID().replace(/-/g, '').slice(0, 20);
    return `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone ? structuredClone(DEFAULT_STATE) : JSON.parse(JSON.stringify(DEFAULT_STATE));
      const p = JSON.parse(raw);
      return {
        ...DEFAULT_STATE,
        ...p,
        doneModules: { ...(p.doneModules || {}) },
        checks: { ...DEFAULT_STATE.checks, ...(p.checks || {}) },
        quizAnswers: { ...(p.quizAnswers || {}) },
        eval: {
          ...DEFAULT_STATE.eval,
          ...(p.eval || {}),
          criteria: { ...DEFAULT_STATE.eval.criteria, ...((p.eval && p.eval.criteria) || {}) }
        }
      };
    } catch {
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }
  let state = loadState();
  if (!state.clientId) { state.clientId = makeClientId(); saveState(); }
  let liveScores = [];
  let pendingNewSession = '';
  let liveUnsubScores = null;
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const fmtElapsed = (ms) => {
    const s = Math.max(0, Math.round((ms || 0) / 1000));
    const m = Math.floor(s / 60), r = s % 60;
    return m ? `${m}m${String(r).padStart(2, '0')}s` : `${r}s`;
  };

  /* ======================================================================
     8 Concrete MAS Quiz Scenarios (synced between Guide flash cards & Quiz tab)
     ====================================================================== */
  const QUIZ = [
    {
      id: 0,
      module: 'Accès & Session',
      q: 'En arrivant sur un poste, la session NetVie d’un collègue est encore ouverte. Que faites-vous ?',
      opts: [
        'Je valide mes actes dessus pour gagner du temps',
        'Je clique sur le bouton Éteindre (⏻) et j’ouvre ma propre session',
        'Je laisse la session ouverte et j’écris mon prénom dans la note'
      ],
      ans: 1,
      exp: 'Chaque validation et signature est nominative et horodatée : on ne travaille JAMAIS sur la session d’un collègue.'
    },
    {
      id: 1,
      module: 'Boîte Filtres',
      q: 'Un résident ou des tâches semblent avoir « disparu » du tableau de bord. Quel est le 1er réflexe ?',
      opts: [
        'Vérifier quel filtre d’unité / secteur est activé en haut de l’écran',
        'Recréer immédiatement un nouveau dossier résident',
        'Redémarrer l’ordinateur'
      ],
      ans: 0,
      exp: 'Un mauvais filtre coché masque simplement les résidents ou tâches d’une autre unité (M1A–M3B / UNITE 1–4).'
    },
    {
      id: 2,
      module: 'Transmissions',
      q: 'Quelle transmission est factuelle, objective et professionnelle ?',
      opts: [
        '« M. X a été pénible et n’a rien voulu faire ce matin. »',
        '« M. X n’aime pas les soins, il était de mauvaise humeur. »',
        '« M. X a refusé la toilette à 8h30 et s’est agité verbalement. Temps calme proposé ; apaisé à 9h15, toilette réalisée. »'
      ],
      ans: 2,
      exp: 'On écrit uniquement ce qu’on observe, entend ou mesure, sans jugement ni interprétation.'
    },
    {
      id: 3,
      module: 'Ciblée DAR & Doublon',
      q: 'Une cible « État cutané » est déjà ouverte (badge vert O) pour une rougeur. Comment noter l’évolution ?',
      opts: [
        'Je recrée une nouvelle cible identique pour que tout le monde la voie',
        'J’ajoute un suivi dans la cible existante (« Compléter la transmission »)',
        'J’attends la clôture pour tout écrire en une fois'
      ],
      ans: 1,
      exp: 'Règle zéro doublon : on complète toujours une cible ouverte (O) pour conserver une chronologie lisible.'
    },
    {
      id: 4,
      module: 'Plan de soin (2h / 8h)',
      q: 'Un soin est prévu à 09h00. Quelle est la fenêtre normale pour le signer dans NetVie ?',
      opts: [
        'De 08h30 à 12h00',
        'De 07h00 à 17h00 (2h avant à 8h après)',
        'Jusqu’au lendemain soir'
      ],
      ans: 1,
      exp: 'La fenêtre critique est de 2 heures avant à 8 heures après l’horaire prévu. Passé 17h00, le soin passe en retard.'
    },
    {
      id: 5,
      module: 'Non réalisé',
      q: 'Un soin n’a pas pu être fait (refus ou sortie du résident). Que faites-vous dans le plan de soin ?',
      opts: [
        'Je laisse la ligne vide',
        'Je le signe comme réalisé pour ne pas laisser d’alerte',
        'Je coche « Non réalisé » avec un motif court et factuel (+ ciblée/IDE si refus répété ou motif médical)'
      ],
      ans: 2,
      exp: 'On ne laisse jamais de ligne vide ! Et tout refus répété ou motif médical déclenche une ciblée + alerte IDE.'
    },
    {
      id: 6,
      module: 'Relevés & Alertes',
      q: 'Vous relevez une fièvre à 39,2°C ou une désaturation inhabituelle. Saisir dans NetVie suffit-il ?',
      opts: [
        'Oui, l’IDE regardera la courbe plus tard',
        'Non : je préviens immédiatement l’IDE (ou le médecin) + transmission ciblée',
        'Oui, si j’ajoute un point d’exclamation en commentaire'
      ],
      ans: 1,
      exp: 'Saisir une valeur anormale ne suffit JAMAIS : alerte immédiate IDE/médecin + transmission ciblée.'
    },
    {
      id: 7,
      module: 'DLU Urgences',
      q: 'Dans quel ordre appliquer le réflexe lors d’un départ aux urgences ?',
      opts: [
        '1. Transmission ciblée → 2. Mouvement → 3. Imprimer le DLU',
        '1. Imprimer le DLU → 2. Déclarer le mouvement → 3. Rédiger une transmission ciblée',
        '1. Attendre le retour des urgences pour tout saisir'
      ],
      ans: 1,
      exp: 'Dans l’ordre : 1) J’imprime le DLU (document vital), 2) Je déclare le mouvement Hospitalisation/Urgence, 3) Je rédige une ciblée.'
    }
  ];

  /* ======================================================================
     7 Watered-Down Modules
     ====================================================================== */
  const MODULES = [
    {
      short: '1. Enjeux',
      title: 'Enjeux SERAPHIN-PH & règles du jeu',
      time: '15 min',
      quizIds: [],
      render: () => `
        <div class="glass-card">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <span class="pill accent">Module 1</span>
            <span class="pill teal">Fil conducteur</span>
          </div>
          <h2 class="card-title">Pourquoi tout tracer dans NetVie ?</h2>
          <p class="card-sub">Ce qui n’est pas tracé n’existe pas. Chaque action saisie alimente <strong>SERAPHIN-PH</strong> et rend visible notre vrai travail auprès des résidents.</p>
          <div class="stack" style="gap:8px;">
            <div class="step-item"><span class="step-num">1</span><div><strong>Actions terrain</strong><span>Soins, accompagnement éducatif, activités et séances.</span></div></div>
            <div class="step-item"><span class="step-num">2</span><div><strong>Traçabilité NetVie</strong><span>Transmissions, plans de soin signés, présences, relevés.</span></div></div>
            <div class="step-item"><span class="step-num">3</span><div><strong>SERAPHIN-PH & moyens MAS</strong><span>Justifie les besoins réels et les financements de la MAS.</span></div></div>
          </div>
        </div>
        <div class="grid-2-desk">
          <div class="glass-card">
            <h3 class="card-title">Les 3 règles du jeu</h3>
            <ul class="clean-list">
              <li><span class="dot"></span><span><strong>Pas de jugement</strong> — chacun a son rythme avec l’outil.</span></li>
              <li><span class="dot"></span><span><strong>Toutes questions bienvenues</strong> — c’est le bon moment !</span></li>
              <li><span class="dot"></span><span><strong>On s’écoute</strong> — la question d’un collègue aide tout le groupe.</span></li>
            </ul>
          </div>
          <div class="glass-card">
            <div class="callout teal" style="height:100%;">
              <strong>🛠️ Soutien technique en salle</strong>
              Notre alternant SI est présent pendant toute la séance pour débloquer immédiatement un accès, mot de passe ou favori Chrome.
            </div>
          </div>
        </div>`
    },
    {
      short: '2. Accès & Filtres',
      title: 'Accès Chrome, session personnelle & boîte Filtres',
      time: '20–25 min',
      quizIds: [0, 1],
      render: () => `
        <div class="grid-2-desk">
          <div class="glass-card stack" style="gap:10px;">
            <h2 class="card-title" style="margin:0;">Accès officiel NetVie</h2>
            <div class="url-box">
              <code>https://fondation-sjd.netsoins.com/</code>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-sm btn-primary" type="button" id="pro-copy-url">Copier</button>
                <a class="btn btn-sm btn-teal" href="https://fondation-sjd.netsoins.com/" target="_blank" rel="noopener">Ouvrir ↗</a>
              </div>
            </div>
            <ul class="clean-list">
              <li><span class="dot"></span><span><strong>Identifiant :</strong> adresse mail professionnelle.</span></li>
              <li><span class="dot"></span><span><strong>Mot de passe :</strong> même que votre boîte <strong>Outlook</strong>.</span></li>
              <li><span class="dot"></span><span><strong>Blocage / oubli :</strong> contacter le <strong>pôle SI</strong>.</span></li>
            </ul>
            <div class="callout danger">
              <strong>Jamais sur la session d’un collègue !</strong>
              Chaque signature est nominative et horodatée. Quittez toujours avec le bouton <strong>Éteindre ⏻</strong>.
            </div>
          </div>

          <div class="glass-card stack" style="gap:10px;">
            <h2 class="card-title" style="margin:0;">4 zones accueil & boîte Filtres</h2>
            <ul class="clean-list">
              <li><span class="dot"></span><span><strong>Accueil :</strong> recherche résident, alertes/urgences, transmissions récentes, tâches/activités.</span></li>
              <li><span class="dot"></span><span><strong>Filtres unités :</strong> M1A, M1B, M2A, M2B, M3A, M3B (secteurs actuels : UNITE 1–4, MDRA, AJ, RDC MAS).</span></li>
            </ul>
            <div class="callout amber">
              <strong>Point de vigilance</strong>
              Vérifiez toujours quel filtre est activé : un mauvais filtre masque un résident ou une tâche !
            </div>
            <strong style="font-size:13px;">Mini-check pratique (5 min) :</strong>
            <div class="stack" style="gap:7px;">
              ${renderCheckBtn('session', 'Ma session personnelle s’ouvre sans souci')}
              ${renderCheckBtn('fav', 'Lien NetVie ajouté en favori Chrome (★)')}
              ${renderCheckBtn('filter', 'Filtre de mon unité vérifié')}
              ${renderCheckBtn('power', 'Bouton Éteindre (⏻) repéré en haut à droite')}
            </div>
          </div>
        </div>`
    },
    {
      short: '3. Transmissions',
      title: 'Transmissions : rédaction, Narrative vs DAR & suivi',
      time: '25 min',
      quizIds: [2, 3],
      render: () => `
        <div class="grid-2-desk">
          <div class="glass-card stack" style="gap:10px;">
            <h2 class="card-title" style="margin:0;">Où, quand & comment écrire ?</h2>
            <ul class="clean-list">
              <li><span class="dot"></span><span><strong>2 accès :</strong> icône <em>Transmission flash</em> (barre du haut) ou onglet <em>Soins / Transmissions</em>.</span></li>
              <li><span class="dot"></span><span><strong>Timing :</strong> au fil de l’eau dès qu’un fait survient + avant les relèves.</span></li>
              <li><span class="dot"></span><span><strong>Dictée vocale 🎙️ :</strong> activez le micro, puis <strong>relisez et corrigez toujours</strong> avant de valider.</span></li>
            </ul>
            <div class="cmp-box bad"><strong>✕ À éviter :</strong><p>« M. X a été pénible et n’a rien voulu faire ce matin. »</p></div>
            <div class="cmp-box good"><strong>✓ À écrire (factuel) :</strong><p>« M. X a refusé la toilette à 8h30 et s’est agité verbalement. Temps calme proposé ; apaisé à 9h15, toilette réalisée ensuite sans difficulté. »</p></div>
          </div>

          <div class="glass-card stack" style="gap:10px;">
            <h2 class="card-title" style="margin:0;">Narrative vs Ciblée (DAR)</h2>
            <div class="callout violet">
              <strong>Narrative</strong>
              Info ponctuelle du quotidien ou de l’éducatif sans suivi inter-postes (atelier, repas, visite, nuit calme).
            </div>
            <div class="stack" style="gap:6px;">
              <div class="dar-row"><strong>Cible</strong>Thème précis (Douleur, Chute, Comportement…).</div>
              <div class="dar-row d"><strong>D — Données</strong>Faits observés, mesurés ou exprimés.</div>
              <div class="dar-row a"><strong>A — Actions</strong>Ce que j’ai fait immédiatement.</div>
              <div class="dar-row r"><strong>R — Résultats</strong>Évolution constatée (suivi équipe).</div>
            </div>
            <div class="callout emerald">
              <strong>0 doublon & clôture</strong>
              Cible déjà ouverte (<strong>O</strong>) → <em>Compléter</em>. Une fois résolue → <em>Clôturer</em> (<strong>C</strong>) : IDE/médecin (médical) ou équipe/éducateur (éducatif).
            </div>
          </div>
        </div>`
    },
    {
      short: '4. Plan de soin',
      title: 'Plan de soin : fenêtre 2h / 8h & validation',
      time: '25 min',
      quizIds: [4, 5],
      render: () => `
        <div class="glass-card">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
            <strong style="font-size:14px;">Simulateur interactif — Soin prévu à <span style="color:var(--text-accent);">09h00</span></strong>
            <span class="pill" id="pro-sim-time">09h00 (H+0h)</span>
          </div>
          <div id="pro-sim-status" class="pill emerald" style="margin-bottom:6px;">✅ Fenêtre ouverte (07h00 – 17h00)</div>
          <div class="sim-track"><div class="tz-e"></div><div class="tz-v"></div><div class="tz-l"></div></div>
          <input id="pro-sim-slider" class="sim-slider" type="range" min="-4" max="12" step="0.5" value="0" aria-label="Simuler l'heure de signature">
          <div class="sim-labels">
            <span class="l0">05h00</span>
            <span class="l12">07h00 (-2h)</span>
            <span class="l25">09h00</span>
            <span class="l75">17h00 (+8h)</span>
            <span class="l100">21h00</span>
          </div>
        </div>
        <div class="grid-2-desk">
          <div class="glass-card">
            <h3 class="card-title" style="color:var(--emerald-text);">✓ Soin réalisé</h3>
            <p class="card-sub" style="margin:0;">Consultez la <strong>vue globale unité</strong> ou <strong>individuelle</strong> en début de poste, puis cochez et cliquez sur <strong>Signer</strong> (pendant votre poste, sans reporter au lendemain).</p>
          </div>
          <div class="glass-card">
            <h3 class="card-title" style="color:var(--danger-text);">✖ Jamais de ligne vide !</h3>
            <p class="card-sub" style="margin:0;">Cochez <strong>« Non réalisé »</strong> + motif court (refus, absence, activité, hospitalisation, contre-indication). Refus répété ou motif médical → <strong>ciblée + alerte IDE</strong>.</p>
          </div>
        </div>`
    },
    {
      short: '5. Agendas & Mouv.',
      title: 'Agendas, Activités (PP) & Mouvements',
      time: '20 min',
      quizIds: [],
      render: () => `
        <div class="glass-card">
          <h2 class="card-title">Agendas & saisie d’un RDV médical / séance</h2>
          <p class="card-sub">3 vues : <strong>Résident</strong>, <strong>Professionnels / services</strong> et <strong>Mes accompagnements</strong>. Inscrivez sans attendre : date, début/fin, lieu, motif, accompagnant, transport et consignes (<em>« à jeun »</em>, <em>« DLU + carte vitale + ordonnance »</em>).</p>
        </div>
        <div class="grid-2-desk">
          <div class="glass-card role-focus-card ${state.role === 'EDUC' ? 'is-my-role' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
              <h3 class="card-title" style="margin:0;">Focus Éducateurs / Accomp.</h3>
              ${state.role === 'EDUC' ? '<span class="pill teal">Votre métier</span>' : ''}
            </div>
            <ul class="clean-list">
              <li><span class="dot"></span><span><strong>1. Présences :</strong> présent, absent ou refus de l’atelier.</span></li>
              <li><span class="dot"></span><span><strong>2. Compte rendu factuel :</strong> participation, interactions, difficultés.</span></li>
              <li><span class="dot"></span><span><strong>3. Lien Projet Personnalisé (PP) :</strong> nourrit les objectifs et bilans.</span></li>
            </ul>
          </div>
          <div class="glass-card role-focus-card ${(state.role === 'AS' || state.role === 'IDE' || state.role === 'ENC') ? 'is-my-role' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
              <h3 class="card-title" style="margin:0;">Focus AS / IDE / Encadrement</h3>
              ${(state.role === 'AS' || state.role === 'IDE' || state.role === 'ENC') ? '<span class="pill teal">Votre métier</span>' : ''}
            </div>
            <p class="card-sub" style="margin-bottom:8px;"><strong>Dossier résident → Administratif → Mouvements → Ajouter</strong></p>
            <p class="card-sub" style="margin:0;">Urgence, hospitalisation, absence, week-end, retour famille : saisir immédiatement <strong>au départ ET au retour</strong> pour mettre à jour toute la MAS.</p>
          </div>
        </div>`
    },
    {
      short: '6. Relevés',
      title: 'Relevés : constantes, courbes & seuils d’alerte',
      time: '10 min',
      quizIds: [6],
      render: () => `
        <div class="grid-2-desk">
          <div class="glass-card">
            <h2 class="card-title">Les 2 familles suivies à la MAS</h2>
            <ul class="clean-list">
              <li><span class="dot"></span><span><strong>Constantes vitales :</strong> température, TA, pouls, SpO2, glycémie capillaire.</span></li>
              <li><span class="dot"></span><span><strong>Suivis cliniques & quotidiens :</strong> poids, selles / transit, hydratation, douleur, suivi des crises.</span></li>
            </ul>
          </div>
          <div class="glass-card">
            <h2 class="card-title">Bon réflexe avant de saisir</h2>
            <p class="card-sub" style="margin:0;">Ouvrez <strong>Relevés / Constantes / Diagrammes</strong> et consultez d’abord les <strong>courbes et l’historique</strong> pour repérer toute dérive (perte de poids, fièvre, jours sans selles, baisse d’hydratation).</p>
          </div>
        </div>
        <div class="callout danger">
          <strong>⚠️ Saisir dans NetVie ne suffit pas !</strong>
          Devant une valeur anormale : <strong>je préviens immédiatement l’IDE (ou le médecin)</strong> + <strong>transmission ciblée</strong>.
        </div>`
    },
    {
      short: '7. DLU & Clôture',
      title: 'DLU Urgences & les 5 réflexes clés Jour J',
      time: '10–15 min',
      quizIds: [7],
      render: () => `
        <div class="grid-2-desk">
          <div class="glass-card stack" style="gap:9px;">
            <h2 class="card-title" style="margin:0;">DLU — Dossier de Liaison d’Urgence</h2>
            <p class="card-sub" style="margin:0;">Accès rapide : <strong>Soins → Dossier de liaison</strong>. Vérifier : identité, personne de confiance/tuteur, allergies, antécédents, traitements, médecin traitant, directives anticipées, particularités handicap/communication.</p>
            <div class="step-item"><span class="step-num danger">1</span><div><strong>J’imprime le DLU</strong><span>Export PDF + documents utiles.</span></div></div>
            <div class="step-item"><span class="step-num danger">2</span><div><strong>Je déclare le mouvement</strong><span>« Hospitalisation / Urgence » dans NetVie.</span></div></div>
            <div class="step-item"><span class="step-num danger">3</span><div><strong>Je rédige une transmission ciblée</strong><span>Pour informer l’équipe et assurer la relève.</span></div></div>
          </div>

          <div class="glass-card stack" style="gap:9px;">
            <h2 class="card-title" style="margin:0;">Les 5 réflexes clés pour le jour J</h2>
            <ul class="clean-list">
              <li><span class="dot"></span><span><strong>1.</strong> Ma session personnelle + bouton <strong>Éteindre ⏻</strong>.</span></li>
              <li><span class="dot"></span><span><strong>2.</strong> Mon <strong>filtre d’unité</strong> vérifié dès l’accueil.</span></li>
              <li><span class="dot"></span><span><strong>3.</strong> Transmissions factuelles (narrative / DAR).</span></li>
              <li><span class="dot"></span><span><strong>4.</strong> Plan de soin <strong>2h avant / 8h après</strong> + motif si non réalisé.</span></li>
              <li><span class="dot"></span><span><strong>5.</strong> <strong>Mouvements + DLU</strong> dès urgence, hospitalisation ou absence.</span></li>
            </ul>
            <div class="callout violet">
              <strong>Contacts support</strong>
              Technique / mot de passe : <strong>Pôle SI</strong> • Usage quotidien : <strong>Référents NetVie & encadrement</strong>.
            </div>
          </div>
        </div>`
    }
  ];

  function renderCheckBtn(key, label) {
    const ok = Boolean(state.checks[key]);
    return `<button class="check-btn ${ok ? 'is-checked' : ''}" type="button" data-check="${key}">
      <span class="chk-sq">${ok ? '✓' : ''}</span><span>${label}</span>
    </button>`;
  }

  /* Toast */
  let toastTimer = null;
  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-visible'), 2200);
  }

  /* Theme */
  function applyTheme(t) {
    const theme = t === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    document.getElementById('theme-ico').textContent = theme === 'dark' ? '☀️' : '🌙';
    try { localStorage.setItem(STORAGE_THEME, JSON.stringify(theme)); } catch {}
  }
  let savedTheme = 'dark';
  try { savedTheme = JSON.parse(localStorage.getItem(STORAGE_THEME) || '"dark"'); } catch {}
  applyTheme(savedTheme);
  document.getElementById('btn-theme').addEventListener('click', () => {
    applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  /* Tabs */
  function switchTab(tab) {
    state.activeTab = tab;
    saveState();
    document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('is-active', b.dataset.tab === tab));
    document.getElementById('view-guide').classList.toggle('is-active', tab === 'guide');
    document.getElementById('view-quiz').classList.toggle('is-active', tab === 'quiz');
    document.getElementById('view-podium').classList.toggle('is-active', tab === 'podium');
    document.getElementById('view-eval').classList.toggle('is-active', tab === 'eval');
    if (tab === 'podium') renderPodium();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));

  /* Profile (Surnom, Avatar & Métier) */
  function renderProfile() {
    document.querySelectorAll('#role-chips .role-chip').forEach((c) => c.classList.toggle('is-active', c.dataset.role === state.role));
    document.querySelectorAll('#avatar-chips .avatar-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.avatar === (state.avatar || '🦊')));
    document.getElementById('pro-name').value = state.nickname || state.name || '';
  }
  document.querySelectorAll('#role-chips .role-chip').forEach((c) => {
    c.addEventListener('click', () => {
      state.role = state.role === c.dataset.role ? '' : c.dataset.role;
      saveState();
      renderProfile();
      if (state.activeModule === 4) renderModule();
      if (Object.keys(state.quizAnswers).length > 0) pushLiveScore();
    });
  });
  document.querySelectorAll('#avatar-chips .avatar-btn').forEach((b) => {
    b.addEventListener('click', () => {
      state.avatar = b.dataset.avatar;
      saveState();
      renderProfile();
      if (Object.keys(state.quizAnswers).length > 0) pushLiveScore();
    });
  });
  let nameSyncTimer = null;
  document.getElementById('pro-name').addEventListener('input', (e) => {
    state.nickname = e.target.value;
    state.name = e.target.value;
    saveState();
    clearTimeout(nameSyncTimer);
    nameSyncTimer = setTimeout(() => {
      if (Object.keys(state.quizAnswers).length > 0) pushLiveScore();
    }, 500);
  });

  /* Quiz Helper */
  function getQuizStats() {
    let answered = 0, score = 0;
    QUIZ.forEach((q) => {
      const a = state.quizAnswers[q.id];
      if (a !== undefined) {
        answered++;
        if (a === q.ans) score++;
      }
    });
    return { answered, score, total: QUIZ.length };
  }

  function renderQuizCardHTML(q) {
    const chosen = state.quizAnswers[q.id];
    const hasAns = chosen !== undefined;
    const isOk = chosen === q.ans;
    return `<div class="glass-card quiz-card" data-qid="${q.id}">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
        <span class="pill accent">Question ${q.id + 1} / ${QUIZ.length}</span>
        <span class="pill">${q.module}</span>
      </div>
      <p class="quiz-q">${q.q}</p>
      <div class="quiz-opts">
        ${q.opts.map((opt, idx) => {
          let cls = '';
          if (hasAns) {
            if (idx === q.ans) cls = 'is-correct';
            else if (idx === chosen) cls = 'is-wrong';
            else cls = 'is-dim';
          }
          return `<button class="quiz-opt ${cls}" type="button" data-q="${q.id}" data-opt="${idx}">${opt}</button>`;
        }).join('')}
      </div>
      ${hasAns ? `<div class="quiz-exp ${isOk ? 'ok' : 'ko'}"><strong>${isOk ? '✅ Exact !' : '💡 À retenir :'}</strong> ${q.exp}</div>` : ''}
    </div>`;
  }

  function answerQuestion(qId, optIdx) {
    if (!state.nickname.trim()) {
      const autoNick = `Pro #${String(Math.floor(100 + Math.random() * 900))}`;
      state.nickname = autoNick;
      state.name = autoNick;
      document.getElementById('pro-name').value = autoNick;
      showToast(`Surnom attribué : ${autoNick} (modifiable en haut)`);
    }
    if (!state.quizStartedAt) state.quizStartedAt = Date.now();
    state.quizAnswers[qId] = optIdx;
    saveState();
    updateProgressUI();
    renderQuizTab();
    renderModule();
    pushLiveScore();
  }

  /* Live Firestore Sync & Podium */
  function getEffectiveNickname() {
    return (state.nickname || state.name || '').trim() || 'Participant';
  }
  function pushLiveScore() {
    if (!window.NetVieLive || window.NetVieLive.status !== 'online') return;
    const { answered, score, total } = getQuizStats();
    const elapsedMs = state.quizStartedAt ? Math.max(0, Date.now() - state.quizStartedAt) : 0;
    window.NetVieLive.saveQuizScore({
      clientId: state.clientId,
      sessionCode: state.sessionCode || window.NetVieLive.sessionCode,
      nickname: getEffectiveNickname(),
      avatar: state.avatar || '🦊',
      role: state.role || '',
      answers: state.quizAnswers,
      answeredCount: answered,
      score,
      completed: answered === total,
      elapsedMs
    }).catch((err) => console.warn('[Pro] Live score sync error:', err));
  }
  function pushLiveEval() {
    if (!window.NetVieLive || window.NetVieLive.status !== 'online') return;
    const { score } = getQuizStats();
    window.NetVieLive.saveEvaluation({
      clientId: state.clientId,
      sessionCode: state.sessionCode || window.NetVieLive.sessionCode,
      nickname: getEffectiveNickname(),
      role: state.role || '',
      unit: state.eval.unit || '',
      stars: state.eval.stars,
      clarte: state.eval.criteria.clarte || 0,
      utilite: state.eval.criteria.utilite || 0,
      confiance: state.eval.criteria.confiance || 0,
      rythme: state.eval.criteria.rythme || 0,
      accessStatus: state.eval.access || '',
      liked: state.eval.liked || '',
      needs: state.eval.needs || '',
      quizScore: score
    }).catch((err) => console.warn('[Pro] Live eval sync error:', err));
  }

  function renderPodium() {
    const stage = document.getElementById('pro-podium-stage');
    const list = document.getElementById('pro-ranking-list');
    const cntPill = document.getElementById('podium-count-pill');
    if (!stage || !list) return;
    cntPill.textContent = `${liveScores.length} participant${liveScores.length > 1 ? 's' : ''}`;

    if (!liveScores.length) {
      stage.innerHTML = `<div style="text-align:center;padding:24px 10px;color:var(--text-muted);">
        <div style="font-size:36px;margin-bottom:6px;">🏆</div>
        <strong>Aucun score pour le moment</strong>
        <p style="margin:6px 0 0;font-size:13px;">Choisissez un surnom et répondez au Quiz pour monter sur le podium en direct !</p>
      </div>`;
      list.innerHTML = '';
      return;
    }

    const p1 = liveScores[0], p2 = liveScores[1], p3 = liveScores[2];
    const slotHTML = (p, rank, cls, medal) => p ? `
      <div class="podium-slot">
        <div class="podium-avatar">${esc(p.avatar || '🦊')}</div>
        <div class="podium-name">${esc(p.nickname || 'Pro')}${p.clientId === state.clientId ? ' ⭐' : ''}</div>
        <div class="podium-meta">${esc(p.role || 'Pro')}${p.elapsedMs ? ` • ${fmtElapsed(p.elapsedMs)}` : ''}</div>
        <div class="podium-block ${cls}">
          <span class="podium-rank">${medal}</span>
          <span class="podium-score">${p.score || 0}/${p.totalQuestions || 8}</span>
        </div>
      </div>` : `<div class="podium-slot" style="opacity:0.35;"><div class="podium-avatar">•</div><div class="podium-name">—</div><div class="podium-block ${cls}"><span class="podium-rank">${medal}</span></div></div>`;

    stage.innerHTML = `<div class="podium-grid">
      ${slotHTML(p2, 2, 'p2', '🥈')}
      ${slotHTML(p1, 1, 'p1', '🥇')}
      ${slotHTML(p3, 3, 'p3', '🥉')}
    </div>`;

    list.innerHTML = liveScores.map((p, i) => {
      const isMe = p.clientId === state.clientId;
      return `<div class="rank-row ${isMe ? 'is-me' : ''}">
        <div class="rank-left">
          <span class="rank-num">#${i + 1}</span>
          <span style="font-size:20px;">${esc(p.avatar || '🦊')}</span>
          <div style="min-width:0;">
            <strong style="font-size:13.5px;">${esc(p.nickname || 'Pro')}</strong>${isMe ? ' <span class="pill teal" style="padding:1px 6px;font-size:10px;">Vous</span>' : ''}<br>
            <span style="font-size:11.5px;color:var(--text-muted);">${esc(p.role || 'Participant')} • ${p.answeredCount || 0}/8 répondu${p.elapsedMs ? ` • ${fmtElapsed(p.elapsedMs)}` : ''}</span>
          </div>
        </div>
        <span class="pill ${i === 0 ? 'amber' : 'accent'}" style="font-size:13px;">${p.score || 0}/8</span>
      </div>`;
    }).join('');
  }

  function wireLiveSync() {
    if (!window.NetVieLive) return;
    const pill = document.getElementById('live-status-pill');
    window.NetVieLive.onStatus((st) => {
      if (!pill) return;
      if (st === 'online') { pill.textContent = '● En direct'; pill.classList.add('is-online'); }
      else { pill.textContent = '● Mode local'; pill.classList.remove('is-online'); }
    });
    window.NetVieLive.onSession(({ sessionCode }) => {
      if (!sessionCode) return;
      if (!state.sessionCode) { state.sessionCode = sessionCode; saveState(); }
      else if (state.sessionCode !== sessionCode) {
        pendingNewSession = sessionCode;
        const ban = document.getElementById('new-session-banner');
        if (ban) ban.style.display = 'block';
      }
      if (liveUnsubScores) liveUnsubScores();
      liveUnsubScores = window.NetVieLive.subscribeScores(sessionCode, (rows) => {
        liveScores = rows;
        if (state.activeTab === 'podium') renderPodium();
      });
    });
  }
  if (window.NetVieLive) wireLiveSync();
  window.addEventListener('netvie-live-ready', wireLiveSync, { once: true });

  document.getElementById('btn-join-new-session')?.addEventListener('click', () => {
    if (!pendingNewSession) return;
    state.sessionCode = pendingNewSession;
    state.quizAnswers = {};
    state.quizStartedAt = null;
    state.eval = JSON.parse(JSON.stringify(DEFAULT_STATE.eval));
    saveState();
    document.getElementById('new-session-banner').style.display = 'none';
    updateProgressUI();
    renderQuizTab();
    renderModule();
    renderEval();
    renderPodium();
    showToast('Prêt pour la nouvelle session !');
  });

  function bindQuizButtons(container) {
    container.querySelectorAll('.quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => answerQuestion(Number(btn.dataset.q), Number(btn.dataset.opt)));
    });
  }

  /* Guide Rendering */
  function renderModuleStrip() {
    const strip = document.getElementById('module-strip');
    strip.innerHTML = MODULES.map((m, i) => {
      const active = i === state.activeModule;
      const done = Boolean(state.doneModules[i]);
      return `<button class="mod-pill ${active ? 'is-active' : ''} ${done ? 'is-done' : ''}" type="button" data-mod="${i}">
        ${done ? '✓ ' : ''}${m.short}
      </button>`;
    }).join('');
    strip.querySelectorAll('.mod-pill').forEach((p) => {
      p.addEventListener('click', () => {
        state.activeModule = Number(p.dataset.mod);
        saveState();
        renderModule();
        renderModuleStrip();
      });
    });
  }

  function renderModule() {
    const m = MODULES[state.activeModule];
    const container = document.getElementById('module-container');
    const flashHTML = m.quizIds.map((id) => `
      <div style="margin-top:4px;">
        <div class="pill teal" style="margin-bottom:6px;">🎯 Question flash liée à ce module</div>
        ${renderQuizCardHTML(QUIZ[id])}
      </div>`).join('');

    container.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:0 2px;">
        <h1 style="margin:0;font-size:20px;font-weight:800;letter-spacing:-0.02em;">${m.title}</h1>
        <span class="pill">${m.time}</span>
      </div>
      ${m.render()}
      ${flashHTML}
    `;

    // Bind dynamic widgets inside module
    const copyBtn = document.getElementById('pro-copy-url');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const url = 'https://fondation-sjd.netsoins.com/';
        if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(() => showToast('URL NetVie copiée !')).catch(() => showToast(url));
        else showToast(url);
      });
    }
    container.querySelectorAll('[data-check]').forEach((b) => {
      b.addEventListener('click', () => {
        const k = b.dataset.check;
        state.checks[k] = !state.checks[k];
        saveState();
        renderModule();
      });
    });
    const simSlider = document.getElementById('pro-sim-slider');
    if (simSlider) {
      const upd = () => {
        const off = parseFloat(simSlider.value);
        const totalMin = Math.round((9 + off) * 60);
        const hh = String(Math.floor(totalMin / 60)).padStart(2, '0');
        const mm = String(totalMin % 60).padStart(2, '0');
        document.getElementById('pro-sim-time').textContent = `${hh}h${mm} (H${off >= 0 ? '+' : ''}${off}h)`;
        const st = document.getElementById('pro-sim-status');
        st.className = 'pill';
        if (off < -2) st.textContent = '🔒 Trop tôt (ouvre à 07h00)';
        else if (off <= 8) { st.classList.add('emerald'); st.textContent = '✅ Fenêtre ouverte (07h00 – 17h00)'; }
        else { st.classList.add('danger'); st.textContent = '⚠️ Délai dépassé : en retard'; }
      };
      simSlider.addEventListener('input', upd);
      upd();
    }
    bindQuizButtons(container);

    // Update footer buttons
    document.getElementById('btn-mod-prev').disabled = state.activeModule === 0;
    const isDone = Boolean(state.doneModules[state.activeModule]);
    const doneBtn = document.getElementById('btn-mod-done');
    doneBtn.textContent = isDone ? '✓ Vu (annuler)' : '✓ Marquer comme vu';
    const nextBtn = document.getElementById('btn-mod-next');
    nextBtn.textContent = state.activeModule === MODULES.length - 1 ? 'Aller au Quiz →' : 'Suivant →';
  }

  document.getElementById('btn-mod-prev').addEventListener('click', () => {
    if (state.activeModule > 0) {
      state.activeModule--;
      saveState();
      renderModuleStrip();
      renderModule();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
  document.getElementById('btn-mod-done').addEventListener('click', () => {
    const i = state.activeModule;
    state.doneModules[i] = !state.doneModules[i];
    saveState();
    updateProgressUI();
    renderModuleStrip();
    renderModule();
    if (state.doneModules[i]) showToast('Module marqué comme vu ✓');
  });
  document.getElementById('btn-mod-next').addEventListener('click', () => {
    state.doneModules[state.activeModule] = true;
    if (state.activeModule < MODULES.length - 1) {
      state.activeModule++;
      saveState();
      updateProgressUI();
      renderModuleStrip();
      renderModule();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      saveState();
      updateProgressUI();
      renderModuleStrip();
      switchTab('quiz');
    }
  });

  /* Quiz Tab */
  function renderQuizTab() {
    const list = document.getElementById('quiz-list');
    list.innerHTML = QUIZ.map(renderQuizCardHTML).join('');
    bindQuizButtons(list);

    const { answered, score, total } = getQuizStats();
    const banner = document.getElementById('quiz-result-banner');
    if (answered === total) {
      banner.style.display = 'block';
      const great = score >= 6;
      banner.style.borderColor = great ? 'var(--emerald-border)' : 'var(--amber-border)';
      banner.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div>
            <span class="pill ${great ? 'emerald' : 'amber'}" style="margin-bottom:6px;">${great ? '🏆 Prêt pour NetVie !' : '💪 Bon début — à consolider'}</span>
            <h2 style="margin:0;font-size:19px;">Score final : ${score} / ${total}</h2>
            <p class="card-sub" style="margin:4px 0 0;">${great ? 'Bravo ! Tous les réflexes essentiels sont bien en place.' : 'Relisez les explications ci-dessous puis passez à l’évaluation.'}</p>
          </div>
          <button class="btn btn-primary" type="button" id="btn-go-eval">Passer à l’évaluation →</button>
        </div>`;
      document.getElementById('btn-go-eval').addEventListener('click', () => switchTab('eval'));
    } else {
      banner.style.display = 'none';
    }
  }
  document.getElementById('btn-quiz-reset').addEventListener('click', () => {
    state.quizAnswers = {};
    saveState();
    updateProgressUI();
    renderQuizTab();
    renderModule();
    showToast('Quiz réinitialisé.');
  });

  function updateProgressUI() {
    const doneCount = Object.values(state.doneModules).filter(Boolean).length;
    document.getElementById('guide-progress-label').textContent = `${doneCount} / ${MODULES.length} modules vus`;
    document.getElementById('guide-progress-fill').style.width = `${(doneCount / MODULES.length) * 100}%`;

    const { answered, score, total } = getQuizStats();
    document.getElementById('guide-quiz-summary').textContent = `Quiz : ${score} / ${total}`;
    document.getElementById('desk-quiz-badge').textContent = `${score}/${total}`;
    document.getElementById('mob-quiz-label').textContent = `Quiz (${score}/${total})`;
    document.getElementById('quiz-score-pill').textContent = `Score : ${score} / ${total}`;
    document.getElementById('quiz-progress-fill').style.width = `${(answered / total) * 100}%`;
  }

  /* Evaluation Form */
  const CRITERIA = [
    { key: 'clarte', label: 'Clarté des explications & démonstrations Orisha' },
    { key: 'utilite', label: 'Utilité pratique pour mon quotidien sur NetVie' },
    { key: 'confiance', label: 'Niveau de confiance pour démarrer le jour J' },
    { key: 'rythme', label: 'Rythme et durée de la session (2h)' }
  ];
  const STAR_LABELS = ['', 'À améliorer fortement', 'Passable', 'Correct', 'Très bien', 'Excellent !'];

  function renderEval() {
    const formWrap = document.getElementById('eval-form-wrap');
    const sumWrap = document.getElementById('eval-summary-wrap');

    if (state.eval.submitted) {
      formWrap.style.display = 'none';
      sumWrap.style.display = 'flex';
      const { score, total } = getQuizStats();
      sumWrap.innerHTML = `
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="pill emerald">✓ Évaluation enregistrée</span>
          <span class="pill accent">Note : ${state.eval.stars || '—'} / 5 ★</span>
          <span class="pill teal">Quiz : ${score} / ${total}</span>
        </div>
        <h2 style="margin:0;font-size:21px;">Merci pour votre participation !</h2>
        <p class="card-sub" style="margin:0;">Votre bilan est prêt ci-dessous. Vous pouvez le copier, l’envoyer par mail au formateur ou le télécharger en JSON (aucune donnée n’est envoyée automatiquement sans votre accord).</p>
        <pre id="eval-preview-text" style="margin:0;padding:12px;border-radius:14px;background:var(--glass-input);border:1px solid var(--glass-border);font-family:var(--font-sans);font-size:12.5px;white-space:pre-wrap;line-height:1.48;color:var(--text-secondary);"></pre>
        <div class="profile-row">
          <button class="btn btn-primary" type="button" id="btn-copy-bilan">📋 Copier le bilan</button>
          <a class="btn btn-teal" id="btn-mail-bilan" href="#">✉️ Envoyer par mail</a>
          <button class="btn" type="button" id="btn-dl-bilan">⬇️ Télécharger (.json)</button>
          <button class="btn" type="button" id="btn-edit-eval">Modifier</button>
        </div>`;

      const text = buildSummaryText();
      document.getElementById('eval-preview-text').textContent = text;
      document.getElementById('btn-mail-bilan').href = `mailto:?subject=${encodeURIComponent('Évaluation Formation NetVie — MAS Paul de Magallon')}&body=${encodeURIComponent(text)}`;
      document.getElementById('btn-copy-bilan').addEventListener('click', () => {
        if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => showToast('Bilan copié !')).catch(() => showToast('Copie manuelle disponible ci-dessus.'));
        else showToast('Copie manuelle disponible ci-dessus.');
      });
      document.getElementById('btn-dl-bilan').addEventListener('click', () => {
        const blob = new Blob([JSON.stringify({
          date: state.eval.submittedAt,
          role: state.role || 'Non précisé',
          name: state.name || 'Anonyme',
          unit: state.eval.unit || 'Non précisée',
          quizScore: `${getQuizStats().score}/${QUIZ.length}`,
          evaluation: state.eval
        }, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `evaluation-netvie-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        showToast('Fichier JSON téléchargé.');
      });
      document.getElementById('btn-edit-eval').addEventListener('click', () => {
        state.eval.submitted = false;
        saveState();
        renderEval();
      });
      return;
    }

    formWrap.style.display = 'flex';
    sumWrap.style.display = 'none';

    document.querySelectorAll('#eval-stars .star-btn').forEach((b) => {
      b.classList.toggle('is-active', Number(b.dataset.star) <= state.eval.stars);
    });
    document.getElementById('eval-star-label').textContent = state.eval.stars
      ? `${state.eval.stars}/5 — ${STAR_LABELS[state.eval.stars]}`
      : 'Touchez une étoile pour noter la session.';

    const critWrap = document.getElementById('eval-criteria');
    critWrap.innerHTML = CRITERIA.map((c) => `
      <div class="crit-item">
        <div class="crit-label">${c.label}</div>
        <div class="scale-row">
          ${[1, 2, 3, 4, 5].map((n) => `<button class="scale-btn ${state.eval.criteria[c.key] === n ? 'is-active' : ''}" type="button" data-crit="${c.key}" data-val="${n}">${n}</button>`).join('')}
        </div>
      </div>`).join('');
    critWrap.querySelectorAll('.scale-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.eval.criteria[b.dataset.crit] = Number(b.dataset.val);
        saveState();
        renderEval();
      });
    });

    document.querySelectorAll('[data-access]').forEach((b) => {
      const active = state.eval.access === b.dataset.access;
      b.classList.toggle('is-checked', active);
      b.querySelector('.chk-sq').textContent = active ? '✓' : '';
    });

    document.getElementById('eval-unit').value = state.eval.unit || '';
    document.getElementById('eval-liked').value = state.eval.liked || '';
    document.getElementById('eval-needs').value = state.eval.needs || '';
  }

  function buildSummaryText() {
    const { score, total } = getQuizStats();
    const roleLabel = state.role || 'Non précisé';
    const nameLabel = state.name.trim() || 'Anonyme';
    const unitLabel = state.eval.unit.trim() || 'Non précisée';
    const accLabel = state.eval.access === 'ok' ? 'OK (accès & favori fonctionnent)' : state.eval.access === 'help' ? 'Besoin d’aide SI' : 'Non renseigné';
    return [
      '=== Bilan Formation NetVie (MAS Paul de Magallon) ===',
      `Participant : ${nameLabel} | Métier : ${roleLabel} | Unité : ${unitLabel}`,
      `Score Quiz : ${score} / ${total}`,
      `Note globale : ${state.eval.stars || '—'} / 5`,
      `• Clarté : ${state.eval.criteria.clarte || '—'}/5`,
      `• Utilité pratique : ${state.eval.criteria.utilite || '—'}/5`,
      `• Confiance jour J : ${state.eval.criteria.confiance || '—'}/5`,
      `• Rythme / durée (2h) : ${state.eval.criteria.rythme || '—'}/5`,
      `Accès NetVie : ${accLabel}`,
      state.eval.liked.trim() ? `Apprécié : ${state.eval.liked.trim()}` : '',
      state.eval.needs.trim() ? `Besoins / questions : ${state.eval.needs.trim()}` : ''
    ].filter(Boolean).join('\n');
  }

  document.querySelectorAll('#eval-stars .star-btn').forEach((b) => {
    b.addEventListener('click', () => {
      state.eval.stars = Number(b.dataset.star);
      saveState();
      renderEval();
    });
  });
  document.querySelectorAll('[data-access]').forEach((b) => {
    b.addEventListener('click', () => {
      state.eval.access = b.dataset.access;
      saveState();
      renderEval();
    });
  });
  ['eval-unit', 'eval-liked', 'eval-needs'].forEach((id) => {
    const key = id.replace('eval-', '');
    document.getElementById(id).addEventListener('input', (e) => {
      state.eval[key] = e.target.value;
      saveState();
    });
  });
  document.getElementById('btn-eval-submit').addEventListener('click', () => {
    if (!state.eval.stars) {
      showToast('Merci de choisir une note globale (étoiles) ⭐');
      return;
    }
    state.eval.submitted = true;
    state.eval.submittedAt = new Date().toISOString();
    saveState();
    pushLiveEval();
    renderEval();
    showToast('Évaluation envoyée, merci !');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* Initial Render */
  renderProfile();
  renderModuleStrip();
  renderModule();
  renderQuizTab();
  renderEval();
  updateProgressUI();
  switchTab(state.activeTab || 'guide');
})();
