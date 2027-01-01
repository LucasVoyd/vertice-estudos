// Motor de Repetição Espaçada (SRS — SM-2 adaptado ao estilo Anki)
// Calcula intervalos automáticos de revisão com base na avaliação do usuário:
// - again ("Errei"): reaprendizagem imediata (< 10 min) e redução do fator de facilidade
// - hard  ("Difícil"): intervalo curto/conservador e leve redução do fator de facilidade
// - good  ("Bom"): progressão clássica SM-2 (1 dia -> 6 dias -> intervalo * easeFactor)
// - easy  ("Fácil"): salto acelerado (4 dias em novos -> intervalo * easeFactor * 1.3)

import { getLocalDateIso } from './dateUtils.js';

export const DEFAULT_EASE_FACTOR = 2.5;
export const MIN_EASE_FACTOR = 1.3;
export const MAX_EASE_FACTOR = 3.0;
export const LEARNING_STEP_MINUTES = 10;

export const RATING_KEYS = ['again', 'hard', 'good', 'easy'];

export function createInitialCardState(cardId) {
  return {
    cardId,
    status: 'new', // 'new' | 'learning' | 'review' | 'relearning'
    repetitions: 0,
    intervalDays: 0,
    easeFactor: DEFAULT_EASE_FACTOR,
    dueDateIso: null,
    dueAtMs: null,
    lapses: 0,
    totalReviews: 0,
    lastRatedAt: null,
    lastRating: null
  };
}

export function addDaysToLocalIso(baseDateIso, daysToAdd) {
  const safeDays = Math.max(0, Math.round(Number(daysToAdd) || 0));
  const [y, m, d] = String(baseDateIso || getLocalDateIso())
    .split('-')
    .map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
  dt.setDate(dt.getDate() + safeDays);
  return getLocalDateIso(dt);
}

export function formatIntervalLabel(intervalDays, isLearningStep = false) {
  if (isLearningStep || intervalDays <= 0) {
    return `< ${LEARNING_STEP_MINUTES} min`;
  }
  const days = Math.max(1, Math.round(intervalDays));
  if (days === 1) return '1 dia';
  if (days < 30) return `${days} dias`;
  if (days < 365) {
    const months = days / 30;
    const formatted = months >= 10 ? Math.round(months).toString() : months.toFixed(1).replace('.', ',');
    return months < 1.5 ? `${formatted} mês` : `${formatted} meses`;
  }
  const years = days / 365;
  const formatted = years.toFixed(1).replace('.', ',');
  return years < 1.5 ? `${formatted} ano` : `${formatted} anos`;
}

/**
 * Classifica o estado de vencimento de um card em relação a hoje (fuso local) e `nowMs`.
 * Retorna: 'new' | 'learning_due' | 'review_due' | 'scheduled'
 */
export function getCardDueBucket(cardState, todayIso = getLocalDateIso(), nowMs = Date.now()) {
  if (!cardState || cardState.status === 'new' || cardState.totalReviews === 0) {
    return 'new';
  }
  if (cardState.status === 'learning' || cardState.status === 'relearning') {
    if (!cardState.dueAtMs || cardState.dueAtMs <= nowMs || (cardState.dueDateIso && cardState.dueDateIso <= todayIso)) {
      return 'learning_due';
    }
    return 'learning_due'; // cards em reaprendizagem do mesmo dia permanecem disponíveis na fila
  }
  if (!cardState.dueDateIso || cardState.dueDateIso <= todayIso) {
    return 'review_due';
  }
  return 'scheduled';
}

export function isCardMastered(cardState) {
  return Boolean(cardState && cardState.status === 'review' && (cardState.intervalDays || 0) >= 21);
}

/**
 * Aplica uma avaliação Anki ('again' | 'hard' | 'good' | 'easy') sobre o estado atual do card
 * e retorna o novo estado SRS + rótulo humano do intervalo calculado.
 */
