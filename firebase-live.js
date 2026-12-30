/* ==========================================================================
   NetVie Live — Firebase Firestore v11 Real-Time Sync (Quiz, Podium & Éval)
   Project: mas-lecourbe-onboarding (zero-login, nickname/avatar only, no PII)
   ========================================================================== */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyAd2ge158s1IOmc4AQMKfDffd_ZdczoZ10',
  authDomain: 'mas-lecourbe-onboarding.firebaseapp.com',
  projectId: 'mas-lecourbe-onboarding',
  storageBucket: 'mas-lecourbe-onboarding.firebasestorage.app',
  messagingSenderId: '944623144294',
  appId: '1:944623144294:web:be33ed103c660993500ca7'
};

const VALID_ROLES = new Set(['', 'AS', 'IDE', 'EDUC', 'ENC']);
const VALID_ACCESS = new Set(['', 'ok', 'help']);

let db = null;
let ready = false;
let currentSession = 'session-1';
let sessionUnsub = null;
let scoresUnsub = null;
let evalsUnsub = null;
let statusListeners = new Set();
let sessionListeners = new Set();

function notifyStatus(st, detail = '') {
  statusListeners.forEach((cb) => {
    try { cb(st, detail); } catch {}
  });
}

function getForcedSessionFromUrl() {
  try {
    const p = new URLSearchParams(window.location.search).get('s');
    return p ? p.trim().slice(0, 40) : '';
  } catch {
    return '';
  }
}

function safeDocPart(s, fallback = 'default', max = 40) {
  const clean = String(s || fallback).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, max);
  return clean || fallback;
}

