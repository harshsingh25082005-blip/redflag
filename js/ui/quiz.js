import { h, $, store, shareOrCopy, siteUrl } from './dom.js';
import { QUIZ } from '../data/quiz.js';

function shuffle(a) {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  return arr;
}

function rank(score, total) {
  const p = score / total;
  if (p === 1) return ['🏆', 'Scam Slayer', 'Perfect score. Scammers don’t stand a chance against you.'];
  if (p >= 0.8) return ['🛡️', 'Sharp Eye', 'Excellent instincts. Share the quiz with someone who might need it.'];
  if (p >= 0.6) return ['🔍', 'Getting There', 'Good start. Review the ones you missed: the tricks repeat.'];
  return ['🚩', 'Scam Target', 'Scammers are good at this. Read the field guide and try again. It really helps.'];
}

export function initQuiz({ onAnalyze }) {
  const root = $('#quiz-root');
  let deck, i, score, answered;

  const start = () => { deck = shuffle(QUIZ); i = 0; score = 0; answered = false; render(); };

  const render = () => {
    if (i >= deck.length) return renderDone();
    const q = deck[i];
    const initials = q.from.replace(/[^A-Za-z+\d]/g, '').slice(0, 2).toUpperCase() || '?';
    const feedback = h('div', { 'aria-live': 'polite' });
    const answer = (saysScam) => {
      if (answered) return;
      answered = true;
      const right = saysScam === q.scam;
      if (right) score++;
      buttons.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      feedback.replaceChildren(h('div', { class: `quiz-feedback ${right ? 'right' : 'wrong'}` },
        h('strong', null, right ? '✓ Correct!' : '✗ Not quite.', ' ', q.scam ? 'This is a scam.' : 'This one is legit.'),
        h('p', null, q.why),
      ));
      foot.replaceChildren(
        h('button', { class: 'btn ghost sm', type: 'button', onclick: () => onAnalyze(q.text) }, 'See full analysis'),
        h('button', { class: 'btn primary', type: 'button', onclick: () => { i++; answered = false; render(); } }, i + 1 < deck.length ? 'Next message →' : 'See my score →'),
      );
      foot.querySelector('.btn.primary').focus();
    };
    const buttons = h('div', { class: 'quiz-buttons' },
      h('button', { class: 'btn scam', type: 'button', onclick: () => answer(true) }, '🚩 Scam'),
      h('button', { class: 'btn legit', type: 'button', onclick: () => answer(false) }, '✅ Legit'),
    );
    const foot = h('div', { class: 'quiz-foot' });
    root.replaceChildren(h('div', { class: 'card quiz-card reveal' },
      h('div', { class: 'quiz-progress' }, h('span', null, `${i + 1} / ${deck.length}`), h('div', { class: 'quiz-bar' }, h('i', { style: { width: `${(i / deck.length) * 100}%` } })), h('span', null, `Score ${score}`)),
      h('div', { class: 'phone' },
        h('div', { class: 'phone-head' }, h('span', { class: 'avatar', 'aria-hidden': 'true' }, initials), h('div', null, h('strong', null, q.from), h('span', null, q.channel))),
        h('div', { class: 'bubble' }, q.text),
      ),
      buttons, feedback, foot,
    ));
  };

  const renderDone = () => {
    const [icon, title, msg] = rank(score, deck.length);
    const best = Math.max(store.get('quizBest', 0), score);
    store.set('quizBest', best);
    root.replaceChildren(h('div', { class: 'card quiz-done reveal' },
      h('div', { class: 'quiz-score' }, String(score), h('small', null, ` / ${deck.length}`)),
      h('span', { class: 'badge' }, icon, ' ', title),
      h('p', { class: 'muted' }, msg),
      best > score ? h('p', { class: 'muted small' }, `Your best: ${best}/${deck.length}`) : null,
      h('div', { class: 'quiz-foot', style: { justifyContent: 'center' } },
        h('button', { class: 'btn primary', type: 'button', onclick: () => shareOrCopy({ title: 'Scam or legit?', text: `I scored ${score}/${deck.length} on the RedFlag “Scam or legit?” quiz ${icon} Can you beat me?`, url: siteUrl() + '#quiz' }) }, 'Challenge a friend'),
        h('button', { class: 'btn ghost', type: 'button', onclick: start }, 'Play again'),
        h('a', { class: 'btn ghost', href: '#guide' }, 'Read the field guide'),
      ),
    ));
  };

  start();
}