export function scheduleFlashcardReview(prevState, rating, nowMs = Date.now()) {
  const todayIso = getLocalDateIso(new Date(nowMs));
  const base = prevState
    ? { ...createInitialCardState(prevState.cardId), ...prevState }
    : createInitialCardState('');

  const isNewOrLearning =
    base.status === 'new' || base.status === 'learning' || base.status === 'relearning' || base.repetitions === 0;
  const prevInterval = Math.max(0, Number(base.intervalDays) || 0);
  const prevEf = Math.min(
    MAX_EASE_FACTOR,
    Math.max(MIN_EASE_FACTOR, Number(base.easeFactor) || DEFAULT_EASE_FACTOR)
  );

  let nextStatus = 'review';
  let nextReps = base.repetitions || 0;
  let nextInterval = 1;
  let nextEf = prevEf;
  let nextLapses = base.lapses || 0;
  let isLearningStep = false;
  let dueAtMs = null;
  let dueDateIso = todayIso;

  if (rating === 'again') {
    isLearningStep = true;
    nextStatus = base.status === 'new' ? 'learning' : 'relearning';
    nextReps = 0;
    nextInterval = 0;
    nextEf = Math.max(MIN_EASE_FACTOR, Number((prevEf - 0.2).toFixed(2)));
    if (base.status === 'review') {
      nextLapses += 1;
    }
    dueAtMs = nowMs + LEARNING_STEP_MINUTES * 60 * 1000;
    dueDateIso = todayIso;
  } else if (rating === 'hard') {
    nextEf = Math.max(MIN_EASE_FACTOR, Number((prevEf - 0.15).toFixed(2)));
    if (isNewOrLearning) {
      nextStatus = 'review';
      nextReps = 1;
      nextInterval = 1;
    } else {
      nextStatus = 'review';
      nextReps = base.repetitions + 1;
      nextInterval = Math.max(1, Math.round(Math.max(1, prevInterval) * 1.2));
    }
    dueDateIso = addDaysToLocalIso(todayIso, nextInterval);
    dueAtMs = null;
  } else if (rating === 'good') {
    nextStatus = 'review';
    if (isNewOrLearning) {
      nextReps = 1;
      nextInterval = 1;
    } else if (base.repetitions === 1) {
      nextReps = 2;
      nextInterval = 6;
    } else {
      nextReps = base.repetitions + 1;
      nextInterval = Math.max(prevInterval + 1, Math.round(prevInterval * prevEf));
    }
    dueDateIso = addDaysToLocalIso(todayIso, nextInterval);
    dueAtMs = null;
  } else if (rating === 'easy') {
    nextStatus = 'review';
    nextEf = Math.min(MAX_EASE_FACTOR, Number((prevEf + 0.15).toFixed(2)));
    if (isNewOrLearning) {
      nextReps = 2;
      nextInterval = 4;
    } else {
      const goodEquivalent =
        base.repetitions === 1
          ? 6
          : Math.max(prevInterval + 1, Math.round(prevInterval * prevEf));
      nextReps = base.repetitions + 1;
      nextInterval = Math.max(goodEquivalent + 1, Math.round(goodEquivalent * 1.3));
    }
    dueDateIso = addDaysToLocalIso(todayIso, nextInterval);
    dueAtMs = null;
  } else {
    throw new Error(`Avaliação inválida de flashcard: ${rating}`);
  }

  return {
    state: {
      ...base,
      status: nextStatus,
      repetitions: nextReps,
      intervalDays: nextInterval,
      easeFactor: nextEf,
      dueDateIso,
      dueAtMs,
      lapses: nextLapses,
      totalReviews: (base.totalReviews || 0) + 1,
      lastRatedAt: new Date(nowMs).toISOString(),
      lastRating: rating
    },
    intervalLabel: formatIntervalLabel(nextInterval, isLearningStep),
    isLearningStep
  };
}