const NetVieLive = {
  status: 'connecting',
  sessionCode: currentSession,
  sessionTitle: 'Rappel NetVie MAS',

  onStatus(cb) {
    statusListeners.add(cb);
    cb(this.status);
    return () => statusListeners.delete(cb);
  },

  onSession(cb) {
    sessionListeners.add(cb);
    cb({ sessionCode: this.sessionCode, title: this.sessionTitle });
    return () => sessionListeners.delete(cb);
  },

  async init() {
    if (ready && db) return true;
    try {
      const app = initializeApp(firebaseConfig);
      db = getFirestore(app);
      ready = true;
      this.status = 'online';
      notifyStatus('online');

      const forced = getForcedSessionFromUrl();
      if (forced) {
        currentSession = forced;
        this.sessionCode = forced;
        sessionListeners.forEach((cb) => cb({ sessionCode: currentSession, title: this.sessionTitle }));
      } else {
        const ref = doc(db, 'netvie_quiz_sessions', 'active');
        try {
          const snap = await getDoc(ref);
          if (!snap.exists()) {
            await setDoc(ref, {
              sessionCode: 'session-1',
              title: 'Rappel NetVie MAS',
              updatedAt: serverTimestamp()
            });
          } else {
            const d = snap.data();
            if (d && d.sessionCode) {
              currentSession = String(d.sessionCode).slice(0, 40);
              this.sessionCode = currentSession;
              this.sessionTitle = String(d.title || 'Rappel NetVie MAS').slice(0, 100);
            }
          }
        } catch (err) {
          console.warn('[NetVieLive] Session init warning:', err && err.code ? err.code : err);
        }

        if (sessionUnsub) sessionUnsub();
        sessionUnsub = onSnapshot(ref, (snap) => {
          if (!snap.exists()) return;
          const d = snap.data();
          const code = String(d.sessionCode || 'session-1').slice(0, 40);
          const title = String(d.title || 'Rappel NetVie MAS').slice(0, 100);
          currentSession = code;
          this.sessionCode = code;
          this.sessionTitle = title;
          this.status = 'online';
          notifyStatus('online');
          sessionListeners.forEach((cb) => {
            try { cb({ sessionCode: code, title }); } catch {}
          });
        }, (err) => {
          console.warn('[NetVieLive] Session snapshot error:', err);
          this.status = 'offline';
          notifyStatus('offline', err && err.code ? err.code : '');
        });
      }

      window.dispatchEvent(new CustomEvent('netvie-live-ready', { detail: { sessionCode: currentSession } }));
      return true;
    } catch (err) {
      console.warn('[NetVieLive] Offline fallback:', err);
      this.status = 'offline';
      notifyStatus('offline', String(err));
      return false;
    }
  },

  subscribeScores(sessionCode, callback) {
    if (!ready || !db) return () => {};
    if (scoresUnsub) { scoresUnsub(); scoresUnsub = null; }
    const sc = String(sessionCode || currentSession).slice(0, 40);
    const q = query(collection(db, 'netvie_quiz_scores'), where('sessionCode', '==', sc));
    scoresUnsub = onSnapshot(q, (snap) => {
      const rows = [];
      snap.forEach((d) => rows.push({ id: d.id, ...d.data() }));
      rows.sort((a, b) => {
        if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
        if ((b.answeredCount || 0) !== (a.answeredCount || 0)) return (b.answeredCount || 0) - (a.answeredCount || 0);
        return (a.elapsedMs || 99999999) - (b.elapsedMs || 99999999);
      });
      this.status = 'online';
      notifyStatus('online');
      callback(rows);
    }, (err) => {
      console.warn('[NetVieLive] Scores listener error:', err);
      this.status = 'offline';
      notifyStatus('offline', err && err.code ? err.code : '');
    });
    return () => { if (scoresUnsub) { scoresUnsub(); scoresUnsub = null; } };
  },

  subscribeEvaluations(sessionCode, callback) {
    if (!ready || !db) return () => {};
    if (evalsUnsub) { evalsUnsub(); evalsUnsub = null; }
    const sc = String(sessionCode || currentSession).slice(0, 40);
    const q = query(collection(db, 'netvie_evaluations'), where('sessionCode', '==', sc));
    evalsUnsub = onSnapshot(q, (snap) => {
      const rows = [];
      snap.forEach((d) => rows.push({ id: d.id, ...d.data() }));
      rows.sort((a, b) => {
        const ta = a.updatedAt && a.updatedAt.toMillis ? a.updatedAt.toMillis() : 0;
        const tb = b.updatedAt && b.updatedAt.toMillis ? b.updatedAt.toMillis() : 0;
        return tb - ta;
      });
      callback(rows);
    }, (err) => {
      console.warn('[NetVieLive] Evals listener error:', err);
    });
    return () => { if (evalsUnsub) { evalsUnsub(); evalsUnsub = null; } };
  },

  async saveQuizScore(payload) {
    if (!ready || !db) return false;
    const sessionCode = safeDocPart(payload.sessionCode || currentSession, 'session-1', 40);
    const clientId = safeDocPart(payload.clientId, 'anon', 64);
    const rawAnswers = payload.answers && typeof payload.answers === 'object' ? payload.answers : {};
    const answers = {};
    Object.entries(rawAnswers).slice(0, 8).forEach(([k, v]) => {
      const ks = String(k);
      if (/^[0-7]$/.test(ks) && Number.isInteger(Number(v))) {
        answers[ks] = Number(v);
      }
    });
    const answeredCount = Math.max(0, Math.min(8, Math.round(Number(payload.answeredCount || Object.keys(answers).length))));
    const score = Math.max(0, Math.min(answeredCount, Math.round(Number(payload.score || 0))));
    const role = VALID_ROLES.has(payload.role) ? payload.role : '';
    const nickname = (String(payload.nickname || '').trim() || 'Participant').slice(0, 30);
    const avatar = (String(payload.avatar || '🦊').trim() || '🦊').slice(0, 12);
    const elapsedMs = Math.max(0, Math.min(14400000, Math.round(Number(payload.elapsedMs || 0))));

    const docId = `${sessionCode}_${clientId}`;
    await setDoc(doc(db, 'netvie_quiz_scores', docId), {
      clientId,
      sessionCode,
      nickname,
      avatar,
      role,
      answers,
      answeredCount,
      score,
      totalQuestions: 8,
      completed: Boolean(payload.completed),
      elapsedMs,
      updatedAt: serverTimestamp()
    });
    return true;
  },

  async saveEvaluation(payload) {
    if (!ready || !db) return false;
    const sessionCode = safeDocPart(payload.sessionCode || currentSession, 'session-1', 40);
    const clientId = safeDocPart(payload.clientId, 'anon', 64);
    const clamp = (n, min, max) => Math.max(min, Math.min(max, Math.round(Number(n || 0))));
    const docId = `${sessionCode}_${clientId}`;
    await setDoc(doc(db, 'netvie_evaluations', docId), {
      clientId,
      sessionCode,
      nickname: String(payload.nickname || '').trim().slice(0, 30),
      role: VALID_ROLES.has(payload.role) ? payload.role : '',
      unit: String(payload.unit || '').trim().slice(0, 30),
      stars: clamp(payload.stars, 1, 5),
      clarte: clamp(payload.clarte, 0, 5),
      utilite: clamp(payload.utilite, 0, 5),
      confiance: clamp(payload.confiance, 0, 5),
      rythme: clamp(payload.rythme, 0, 5),
      accessStatus: VALID_ACCESS.has(payload.accessStatus) ? payload.accessStatus : '',
      liked: String(payload.liked || '').trim().slice(0, 600),
      needs: String(payload.needs || '').trim().slice(0, 600),
      quizScore: clamp(payload.quizScore, 0, 8),
      updatedAt: serverTimestamp()
    });
    return true;
  },

  async startNewSession(label) {
    if (!ready || !db) return null;
    const code = `s_${Date.now().toString(36)}`;
    const title = String(label || 'Rappel NetVie MAS').trim().slice(0, 100) || 'Rappel NetVie MAS';
    await setDoc(doc(db, 'netvie_quiz_sessions', 'active'), {
      sessionCode: code,
      title,
      updatedAt: serverTimestamp()
    });
    currentSession = code;
    this.sessionCode = code;
    this.sessionTitle = title;
    return code;
  }
};

window.NetVieLive = NetVieLive;
NetVieLive.init();
