// Persistência Offline-First de Flashcards & Repetição Espaçada (localStorage por perfil)
// Integrado automaticamente ao Backup JSON e à Sincronização Supabase via simuladosStore.js.

import { getLocalDateIso } from './dateUtils.js';

const APP_STATE_KEY = 'vertice_estudos_state_v1';
const FLASHCARDS_SRS_KEY = 'vertice_flashcards_srs_v1';
const FLASHCARDS_CUSTOM_KEY = 'vertice_flashcards_custom_v1';
const FLASHCARDS_PREFS_KEY = 'vertice_flashcards_prefs_v1';

function resolveProfile(profileOverride) {
  if (profileOverride && typeof profileOverride === 'string') {
    return profileOverride.trim().toLowerCase();
  }
  try {
    const raw = localStorage.getItem(APP_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.activeProfile === 'string' && parsed.activeProfile.trim()) {
        return parsed.activeProfile.trim().toLowerCase();
      }
    }
  } catch {
    // fallback silencioso
  }
  return 'lucas';
}

function readProfileJson(baseKey, profileOverride, fallbackValue) {
  const profile = resolveProfile(profileOverride);
  const scopedKey = `${baseKey}_${profile}`;
  try {
    const raw = localStorage.getItem(scopedKey);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      return parsed ?? fallbackValue;
    }
    return fallbackValue;
  } catch (err) {
    console.error(`Erro ao ler ${scopedKey}:`, err);
    return fallbackValue;
  }
}

function writeProfileJson(baseKey, value, profileOverride) {
  const profile = resolveProfile(profileOverride);
  const scopedKey = `${baseKey}_${profile}`;
  try {
    localStorage.setItem(scopedKey, JSON.stringify(value));
  } catch (err) {
    console.error(`Erro ao gravar ${scopedKey}:`, err);
  }
}

export function loadFlashcardsSrs(profileOverride) {
  const parsed = readProfileJson(FLASHCARDS_SRS_KEY, profileOverride, {});
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
}

export function saveFlashcardsSrs(srsMap, profileOverride) {
  const clean = srsMap && typeof srsMap === 'object' && !Array.isArray(srsMap) ? srsMap : {};
  writeProfileJson(FLASHCARDS_SRS_KEY, clean, profileOverride);
  return clean;
}

export function loadCustomFlashcards(profileOverride) {
  const parsed = readProfileJson(FLASHCARDS_CUSTOM_KEY, profileOverride, []);
  return Array.isArray(parsed) ? parsed : [];
}

export function saveCustomFlashcards(cards, profileOverride) {
  const clean = Array.isArray(cards) ? cards : [];
  writeProfileJson(FLASHCARDS_CUSTOM_KEY, clean, profileOverride);
  return clean;
}

export function loadFlashcardsPrefs(profileOverride) {
  const fallback = {
    dailyNewLimit: 20,
    dailyStats: {}
  };
  const parsed = readProfileJson(FLASHCARDS_PREFS_KEY, profileOverride, fallback);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return fallback;
  const limitNum = Number(parsed.dailyNewLimit);
  const dailyNewLimit =
    parsed.dailyNewLimit === 'all'
      ? 'all'
      : Number.isFinite(limitNum) && limitNum > 0
      ? limitNum
      : 20;
  return {
    dailyNewLimit,
    dailyStats:
      parsed.dailyStats && typeof parsed.dailyStats === 'object' && !Array.isArray(parsed.dailyStats)
        ? parsed.dailyStats
        : {}
  };
}

export function saveFlashcardsPrefs(prefs, profileOverride) {
  const clean = {
    dailyNewLimit: prefs?.dailyNewLimit === 'all' ? 'all' : Math.max(1, Number(prefs?.dailyNewLimit) || 20),
    dailyStats:
      prefs?.dailyStats && typeof prefs.dailyStats === 'object' && !Array.isArray(prefs.dailyStats)
        ? prefs.dailyStats
        : {}
  };
  writeProfileJson(FLASHCARDS_PREFS_KEY, clean, profileOverride);
  return clean;
}