/**
 * Calcula a prévia de intervalos para exibir nos 4 botões estilo Anki antes do clique.
 */
export function previewRatingIntervals(prevState, nowMs = Date.now()) {
  const result = {};
  for (const key of RATING_KEYS) {
    result[key] = scheduleFlashcardReview(prevState, key, nowMs).intervalLabel;
  }
  return result;
}

/**
 * Monta a fila de estudo de uma sessão Anki respeitando prioridades:
 * 1) Reaprendizagem/Erros do dia ('learning_due')
 * 2) Revisões agendadas vencidas até hoje ('review_due')
 * 3) Cards novos ('new') até o limite diário restante (ou todos no modo Prática Livre)
 */
export function buildFlashcardStudyQueue({
  cards = [],
  srsMap = {},
  todayIso = getLocalDateIso(),
  nowMs = Date.now(),
  dailyNewLimit = 20,
  newAlreadyStudiedToday = 0,
  practiceMode = 'srs' // 'srs' | 'cram_all' | 'difficult_only'
}) {
  if (practiceMode === 'cram_all') {
    return [...cards];
  }

  if (practiceMode === 'difficult_only') {
    return cards.filter((c) => {
      const st = srsMap[c.id];
      if (!st) return false;
      return (
        (st.lapses || 0) > 0 ||
        st.lastRating === 'again' ||
        st.lastRating === 'hard' ||
        (st.easeFactor || DEFAULT_EASE_FACTOR) <= 2.15
      );
    });
  }

  const learningDue = [];
  const reviewDue = [];
  const newCards = [];

  for (const card of cards) {
    const st = srsMap[card.id];
    const bucket = getCardDueBucket(st, todayIso, nowMs);
    if (bucket === 'learning_due') learningDue.push(card);
    else if (bucket === 'review_due') reviewDue.push(card);
    else if (bucket === 'new') newCards.push(card);
  }

  // Ordena revisões vencidas pelas mais atrasadas primeiro
  reviewDue.sort((a, b) => {
    const da = srsMap[a.id]?.dueDateIso || '';
    const db = srsMap[b.id]?.dueDateIso || '';
    return da.localeCompare(db);
  });

  const remainingNewQuota =
    dailyNewLimit === 'all' || Number(dailyNewLimit) <= 0
      ? newCards.length
      : Math.max(0, Number(dailyNewLimit) - Math.max(0, Number(newAlreadyStudiedToday) || 0));

  return [...learningDue, ...reviewDue, ...newCards.slice(0, remainingNewQuota)];
}

/**
 * Calcula estatísticas consolidadas de um conjunto de flashcards (para um baralho, tópico ou subtópico).
 */
export function computeDeckStats(cards = [], srsMap = {}, todayIso = getLocalDateIso(), nowMs = Date.now()) {
  let newCount = 0;
  let learningCount = 0;
  let reviewDueCount = 0;
  let scheduledCount = 0;
  let masteredCount = 0;
  let difficultCount = 0;

  for (const card of cards) {
    const st = srsMap[card.id];
    const bucket = getCardDueBucket(st, todayIso, nowMs);
    if (bucket === 'new') newCount += 1;
    else if (bucket === 'learning_due') learningCount += 1;
    else if (bucket === 'review_due') reviewDueCount += 1;
    else scheduledCount += 1;

    if (isCardMastered(st)) masteredCount += 1;
    if (
      st &&
      ((st.lapses || 0) > 0 ||
        st.lastRating === 'again' ||
        st.lastRating === 'hard' ||
        (st.easeFactor || DEFAULT_EASE_FACTOR) <= 2.15)
    ) {
      difficultCount += 1;
    }
  }

  return {
    total: cards.length,
    newCount,
    learningCount,
    reviewDueCount,
    dueTodayCount: learningCount + reviewDueCount,
    scheduledCount,
    masteredCount,
    difficultCount
  };
}