export function recordDailyFlashcardReview(prefs, { wasNew, rating }, todayIso = getLocalDateIso()) {
  const prevStats = prefs?.dailyStats?.[todayIso] || { reviewed: 0, newStudied: 0, againCount: 0 };
  const nextDailyStats = {
    ...prefs?.dailyStats,
    [todayIso]: {
      reviewed: (prevStats.reviewed || 0) + 1,
      newStudied: (prevStats.newStudied || 0) + (wasNew ? 1 : 0),
      againCount: (prevStats.againCount || 0) + (rating === 'again' ? 1 : 0)
    }
  };
  return {
    ...(prefs || { dailyNewLimit: 20 }),
    dailyStats: nextDailyStats
  };
}

/**
 * Converte uma questão do banco de simulados em um Flashcard pronto para revisão espaçada,
 * mantendo o vínculo exato com a disciplina e tópico/subtópico do Edital.
 */
export function buildFlashcardFromQuestion(question, planId = 'plan_cmc_2026') {
  if (!question) return null;
  const options = Array.isArray(question.options) ? question.options : [];
  const answerIdx = Number(question.answer) || 0;
  const correctOption = options[answerIdx] || '';

  // Remove texto-base gigante de interpretação se ultrapassar ~520 chars para manter o card objetivo
  let rawStem = String(question.enunciado || '').trim();
  if (rawStem.length > 520) {
    const paragraphs = rawStem.split(/\n\n+/);
    if (paragraphs.length > 1) {
      const lastChunk = paragraphs[paragraphs.length - 1].trim();
      const firstHeader = paragraphs[0].slice(0, 140).trim();
      rawStem = `${firstHeader}...\n\n${lastChunk}`;
    } else {
      rawStem = `${rawStem.slice(0, 500).trim()}...`;
    }
  }

  const cleanExplanation = String(question.explanation || '')
    .replace(/^Gabarito(\s+Oficial(?:\s+Definitivo)?)?:?\s*[A-D]\.?\s*/i, '')
    .trim();

  const backParts = [];
  if (correctOption) {
    backParts.push(`Resposta correta: ${correctOption}`);
  }
  if (cleanExplanation) {
    backParts.push(cleanExplanation);
  }

  return {
    id: `fc_q_${question.id}`,
    planId,
    subjectId: question.subjectId || 'sub_cmc_esp',
    topicId: question.topicId || '',
    front: rawStem,
    back: backParts.join('\n\n') || 'Revise o gabarito comentado desta questão.',
    hint: question.topicTitle
      ? `Tema: ${question.topicCode ? `[${question.topicCode}] ` : ''}${question.topicTitle}`
      : '',
    tag: 'De Questão',
    sourceQuestionId: question.id,
    isCustom: true,
    createdAt: new Date().toISOString()
  };
}

/**
 * Adiciona uma questão como flashcard personalizado do perfil sem duplicar se já existir.
 */
export function upsertQuestionAsFlashcard(question, profileOverride, planId = 'plan_cmc_2026') {
  const card = buildFlashcardFromQuestion(question, planId);
  if (!card) return { added: false, card: null, cards: loadCustomFlashcards(profileOverride) };

  const current = loadCustomFlashcards(profileOverride);
  const exists = current.some(
    (c) => c.id === card.id || (c.sourceQuestionId && c.sourceQuestionId === question.id)
  );
  if (exists) {
    return { added: false, card, cards: current };
  }
  const next = [card, ...current];
  saveCustomFlashcards(next, profileOverride);
  return { added: true, card, cards: next };
}

export function exportProfileFlashcardsBundle(profileOverride) {
  return {
    srs: loadFlashcardsSrs(profileOverride),
    customCards: loadCustomFlashcards(profileOverride),
    prefs: loadFlashcardsPrefs(profileOverride)
  };
}

export function importProfileFlashcardsBundle(bundle, profileOverride) {
  if (!bundle || typeof bundle !== 'object') return;
  if (bundle.srs && typeof bundle.srs === 'object' && !Array.isArray(bundle.srs)) {
    saveFlashcardsSrs(bundle.srs, profileOverride);
  }
  if (Array.isArray(bundle.customCards)) {
    saveCustomFlashcards(bundle.customCards, profileOverride);
  }
  if (bundle.prefs && typeof bundle.prefs === 'object' && !Array.isArray(bundle.prefs)) {
    saveFlashcardsPrefs(bundle.prefs, profileOverride);
  }
}
