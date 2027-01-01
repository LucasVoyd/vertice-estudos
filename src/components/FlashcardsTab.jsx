import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  BookOpen,
  Brain,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  Eye,
  Filter,
  Flame,
  HelpCircle,
  Layers,
  Lightbulb,
  Play,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  Undo2,
  X
} from 'lucide-react';
import { OFFICIAL_CMC_FLASHCARDS } from '../data/flashcardsCmc2026';
import {
  ALL_SIMULADO_QUESTIONS,
  OFFICIAL_CMC_SUBJECTS
} from '../data/simulados/simuladosCmc2026';
import {
  DEFAULT_EASE_FACTOR,
  buildFlashcardStudyQueue,
  computeDeckStats,
  formatIntervalLabel,
  getCardDueBucket,
  isCardMastered,
  previewRatingIntervals,
  scheduleFlashcardReview
} from '../utils/flashcardsEngine';
import {
  loadCustomFlashcards,
  loadFlashcardsPrefs,
  loadFlashcardsSrs,
  recordDailyFlashcardReview,
  saveCustomFlashcards,
  saveFlashcardsPrefs,
  saveFlashcardsSrs,
  upsertQuestionAsFlashcard
} from '../utils/flashcardsStore';
import { getLocalDateIso } from '../utils/dateUtils';

const DAILY_LIMIT_OPTIONS = [
  { value: 10, label: '10 novos/dia' },
  { value: 20, label: '20 novos/dia' },
  { value: 30, label: '30 novos/dia' },
  { value: 50, label: '50 novos/dia' },
  { value: 'all', label: 'Sem limite' }
];

const RATING_CONFIG = [
  {
    key: 'again',
    shortcut: '1',
    label: 'Errei',
    subHint: 'Rever agora',
    btnClass:
      'bg-rose-500/15 hover:bg-rose-500/25 border-rose-500/50 text-rose-200 active:scale-[0.98]',
    badgeClass: 'text-rose-300'
  },
  {
    key: 'hard',
    shortcut: '2',
    label: 'Difícil',
    subHint: 'Curto prazo',
    btnClass:
      'bg-amber-500/15 hover:bg-amber-500/25 border-amber-500/50 text-amber-200 active:scale-[0.98]',
    badgeClass: 'text-amber-300'
  },
  {
    key: 'good',
    shortcut: '3',
    label: 'Bom',
    subHint: 'Ideal (SM-2)',
    btnClass:
      'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-500/50 text-emerald-200 active:scale-[0.98]',
    badgeClass: 'text-emerald-300'
  },
  {
    key: 'easy',
    shortcut: '4',
    label: 'Fácil',
    subHint: 'Salto maior',
    btnClass:
      'bg-cyan-500/15 hover:bg-cyan-500/25 border-cyan-500/50 text-cyan-200 active:scale-[0.98]',
    badgeClass: 'text-cyan-300'
  }
];

const STATUS_BADGE_MAP = {
  new: { label: 'Novo', cls: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' },
  learning_due: { label: 'Reaprendendo', cls: 'bg-rose-500/20 text-rose-300 border-rose-500/40' },
  review_due: { label: 'Revisão Hoje', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
  scheduled: { label: 'Agendado', cls: 'bg-slate-800 text-slate-300 border-slate-700' }
};

function getTopicCode(t) {
  return String(t?.code || t?.number || '').trim();
}

function getTopicLabel(t) {
  const raw = String(t?.label || t?.title || t?.name || '').trim();
  const code = getTopicCode(t);
  if (code && raw.startsWith(`${code}. `)) {
    return raw.slice(code.length + 2).trim();
  }
  return raw;
}

function formatTopicDisplay(t) {
  if (!t) return '';
  const code = getTopicCode(t);
  const label = getTopicLabel(t);
  if (code && label) return `[${code}] ${label}`;
  return label || code;
}

function buildTopicTreeHelpers(subjects) {
  const subjectById = new Map();
  const topicById = new Map();
  const descendantsByTopicId = new Map();

  for (const subj of subjects || []) {
    subjectById.set(subj.id, subj);
    const childrenMap = new Map();
    for (const t of subj.topics || []) {
      topicById.set(t.id, {
        ...t,
        code: getTopicCode(t),
        title: getTopicLabel(t),
        subjectId: subj.id,
        subjectName: subj.name,
        subjectColor: subj.color
      });
      if (t.parentId) {
        if (!childrenMap.has(t.parentId)) childrenMap.set(t.parentId, []);
        childrenMap.get(t.parentId).push(t.id);
      }
    }

    const collectDescendants = (tid, visited = new Set()) => {
      if (visited.has(tid)) return visited;
      visited.add(tid);
      const kids = childrenMap.get(tid) || [];
      for (const kid of kids) {
        collectDescendants(kid, visited);
      }
      return visited;
    };

    for (const t of subj.topics || []) {
      descendantsByTopicId.set(t.id, collectDescendants(t.id));
    }
  }

  return { subjectById, topicById, descendantsByTopicId };
}

function cardMatchesTopic(card, topicId, descendantsByTopicId) {
  if (!card || !topicId) return false;
  if (card.topicId === topicId) return true;
  const desc = descendantsByTopicId.get(topicId);
  if (desc && desc.has(card.topicId)) return true;
  if (card.topicId && card.topicId.startsWith(`${topicId}_`)) return true;
  return false;
}

function formatDueDateBr(dueDateIso, todayIso) {
  if (!dueDateIso) return 'Novo';
  if (dueDateIso <= todayIso) return 'Hoje';
  const [y, m, d] = dueDateIso.split('-');
  return `${d}/${m}/${y}`;
}

export default function FlashcardsTab({
  plan,
  activeProfile = 'lucas',
  questionHistory = {},
  onSaveStudySession,
  customCardsVersion = 0,
  onFlashcardsChanged
}) {
  const effectivePlanId = plan?.id || 'plan_cmc_2026';
  const isOfficialCmcPlan =
    effectivePlanId === 'plan_cmc_2026' ||
    (plan?.subjects || []).some((s) => String(s.id || '').startsWith('sub_cmc_'));

  const subjects = useMemo(() => {
    if (Array.isArray(plan?.subjects) && plan.subjects.length > 0) {
      return plan.subjects;
    }
    return OFFICIAL_CMC_SUBJECTS;
  }, [plan]);

  const { subjectById, topicById, descendantsByTopicId } = useMemo(
    () => buildTopicTreeHelpers(subjects),
    [subjects]
  );

  // Estado persistido por perfil
  const [srsMap, setSrsMap] = useState(() => loadFlashcardsSrs(activeProfile));
  const [customCards, setCustomCards] = useState(() => loadCustomFlashcards(activeProfile));
  const [prefs, setPrefs] = useState(() => loadFlashcardsPrefs(activeProfile));

  // Recarrega quando o perfil ou cards salvos externamente (Runner/Feed) mudarem
  useEffect(() => {
    setSrsMap(loadFlashcardsSrs(activeProfile));
    setCustomCards(loadCustomFlashcards(activeProfile));
    setPrefs(loadFlashcardsPrefs(activeProfile));
  }, [activeProfile, customCardsVersion]);

  // Navegação interna da aba Flashcards: 'decks' | 'study' | 'manage'
  const [viewMode, setViewMode] = useState('decks');

  // Filtros e seleção hierárquica na tela de baralhos
  const [expandedSubjects, setExpandedSubjects] = useState(() => ({}));
  const [selectedTopicIds, setSelectedTopicIds] = useState(() => []);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState(() => []);
  const [deckSearch, setDeckSearch] = useState('');
  const [feedbackToast, setFeedbackToast] = useState(null);

  // Filtros da visão Gerenciar Cards
  const [manageSearch, setManageSearch] = useState('');
  const [manageSubjectFilter, setManageSubjectFilter] = useState('all');
  const [manageOriginFilter, setManageOriginFilter] = useState('all'); // 'all' | 'official' | 'custom' | 'difficult'
  const [manageVisibleCount, setManageVisibleCount] = useState(40);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Modal de criar/editar flashcard
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingCardId, setEditingCardId] = useState(null);
  const [formSubjectId, setFormSubjectId] = useState('');
  const [formTopicId, setFormTopicId] = useState('');
  const [formFront, setFormFront] = useState('');
  const [formBack, setFormBack] = useState('');
  const [formHint, setFormHint] = useState('');
  const [formTag, setFormTag] = useState('Conceito');

  // Estado da Sessão de Estudo ativa
  const [session, setSession] = useState(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [sessionLoggedToHistory, setSessionLoggedToHistory] = useState(false);

  const todayIso = getLocalDateIso();
  const todayStats = prefs?.dailyStats?.[todayIso] || { reviewed: 0, newStudied: 0, againCount: 0 };

  const showToast = useCallback((message, tone = 'emerald') => {
    setFeedbackToast({ message, tone, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!feedbackToast) return undefined;
    const t = setTimeout(() => setFeedbackToast(null), 4000);
    return () => clearTimeout(t);
  }, [feedbackToast]);

  // Pool completo de flashcards do plano atual (Oficiais CMC 2026 + Personalizados do plano)
  const allPlanCards = useMemo(() => {
    const planCustom = customCards.filter((c) => !c.planId || c.planId === effectivePlanId);
    if (isOfficialCmcPlan) {
      return [...planCustom, ...OFFICIAL_CMC_FLASHCARDS];
    }
    return planCustom;
  }, [customCards, effectivePlanId, isOfficialCmcPlan]);

  // Estatísticas globais do plano
  const globalStats = useMemo(
    () => computeDeckStats(allPlanCards, srsMap, todayIso),
    [allPlanCards, srsMap, todayIso]
  );

  // Questões erradas no histórico ainda não convertidas em flashcard
  const wrongQuestionsToImport = useMemo(() => {
    if (!isOfficialCmcPlan) return [];
    const existingSourceIds = new Set(
      customCards.map((c) => c.sourceQuestionId).filter(Boolean)
    );
    const wrongIds = new Set(
      Object.entries(questionHistory || {})
        .filter(([, entry]) => entry && entry.lastResult === 'wrong')
        .map(([qId]) => qId)
    );
    if (wrongIds.size === 0) return [];
    return ALL_SIMULADO_QUESTIONS.filter(
      (q) => wrongIds.has(q.id) && !existingSourceIds.has(q.id)
    );
  }, [isOfficialCmcPlan, questionHistory, customCards]);

  // Cards correspondentes à seleção atual de checkboxes (se houver seleção)
  const selectedScopeCards = useMemo(() => {
    if (selectedSubjectIds.length === 0 && selectedTopicIds.length === 0) {
      return allPlanCards;
    }
    const subjSet = new Set(selectedSubjectIds);
    return allPlanCards.filter((card) => {
      if (subjSet.has(card.subjectId)) return true;
      return selectedTopicIds.some((tid) => cardMatchesTopic(card, tid, descendantsByTopicId));
    });
  }, [allPlanCards, selectedSubjectIds, selectedTopicIds, descendantsByTopicId]);

  const hasCustomSelection = selectedSubjectIds.length > 0 || selectedTopicIds.length > 0;

  const selectedScopeStats = useMemo(
    () => computeDeckStats(selectedScopeCards, srsMap, todayIso),
    [selectedScopeCards, srsMap, todayIso]
  );

  // Fila prevista para revisão SRS hoje dentro do escopo selecionado
  const selectedDueQueuePreview = useMemo(
    () =>
      buildFlashcardStudyQueue({
        cards: selectedScopeCards,
        srsMap,
        todayIso,
        dailyNewLimit: prefs.dailyNewLimit,
        newAlreadyStudiedToday: todayStats.newStudied || 0,
        practiceMode: 'srs'
      }),
    [selectedScopeCards, srsMap, todayIso, prefs.dailyNewLimit, todayStats.newStudied]
  );

  // Dados pré-computados por disciplina e por tópico/subtópico para a árvore estilo Anki
  const deckTree = useMemo(() => {
    const q = deckSearch.trim().toLowerCase();

    return subjects
      .map((subj) => {
        const subjCards = allPlanCards.filter((c) => c.subjectId === subj.id);
        const subjStats = computeDeckStats(subjCards, srsMap, todayIso);
        const subjNameMatches = q && String(subj.name || '').toLowerCase().includes(q);

        const topicRows = (subj.topics || [])
          .map((t) => {
            const normTopic = topicById.get(t.id) || {
              ...t,
              code: getTopicCode(t),
              title: getTopicLabel(t)
            };
            const tCards = subjCards.filter((c) => cardMatchesTopic(c, t.id, descendantsByTopicId));
            const tStats = computeDeckStats(tCards, srsMap, todayIso);
            const titleText = formatTopicDisplay(normTopic).toLowerCase();
            const matchesQuery =
              !q ||
              subjNameMatches ||
              titleText.includes(q) ||
              tCards.some(
                (c) =>
                  String(c.front || '').toLowerCase().includes(q) ||
                  String(c.tag || '').toLowerCase().includes(q)
              );
            return {
              topic: normTopic,
              cards: tCards,
              stats: tStats,
              matchesQuery
            };
          })
          .filter((row) => row.matchesQuery);

        const hasVisibleContent = !q || subjNameMatches || topicRows.length > 0;
        if (!hasVisibleContent) return null;

        return {
          subject: subj,
          cards: subjCards,
          stats: subjStats,
          topicRows
        };
      })
      .filter(Boolean);
  }, [subjects, allPlanCards, srsMap, todayIso, deckSearch, descendantsByTopicId, topicById]);

  // Iniciar sessão de estudo (Anki SRS, Prática Livre ou Só Difíceis)
  const startStudySession = useCallback(
    ({ title, cards, practiceMode = 'srs', updateSrsInCram = false, overrideNewLimit = null }) => {
      const nowMs = Date.now();
      const today = getLocalDateIso(new Date(nowMs));
      const curTodayStats = prefs?.dailyStats?.[today] || { reviewed: 0, newStudied: 0, againCount: 0 };

      const queue = buildFlashcardStudyQueue({
        cards,
        srsMap,
        todayIso: today,
        nowMs,
        dailyNewLimit: overrideNewLimit ?? prefs.dailyNewLimit,
        newAlreadyStudiedToday: overrideNewLimit ? 0 : curTodayStats.newStudied || 0,
        practiceMode
      });

      if (queue.length === 0) {
        if (practiceMode === 'srs' && cards.length > 0) {
          showToast(
            'Nenhuma revisão pendente ou cota de novos disponível neste recorte. Use "Prática Livre" para revisar mesmo assim.',
            'amber'
          );
        } else {
          showToast('Nenhum flashcard encontrado neste recorte.', 'amber');
        }
        return;
      }

      setSession({
        title,
        practiceMode,
        updateSrs: practiceMode !== 'cram_all' || updateSrsInCram,
        sourceCards: cards,
        queue,
        initialTotal: queue.length,
        reviewedCount: 0,
        againCount: 0,
        hardCount: 0,
        goodCount: 0,
        easyCount: 0,
        reviewedByCard: {}, // cardId -> { subjectId, topicId, lastRating }
        undoStack: [],
        startedAtMs: nowMs,
        completedAtMs: null
      });
      setIsFlipped(false);
      setShowHint(false);
      setSessionLoggedToHistory(false);
      setViewMode('study');
    },
    [prefs, srsMap, showToast]
  );

  // Avaliar o card atual com um dos 4 botões estilo Anki
  const handleRateCurrentCard = useCallback(
    (rating) => {
      if (!session || session.queue.length === 0) return;
      const currentCard = session.queue[0];
      const nowMs = Date.now();
      const today = getLocalDateIso(new Date(nowMs));

      const prevSrsEntry = srsMap[currentCard.id] || null;
      const wasNew = !prevSrsEntry || prevSrsEntry.status === 'new' || prevSrsEntry.totalReviews === 0;

      // Salva snapshot para Desfazer (Undo)
      const undoEntry = {
        cardId: currentCard.id,
        prevSrsEntry,
        prevPrefs: prefs,
        prevQueue: session.queue,
        prevCounts: {
          reviewedCount: session.reviewedCount,
          againCount: session.againCount,
          hardCount: session.hardCount,
          goodCount: session.goodCount,
          easyCount: session.easyCount,
          reviewedByCard: session.reviewedByCard
        }
      };

      if (session.updateSrs) {
        const { state: nextCardState } = scheduleFlashcardReview(
          prevSrsEntry || { cardId: currentCard.id },
          rating,
          nowMs
        );
        const nextSrsMap = {
          ...srsMap,
          [currentCard.id]: nextCardState
        };
        setSrsMap(nextSrsMap);
        saveFlashcardsSrs(nextSrsMap, activeProfile);

        const nextPrefs = recordDailyFlashcardReview(prefs, { wasNew, rating }, today);
        setPrefs(nextPrefs);
        saveFlashcardsPrefs(nextPrefs, activeProfile);
        if (onFlashcardsChanged) onFlashcardsChanged();
      }

      // Avança fila: se 'again', reinsere o card 2-3 posições adiante para fixação imediata na sessão
      const restQueue = session.queue.slice(1);
      let nextQueue = restQueue;
      if (rating === 'again') {
        const insertIdx = Math.min(2, restQueue.length);
        nextQueue = [
          ...restQueue.slice(0, insertIdx),
          currentCard,
          ...restQueue.slice(insertIdx)
        ];
      }

      const nextSession = {
        ...session,
        queue: nextQueue,
        reviewedCount: session.reviewedCount + 1,
        againCount: session.againCount + (rating === 'again' ? 1 : 0),
        hardCount: session.hardCount + (rating === 'hard' ? 1 : 0),
        goodCount: session.goodCount + (rating === 'good' ? 1 : 0),
        easyCount: session.easyCount + (rating === 'easy' ? 1 : 0),
        reviewedByCard: {
          ...session.reviewedByCard,
          [currentCard.id]: {
            subjectId: currentCard.subjectId,
            topicId: currentCard.topicId,
            lastRating: rating
          }
        },
        undoStack: [...session.undoStack.slice(-19), undoEntry],
        completedAtMs: nextQueue.length === 0 ? nowMs : null
      };

      setSession(nextSession);
      setIsFlipped(false);
      setShowHint(false);
    },
    [session, srsMap, prefs, activeProfile, onFlashcardsChanged]
  );

  // Desfazer última avaliação (Ctrl+Z / botão Desfazer)
  const handleUndoLastRating = useCallback(() => {
    if (!session || session.undoStack.length === 0) return;
    const last = session.undoStack[session.undoStack.length - 1];

    if (session.updateSrs) {
      const restoredSrs = { ...srsMap };
      if (last.prevSrsEntry) {
        restoredSrs[last.cardId] = last.prevSrsEntry;
      } else {
        delete restoredSrs[last.cardId];
      }
      setSrsMap(restoredSrs);
      saveFlashcardsSrs(restoredSrs, activeProfile);

      setPrefs(last.prevPrefs);
      saveFlashcardsPrefs(last.prevPrefs, activeProfile);
      if (onFlashcardsChanged) onFlashcardsChanged();
    }

    setSession({
      ...session,
      queue: last.prevQueue,
      ...last.prevCounts,
      undoStack: session.undoStack.slice(0, -1),
      completedAtMs: null
    });
    setIsFlipped(false);
    setShowHint(false);
  }, [session, srsMap, activeProfile, onFlashcardsChanged]);

  // Atalhos de teclado durante a sessão de estudo (estilo Anki desktop)
  useEffect(() => {
    if (viewMode !== 'study' || !session || session.queue.length === 0 || editorOpen) {
      return undefined;
    }

    const onKeyDown = (e) => {
      const tag = String(e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }

      if (e.code === 'Space' || e.key === 'Enter') {
        if (!isFlipped) {
          e.preventDefault();
          setIsFlipped(true);
        }
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        setShowHint((v) => !v);
      } else if ((e.key === 'z' || e.key === 'Z') && session.undoStack.length > 0) {
        e.preventDefault();
        handleUndoLastRating();
      } else if (isFlipped) {
        if (e.key === '1') {
          e.preventDefault();
          handleRateCurrentCard('again');
        } else if (e.key === '2') {
          e.preventDefault();
          handleRateCurrentCard('hard');
        } else if (e.key === '3') {
          e.preventDefault();
          handleRateCurrentCard('good');
        } else if (e.key === '4') {
          e.preventDefault();
          handleRateCurrentCard('easy');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, session, editorOpen, isFlipped, handleRateCurrentCard, handleUndoLastRating]);

  // Alterar limite diário de novos cards
  const handleChangeDailyNewLimit = (rawVal) => {
    const parsed = rawVal === 'all' ? 'all' : Math.max(1, Number(rawVal) || 20);
    const nextPrefs = { ...prefs, dailyNewLimit: parsed };
    setPrefs(nextPrefs);
    saveFlashcardsPrefs(nextPrefs, activeProfile);
    if (onFlashcardsChanged) onFlashcardsChanged();
  };

  // Importar todas as questões erradas em 1 clique
  const handleImportWrongQuestions = () => {
    if (wrongQuestionsToImport.length === 0) return;
    let addedCount = 0;
    let latestCards = customCards;
    for (const q of wrongQuestionsToImport) {
      const res = upsertQuestionAsFlashcard(q, activeProfile, effectivePlanId);
      if (res.added) addedCount += 1;
      latestCards = res.cards;
    }
    setCustomCards(latestCards);
    if (onFlashcardsChanged) onFlashcardsChanged();
    showToast(
      addedCount === 1
        ? '1 questão errada convertida em Flashcard no seu baralho!'
        : `${addedCount} questões erradas convertidas em Flashcards nos tópicos exatos do edital!`,
      'emerald'
    );
  };

  // Abrir modal de criar/editar flashcard
  const openCreateModal = (presetSubjectId = '', presetTopicId = '') => {
    const defaultSubj = presetSubjectId || subjects[0]?.id || '';
    const subjObj = subjectById.get(defaultSubj);
    const defaultTopic = presetTopicId || subjObj?.topics?.[0]?.id || '';
    setEditingCardId(null);
    setFormSubjectId(defaultSubj);
    setFormTopicId(defaultTopic);
    setFormFront('');
    setFormBack('');
    setFormHint('');
    setFormTag('Conceito');
    setEditorOpen(true);
  };

  const openEditModal = (card) => {
    setEditingCardId(card.id);
    setFormSubjectId(card.subjectId || subjects[0]?.id || '');
    setFormTopicId(card.topicId || '');
    setFormFront(card.front || '');
    setFormBack(card.back || '');
    setFormHint(card.hint || '');
    setFormTag(card.tag || 'Conceito');
    setEditorOpen(true);
  };

  const handleSaveCardForm = (e) => {
    e.preventDefault();
    const frontClean = formFront.trim();
    const backClean = formBack.trim();
    if (!frontClean || !backClean || !formSubjectId) return;

    if (editingCardId) {
      const next = customCards.map((c) =>
        c.id === editingCardId
          ? {
              ...c,
              subjectId: formSubjectId,
              topicId: formTopicId,
              front: frontClean,
              back: backClean,
              hint: formHint.trim(),
              tag: formTag.trim() || 'Personalizado',
              updatedAt: new Date().toISOString()
            }
          : c
      );
      setCustomCards(next);
      saveCustomFlashcards(next, activeProfile);
      showToast('Flashcard atualizado com sucesso!', 'emerald');
    } else {
      const newCard = {
        id: `fc_custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        planId: effectivePlanId,
        subjectId: formSubjectId,
        topicId: formTopicId,
        front: frontClean,
        back: backClean,
        hint: formHint.trim(),
        tag: formTag.trim() || 'Personalizado',
        isCustom: true,
        createdAt: new Date().toISOString()
      };
      const next = [newCard, ...customCards];
      setCustomCards(next);
      saveCustomFlashcards(next, activeProfile);
      showToast('Novo Flashcard adicionado ao tópico do edital!', 'emerald');
    }

    if (onFlashcardsChanged) onFlashcardsChanged();
    setEditorOpen(false);
  };

  const handleDeleteCustomCard = (cardId) => {
    const nextCards = customCards.filter((c) => c.id !== cardId);
    setCustomCards(nextCards);
    saveCustomFlashcards(nextCards, activeProfile);

    if (srsMap[cardId]) {
      const nextSrs = { ...srsMap };
      delete nextSrs[cardId];
      setSrsMap(nextSrs);
      saveFlashcardsSrs(nextSrs, activeProfile);
    }

    setConfirmDeleteId(null);
    if (onFlashcardsChanged) onFlashcardsChanged();
    showToast('Flashcard removido.', 'amber');
  };

  const handleResetCardSrs = (cardId) => {
    if (!srsMap[cardId]) return;
    const nextSrs = { ...srsMap };
    delete nextSrs[cardId];
    setSrsMap(nextSrs);
    saveFlashcardsSrs(nextSrs, activeProfile);
    if (onFlashcardsChanged) onFlashcardsChanged();
    showToast('Agendamento do card reiniciado para "Novo".', 'cyan');
  };

  // Registrar sessão concluída no Histórico Geral de Estudos
  const handleLogSessionToStudyHistory = () => {
    if (!session || !onSaveStudySession || sessionLoggedToHistory) return;
    const elapsedMinutes = Math.max(
      1,
      Math.round(((session.completedAtMs || Date.now()) - session.startedAtMs) / 60000)
    );

    const bySubject = new Map();
    for (const item of Object.values(session.reviewedByCard || {})) {
      if (!item.subjectId) continue;
      if (!bySubject.has(item.subjectId)) {
        bySubject.set(item.subjectId, {
          cards: 0,
          hits: 0,
          misses: 0,
          topicBreakdown: {},
          topicIds: new Set()
        });
      }
      const bucket = bySubject.get(item.subjectId);
      bucket.cards += 1;
      const isHit = item.lastRating !== 'again';
      if (isHit) bucket.hits += 1;
      else bucket.misses += 1;
      if (item.topicId) {
        bucket.topicIds.add(item.topicId);
        if (!bucket.topicBreakdown[item.topicId]) {
          bucket.topicBreakdown[item.topicId] = { hits: 0, misses: 0 };
        }
        if (isHit) bucket.topicBreakdown[item.topicId].hits += 1;
        else bucket.topicBreakdown[item.topicId].misses += 1;
      }
    }

    const totalUnique = Math.max(1, Object.keys(session.reviewedByCard || {}).length);

    for (const [subjId, info] of bySubject.entries()) {
      const subjObj = subjectById.get(subjId);
      const tIds = Array.from(info.topicIds);
      const tNames = tIds.map((tid) => topicById.get(tid)?.title || 'Tópico');
      const mins = Math.max(1, Math.round((elapsedMinutes * info.cards) / totalUnique));

      onSaveStudySession({
        subjectId: subjId,
        subjectName: subjObj?.name || 'Disciplina',
        topicId: tIds[0] || '',
        topicName: tNames[0] || 'Flashcards',
        topicIds: tIds,
        topicNames: tNames,
        topicBreakdown: info.topicBreakdown,
        category: 'Revisão',
        durationMinutes: mins,
        questionsHit: info.hits,
        questionsMiss: info.misses,
        date: getLocalDateIso(),
        notes: `Sessão de Flashcards (${session.title}) — ${info.cards} cards revisados no SRS estilo Anki.`,
        addToPlanning: false,
        scheduleReviews: false
      });
    }

    setSessionLoggedToHistory(true);
    showToast('Sessão de Flashcards registrada no seu Histórico de Estudos!', 'emerald');
  };

  // Toggle seleção de disciplina / tópico
  const toggleSelectSubject = (subjectId) => {
    setSelectedSubjectIds((prev) =>
      prev.includes(subjectId) ? prev.filter((id) => id !== subjectId) : [...prev, subjectId]
    );
  };

  const toggleSelectTopic = (topicId) => {
    setSelectedTopicIds((prev) =>
      prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId]
    );
  };

  const toggleExpandSubject = (subjectId) => {
    setExpandedSubjects((prev) => ({ ...prev, [subjectId]: !prev[subjectId] }));
  };

  // Lista filtrada para o Gerenciador de Cards
  const filteredManageCards = useMemo(() => {
    const q = manageSearch.trim().toLowerCase();
    return allPlanCards.filter((c) => {
      if (manageSubjectFilter !== 'all' && c.subjectId !== manageSubjectFilter) return false;
      if (manageOriginFilter === 'official' && c.isCustom) return false;
      if (manageOriginFilter === 'custom' && !c.isCustom) return false;
      if (manageOriginFilter === 'difficult') {
        const st = srsMap[c.id];
        const isDiff =
          st &&
          ((st.lapses || 0) > 0 ||
            st.lastRating === 'again' ||
            st.lastRating === 'hard' ||
            (st.easeFactor || DEFAULT_EASE_FACTOR) <= 2.15);
        if (!isDiff) return false;
      }
      if (!q) return true;
      const tMeta = topicById.get(c.topicId);
      return (
        String(c.front || '').toLowerCase().includes(q) ||
        String(c.back || '').toLowerCase().includes(q) ||
        String(c.hint || '').toLowerCase().includes(q) ||
        String(c.tag || '').toLowerCase().includes(q) ||
        String(tMeta?.title || '').toLowerCase().includes(q) ||
        String(tMeta?.code || '').toLowerCase().includes(q)
      );
    });
  }, [allPlanCards, manageSearch, manageSubjectFilter, manageOriginFilter, srsMap, topicById]);

  // Modal de criação/edição de flashcard (renderizado acima de qualquer visão)
  const formTopicsForSubject = useMemo(() => {
    const subj = subjectById.get(formSubjectId);
    return subj?.topics || [];
  }, [subjectById, formSubjectId]);

  const editorModal = editorOpen && (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-xl bg-[#1e2235] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-4 py-3.5 bg-[#161a2b] border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-black text-white">
              {editingCardId ? 'Editar Flashcard' : 'Criar Novo Flashcard'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setEditorOpen(false)}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
            aria-label="Fechar modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSaveCardForm} className="p-4 space-y-3.5 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                Disciplina do Edital
              </label>
              <select
                value={formSubjectId}
                onChange={(e) => {
                  const nextSubj = e.target.value;
                  setFormSubjectId(nextSubj);
                  const firstTopic = subjectById.get(nextSubj)?.topics?.[0]?.id || '';
                  setFormTopicId(firstTopic);
                }}
                required
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-400"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                Tópico / Subtópico do Edital
              </label>
              <select
                value={formTopicId}
                onChange={(e) => setFormTopicId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-400"
              >
                <option value="">Geral da disciplina</option>
                {formTopicsForSubject.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.depth > 0 ? '↳ ' : ''}
                    {formatTopicDisplay(t)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
              Frente do Cartão (Pergunta / Conceito-Chave)
            </label>
            <textarea
              value={formFront}
              onChange={(e) => setFormFront(e.target.value)}
              rows={3}
              required
              placeholder="Ex.: Quais são os 5 requisitos (elementos) do ato administrativo e quais deles são sempre vinculados?"
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
              Verso do Cartão (Resposta Objetiva / Bisu)
            </label>
            <textarea
              value={formBack}
              onChange={(e) => setFormBack(e.target.value)}
              rows={4}
              required
              placeholder="Ex.: CO-FI-FO-M-O (Competência, Finalidade, Forma, Motivo e Objeto). Competência, Finalidade e Forma são vinculados; Motivo e Objeto formam o mérito administrativo."
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                Dica Opcional (Estilo NotebookLM — antes de virar)
              </label>
              <input
                type="text"
                value={formHint}
                onChange={(e) => setFormHint(e.target.value)}
                placeholder="Ex.: Lembre do mnemônico CO-FI-FO-M-O..."
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                Etiqueta / Tag
              </label>
              <input
                type="text"
                value={formTag}
                onChange={(e) => setFormTag(e.target.value)}
                placeholder="Lei Seca, Pegadinha..."
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-500/20"
            >
              <Save className="w-3.5 h-3.5" />
              {editingCardId ? 'Salvar Alterações' : 'Criar Flashcard'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  // ============================================================================
  // VISÃO 1: SESSÃO DE ESTUDO ATIVA (CARD INTERATIVO ANKI + NOTEBOOKLM)
  // ============================================================================
  if (viewMode === 'study' && session) {
    const isFinished = session.queue.length === 0;
    const currentCard = session.queue[0] || null;
    const currentSrs = currentCard ? srsMap[currentCard.id] : null;
    const currentBucket = currentCard ? getCardDueBucket(currentSrs, todayIso) : 'new';
    const currentSubj = currentCard ? subjectById.get(currentCard.subjectId) : null;
    const currentTopic = currentCard ? topicById.get(currentCard.topicId) : null;
    const ratingPreviews = currentCard ? previewRatingIntervals(currentSrs) : {};

    // Contadores ao vivo da fila restante (estilo Anki: Novos / Reaprendendo / Revisão)
    const remainingStats = computeDeckStats(session.queue, srsMap, todayIso);
    const completedUnique = Object.keys(session.reviewedByCard || {}).length;
    const progressPct = Math.min(
      100,
      Math.round((completedUnique / Math.max(1, session.initialTotal)) * 100)
    );

    if (isFinished) {
      const totalRatings = Math.max(1, session.reviewedCount);
      const retentionPct = Math.round(
        ((session.goodCount + session.easyCount + session.hardCount) / totalRatings) * 100
      );
      const elapsedMin = Math.max(
        1,
        Math.round(((session.completedAtMs || Date.now()) - session.startedAtMs) / 60000)
      );

      return (
        <div className="space-y-4">
          {editorModal}
          <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-emerald-950/60 via-[#252a41] to-[#1e2235] border border-emerald-500/40 shadow-2xl text-center space-y-5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-400/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
                Revisão Espaçada Concluída
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                Parabéns! Fila finalizada
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                {session.title} • {session.updateSrs ? 'Próximas revisões agendadas automaticamente (SM-2).' : 'Modo Prática Livre (agenda SRS preservada).'}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-2xl mx-auto">
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <p className="text-[10px] font-bold uppercase text-slate-400">Avaliações</p>
                <p className="text-lg font-black text-white">{session.reviewedCount}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <p className="text-[10px] font-bold uppercase text-slate-400">Retenção</p>
                <p className="text-lg font-black text-emerald-400">{retentionPct}%</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <p className="text-[10px] font-bold uppercase text-slate-400">Errei / Revi</p>
                <p className="text-lg font-black text-rose-300">{session.againCount}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <p className="text-[10px] font-bold uppercase text-slate-400">Duração</p>
                <p className="text-lg font-black text-cyan-300">{elapsedMin} min</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              {onSaveStudySession && (
                <button
                  type="button"
                  disabled={sessionLoggedToHistory}
                  onClick={handleLogSessionToStudyHistory}
                  className={`px-4 py-2.5 rounded-xl font-black text-xs flex items-center gap-1.5 transition-all ${
                    sessionLoggedToHistory
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 shadow-lg shadow-emerald-500/20'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  {sessionLoggedToHistory
                    ? 'Registrado no Histórico de Estudos'
                    : 'Registrar Revisão no Histórico de Estudos'}
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  startStudySession({
                    title: `${session.title} (+10 Novos)`,
                    cards: session.sourceCards,
                    practiceMode: 'srs',
                    overrideNewLimit: 10
                  })
                }
                className="px-4 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-200 font-extrabold text-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Estudar +10 Novos
              </button>

              <button
                type="button"
                onClick={() => {
                  setSession(null);
                  setViewMode('decks');
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs flex items-center gap-1.5"
              >
                <ChevronLeft className="w-4 h-4" />
                Voltar aos Baralhos
              </button>
            </div>
          </div>
        </div>
      );
    }

    const statusMeta = STATUS_BADGE_MAP[currentBucket] || STATUS_BADGE_MAP.new;

    return (
      <div className="space-y-4">
        {editorModal}

        {/* Cabeçalho da Sessão */}
        <div className="p-3.5 rounded-2xl bg-[#191d30] border border-slate-700/80 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => {
                  setSession(null);
                  setViewMode('decks');
                }}
                className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1 border border-slate-700 shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
                Baralhos
              </button>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-black text-white truncate">{session.title}</p>
                <p className="text-[11px] text-slate-400">
                  {session.updateSrs
                    ? 'Revisão Automática Anki (SM-2 ativa)'
                    : 'Modo Prática Livre (não altera agenda SRS)'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {session.undoStack.length > 0 && (
                <button
                  type="button"
                  onClick={handleUndoLastRating}
                  title="Desfazer última avaliação (tecla Z)"
                  className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  Desfazer
                </button>
              )}
              {session.practiceMode === 'cram_all' && (
                <button
                  type="button"
                  onClick={() =>
                    setSession((prev) => (prev ? { ...prev, updateSrs: !prev.updateSrs } : prev))
                  }
                  className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold ${
                    session.updateSrs
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  {session.updateSrs ? 'SRS: Atualizando' : 'SRS: Pausado'}
                </button>
              )}
            </div>
          </div>

          {/* Barra de Progresso + Contadores Anki da Fila */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
              <div className="flex items-center gap-2.5">
                <span className="text-cyan-300">Novos: {remainingStats.newCount}</span>
                <span className="text-rose-300">Reaprendendo: {remainingStats.learningCount}</span>
                <span className="text-emerald-300">Revisão: {remainingStats.reviewDueCount}</span>
              </div>
              <span className="text-slate-400">
                Restam <strong className="text-white">{session.queue.length}</strong> • {progressPct}%
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-300"
                style={{ width: `${Math.max(4, progressPct)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Cartão Interativo Principal (Estilo NotebookLM + Anki) */}
        <div className="rounded-3xl bg-gradient-to-b from-[#262c44] to-[#1e2337] border border-slate-700/90 shadow-2xl overflow-hidden">
          {/* Metadados do Edital no topo do Cartão */}
          <div className="px-4 sm:px-6 py-3 bg-slate-950/50 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: currentSubj?.color || '#34d399' }}
              />
              <span className="text-xs font-extrabold text-white truncate">
                {currentSubj?.name || 'Disciplina'}
              </span>
              {currentTopic && (
                <span className="text-xs text-slate-300 truncate">
                  › {currentTopic.code ? `[${currentTopic.code}] ` : ''}
                  {currentTopic.title}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className={`px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${statusMeta.cls}`}>
                {statusMeta.label}
              </span>
              {currentCard.tag && (
                <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-[10px] font-bold text-slate-300">
                  {currentCard.tag}
                </span>
              )}
            </div>
          </div>

          {/* Corpo do Cartão — Frente (clicável para virar) */}
          <div
            onClick={() => {
              if (!isFlipped) setIsFlipped(true);
            }}
            className={`p-5 sm:p-8 space-y-5 ${!isFlipped ? 'cursor-pointer hover:bg-white/[0.015]' : ''} transition-colors`}
          >
            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400">
                Pergunta / Estímulo Ativo
              </span>
              <p className="text-base sm:text-xl font-bold text-white leading-relaxed whitespace-pre-line">
                {currentCard.front}
              </p>
            </div>

            {/* Dica Estilo NotebookLM (Opcional antes de virar) */}
            {currentCard.hint && !isFlipped && (
              <div onClick={(e) => e.stopPropagation()}>
                {!showHint ? (
                  <button
                    type="button"
                    onClick={() => setShowHint(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold transition-colors"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    Ver Dica (H)
                  </button>
                ) : (
                  <div className="p-3.5 rounded-xl bg-amber-950/35 border border-amber-500/35 text-xs sm:text-sm text-amber-100 flex items-start gap-2.5">
                    <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-extrabold text-amber-300 block text-[11px] uppercase mb-0.5">
                        Dica de Memorização
                      </span>
                      <span>{currentCard.hint}</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Verso do Cartão (Resposta + Explicação) */}
            {isFlipped ? (
              <div className="pt-5 border-t border-slate-700/80 space-y-4">
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                    Resposta & Fundamentação
                  </span>
                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/75 border border-emerald-500/30 text-sm sm:text-base text-slate-100 leading-relaxed whitespace-pre-line">
                    {currentCard.back}
                  </div>
                </div>

                {currentCard.hint && (
                  <div className="p-3 rounded-xl bg-amber-950/25 border border-amber-500/25 text-xs text-amber-200 flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-amber-300">Bisu / Dica:</strong> {currentCard.hint}
                    </span>
                  </div>
                )}

                {/* Metadados SRS discretos */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pt-1">
                  <span>
                    Revisões: <strong className="text-slate-200">{currentSrs?.totalReviews || 0}</strong> •
                    Facilidade (EF):{' '}
                    <strong className="text-slate-200">
                      {(currentSrs?.easeFactor || DEFAULT_EASE_FACTOR).toFixed(2)}
                    </strong>
                    {(currentSrs?.lapses || 0) > 0 ? (
                      <>
                        {' '}• Lapsos: <strong className="text-rose-300">{currentSrs.lapses}</strong>
                      </>
                    ) : null}
                  </span>
                  {currentCard.isCustom && (
                    <button
                      type="button"
                      onClick={() => openEditModal(currentCard)}
                      className="text-cyan-300 hover:text-cyan-200 font-bold inline-flex items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Editar card
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="pt-4">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsFlipped(true);
                  }}
                  className="w-full py-3.5 px-5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
                >
                  <Eye className="w-4 h-4" />
                  Mostrar Resposta (Espaço)
                </button>
              </div>
            )}
          </div>

          {/* Botões de Avaliação Estilo Anki (visíveis após virar) */}
          {isFlipped && (
            <div className="px-4 sm:px-6 pb-5 pt-2 bg-slate-950/40 border-t border-slate-800 space-y-2">
              <p className="text-[11px] font-bold text-slate-400 text-center">
                Quão bem você lembrou? O algoritmo SM-2 agenda automaticamente a próxima revisão:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {RATING_CONFIG.map((cfg) => (
                  <button
                    key={cfg.key}
                    type="button"
                    onClick={() => handleRateCurrentCard(cfg.key)}
                    className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-0.5 ${cfg.btnClass}`}
                  >
                    <span className="text-[10px] font-mono opacity-75">[{cfg.shortcut}]</span>
                    <span className="text-sm font-black">{cfg.label}</span>
                    <span className={`text-xs font-extrabold ${cfg.badgeClass}`}>
                      {session.updateSrs ? ratingPreviews[cfg.key] : cfg.subHint}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // VISÃO 2 & 3: PAINEL DE BARALHOS DO EDITAL (ANKI DECKS) + GERENCIAR CARDS
  // ============================================================================
  return (
    <div className="space-y-4">
      {editorModal}

      {/* Toast de Feedback */}
      {feedbackToast && (
        <div
          className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 ${
            feedbackToast.tone === 'amber'
              ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
              : feedbackToast.tone === 'cyan'
              ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-200'
              : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
          }`}
        >
          <span>{feedbackToast.message}</span>
          <button
            type="button"
            onClick={() => setFeedbackToast(null)}
            className="opacity-70 hover:opacity-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Cabeçalho Explicativo + KPIs Estilo Anki */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#252a41] border border-slate-700/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Repetição Espaçada (SM-2 Anki)
              </span>
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                100% Alinhado ao Edital
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
              <Brain className="w-5 h-5 text-emerald-400 shrink-0" />
              Flashcards Inteligentes por Tópico & Subtópico
            </h2>
            <p className="text-xs text-slate-300">
              Revise conceitos-chave, prazos e pegadinhas com agendamento automático baseado na sua
              dificuldade (<strong>Errei</strong>, <strong>Difícil</strong>, <strong>Bom</strong>,{' '}
              <strong>Fácil</strong>). Funciona 100% offline.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openCreateModal()}
              className="px-3.5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-500/20"
            >
              <Plus className="w-4 h-4" />
              Novo Flashcard
            </button>
          </div>
        </div>

        {/* 4 Mini-Métricas Anki */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <p className="text-[10px] font-bold uppercase text-slate-400">Para Revisar Hoje</p>
            <p className="text-lg font-black text-emerald-400">{globalStats.dueTodayCount}</p>
            <p className="text-[11px] text-slate-400">
              {globalStats.learningCount} reaprend. • {globalStats.reviewDueCount} vencidos
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <p className="text-[10px] font-bold uppercase text-slate-400">Cards Novos</p>
            <p className="text-lg font-black text-cyan-300">{globalStats.newCount}</p>
            <p className="text-[11px] text-slate-400">
              de {globalStats.total} no baralho
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <p className="text-[10px] font-bold uppercase text-slate-400">Dominados (≥ 21d)</p>
            <p className="text-lg font-black text-purple-300">{globalStats.masteredCount}</p>
            <p className="text-[11px] text-slate-400">
              {globalStats.scheduledCount} agendados futuros
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <p className="text-[10px] font-bold uppercase text-slate-400">Revisados Hoje</p>
            <p className="text-lg font-black text-amber-300">{todayStats.reviewed || 0}</p>
            <p className="text-[11px] text-slate-400">
              {todayStats.newStudied || 0} novos hoje
            </p>
          </div>
        </div>

        {/* Barra de Ações Principais + Limite Diário + Sub-navegação */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                startStudySession({
                  title: hasCustomSelection
                    ? 'Revisão do Dia (Recorte Selecionado)'
                    : 'Revisão do Dia — Edital Completo',
                  cards: selectedScopeCards,
                  practiceMode: 'srs'
                })
              }
              className="px-4 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-500/20"
            >
              <Play className="w-4 h-4 fill-current" />
              {hasCustomSelection
                ? `Estudar Selecionados (${selectedDueQueuePreview.length})`
                : `Estudar Revisão do Dia (${selectedDueQueuePreview.length})`}
            </button>

            <button
              type="button"
              onClick={() =>
                startStudySession({
                  title: hasCustomSelection
                    ? 'Prática Livre (Recorte Selecionado)'
                    : 'Prática Livre — Todos os Flashcards',
                  cards: selectedScopeCards,
                  practiceMode: 'cram_all',
                  updateSrsInCram: false
                })
              }
              className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5"
            >
              <Layers className="w-3.5 h-3.5 text-cyan-300" />
              Prática Livre ({selectedScopeStats.total})
            </button>

            {selectedScopeStats.difficultCount > 0 && (
              <button
                type="button"
                onClick={() =>
                  startStudySession({
                    title: 'Revisão Focada — Cards Difíceis / Errados',
                    cards: selectedScopeCards,
                    practiceMode: 'difficult_only'
                  })
                }
                className="px-3.5 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-200 font-extrabold text-xs flex items-center gap-1.5"
              >
                <Flame className="w-3.5 h-3.5 text-rose-400" />
                Só Difíceis ({selectedScopeStats.difficultCount})
              </button>
            )}

            {wrongQuestionsToImport.length > 0 && (
              <button
                type="button"
                onClick={handleImportWrongQuestions}
                className="px-3.5 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-200 font-extrabold text-xs flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Importar Erros das Questões ({wrongQuestionsToImport.length}q)
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={String(prefs.dailyNewLimit)}
              onChange={(e) => handleChangeDailyNewLimit(e.target.value)}
              title="Limite diário de flashcards novos (estilo Anki)"
              className="px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200 focus:outline-none focus:border-emerald-400"
            >
              {DAILY_LIMIT_OPTIONS.map((opt) => (
                <option key={String(opt.value)} value={String(opt.value)}>
                  {opt.label}
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-xl bg-slate-900 border border-slate-800 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('decks')}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors ${
                  viewMode === 'decks'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Baralhos do Edital
              </button>
              <button
                type="button"
                onClick={() => setViewMode('manage')}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors ${
                  viewMode === 'manage'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Gerenciar ({allPlanCards.length})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* VISÃO 2: ÁRVORE DE BARALHOS DO EDITAL (DISCIPLINA → TÓPICO → SUBTÓP.) */}
      {/* ==================================================================== */}
      {viewMode === 'decks' && (
        <div className="space-y-3">
          {/* Busca + Indicador de Seleção Múltipla */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={deckSearch}
                onChange={(e) => setDeckSearch(e.target.value)}
                placeholder="Filtrar disciplina, tópico ou subtópico do edital..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#252a41] border border-slate-700/80 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
              />
            </div>

            {hasCustomSelection && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-xs text-cyan-200 font-bold">
                <span>
                  Filtro ativo: {selectedSubjectIds.length} disc. • {selectedTopicIds.length} tóp. (
                  {selectedScopeStats.total} cards)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubjectIds([]);
                    setSelectedTopicIds([]);
                  }}
                  className="text-cyan-300 hover:text-white underline"
                >
                  Limpar
                </button>
              </div>
            )}
          </div>

          {/* Lista de Disciplinas Expansíveis */}
          {deckTree.length === 0 ? (
            <div className="p-6 rounded-2xl bg-[#252a41] border border-slate-800 text-center space-y-2">
              <HelpCircle className="w-6 h-6 text-slate-400 mx-auto" />
              <p className="text-sm font-bold text-slate-200">
                Nenhum tópico ou disciplina encontrado para "{deckSearch}".
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {deckTree.map(({ subject, cards, stats, topicRows }) => {
                const isExpanded = Boolean(expandedSubjects[subject.id]) || Boolean(deckSearch.trim());
                const isSubjChecked = selectedSubjectIds.includes(subject.id);

                return (
                  <div
                    key={subject.id}
                    className="rounded-2xl bg-[#252a41] border border-slate-700/80 overflow-hidden"
                  >
                    {/* Cabeçalho da Disciplina */}
                    <div className="p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <input
                          type="checkbox"
                          checked={isSubjChecked}
                          onChange={() => toggleSelectSubject(subject.id)}
                          aria-label={`Selecionar ${subject.name}`}
                          className="w-4 h-4 rounded accent-emerald-400 cursor-pointer shrink-0"
                        />
                        <button
                          type="button"
                          onClick={() => toggleExpandSubject(subject.id)}
                          className="flex items-center gap-2 min-w-0 flex-1 text-left"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                          )}
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: subject.color || '#34d399' }}
                          />
                          <div className="min-w-0">
                            <h3 className="text-xs sm:text-sm font-black text-white truncate">
                              {subject.name}
                            </h3>
                            <p className="text-[11px] text-slate-400">
                              {topicRows.length} tópicos/subtópicos • {stats.total} flashcards
                            </p>
                          </div>
                        </button>
                      </div>

                      {/* Contadores Estilo Anki + Ação Estudar */}
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="hidden xs:flex items-center gap-1.5 text-[11px] font-extrabold">
                          <span
                            title="Cards novos"
                            className="px-2 py-0.5 rounded-lg bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                          >
                            {stats.newCount} novos
                          </span>
                          <span
                            title="Revisões para hoje"
                            className={`px-2 py-0.5 rounded-lg border ${
                              stats.dueTodayCount > 0
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                : 'bg-slate-900 text-slate-400 border-slate-800'
                            }`}
                          >
                            {stats.dueTodayCount} hoje
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => openCreateModal(subject.id)}
                          title={`Adicionar flashcard em ${subject.name}`}
                          className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-emerald-300"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          disabled={cards.length === 0}
                          onClick={() =>
                            startStudySession({
                              title: subject.name,
                              cards,
                              practiceMode: 'srs'
                            })
                          }
                          className="px-3 py-1.5 rounded-xl bg-emerald-400/15 hover:bg-emerald-400 hover:text-slate-950 disabled:opacity-40 border border-emerald-400/40 text-emerald-300 font-extrabold text-xs flex items-center gap-1 transition-colors"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          Estudar
                        </button>
                      </div>
                    </div>

                    {/* Sub-baralhos: Tópicos e Subtópicos do Edital */}
                    {isExpanded && (
                      <div className="border-t border-slate-800 bg-slate-950/35 divide-y divide-slate-800/70">
                        {topicRows.map(({ topic, cards: tCards, stats: tStats }) => {
                          const isChild = (topic.depth || 0) > 0;
                          const isTopicChecked =
                            isSubjChecked || selectedTopicIds.includes(topic.id);

                          return (
                            <div
                              key={topic.id}
                              className={`py-2.5 pr-3.5 flex items-center justify-between gap-2 hover:bg-slate-900/50 transition-colors ${
                                isChild ? 'pl-8 sm:pl-11' : 'pl-4 sm:pl-5'
                              }`}
                            >
                              <div className="flex items-start sm:items-center gap-2 min-w-0 flex-1">
                                <input
                                  type="checkbox"
                                  checked={isTopicChecked}
                                  disabled={isSubjChecked}
                                  onChange={() => toggleSelectTopic(topic.id)}
                                  aria-label={`Selecionar tópico ${topic.title}`}
                                  className="w-3.5 h-3.5 mt-0.5 sm:mt-0 rounded accent-cyan-400 cursor-pointer shrink-0 disabled:opacity-50"
                                />
                                <div className="min-w-0">
                                  <p
                                    className={`text-xs leading-snug ${
                                      isChild
                                        ? 'text-slate-300 font-medium'
                                        : 'text-slate-100 font-bold'
                                    }`}
                                  >
                                    {topic.code ? (
                                      <span className="text-cyan-400 font-mono mr-1.5">
                                        {topic.code}
                                      </span>
                                    ) : null}
                                    {topic.title}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <span
                                  title="Novos"
                                  className="px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300 text-[10px] font-extrabold min-w-[24px] text-center"
                                >
                                  {tStats.newCount}
                                </span>
                                <span
                                  title="Revisão hoje"
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold min-w-[24px] text-center ${
                                    tStats.dueTodayCount > 0
                                      ? 'bg-emerald-500/20 text-emerald-300'
                                      : 'bg-slate-900 text-slate-500'
                                  }`}
                                >
                                  {tStats.dueTodayCount}
                                </span>
                                <span
                                  title="Total de flashcards neste tópico"
                                  className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 text-[10px] font-bold"
                                >
                                  {tStats.total}c
                                </span>

                                <button
                                  type="button"
                                  onClick={() => openCreateModal(subject.id, topic.id)}
                                  title="Criar flashcard neste tópico"
                                  className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-emerald-300"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>

                                <button
                                  type="button"
                                  disabled={tCards.length === 0}
                                  onClick={() =>
                                    startStudySession({
                                      title: `${topic.code ? `[${topic.code}] ` : ''}${topic.title}`,
                                      cards: tCards,
                                      practiceMode:
                                        tStats.dueTodayCount === 0 && tStats.newCount === 0
                                          ? 'cram_all'
                                          : 'srs'
                                    })
                                  }
                                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-emerald-400 hover:text-slate-950 disabled:opacity-35 text-slate-200 font-bold text-[11px] transition-colors"
                                >
                                  Estudar
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Legenda rápida das colunas numéricas */}
          <div className="px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded bg-cyan-500/40 inline-block" />
                Azul = Cards Novos
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded bg-emerald-500/50 inline-block" />
                Verde = Revisão Agendada para Hoje
              </span>
            </div>
            <span>Atalhos no estudo: Espaço (virar) • 1–4 (avaliar) • H (dica) • Z (desfazer)</span>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* VISÃO 3: GERENCIADOR & BUSCA DE FLASHCARDS                           */}
      {/* ==================================================================== */}
      {viewMode === 'manage' && (
        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-[#252a41] border border-slate-700/80 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={manageSearch}
                onChange={(e) => setManageSearch(e.target.value)}
                placeholder="Buscar pergunta, resposta ou subtópico..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <select
              value={manageSubjectFilter}
              onChange={(e) => setManageSubjectFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="all">Todas as Disciplinas ({allPlanCards.length})</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <select
                value={manageOriginFilter}
                onChange={(e) => setManageOriginFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="all">Origem: Todos os Cards</option>
                <option value="official">Baralho Oficial do Edital</option>
                <option value="custom">Meus Cards / Salvos de Questões</option>
                <option value="difficult">Apenas Difíceis / Com Lapsos</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span>
              Exibindo{' '}
              <strong className="text-white">
                {Math.min(filteredManageCards.length, manageVisibleCount)}
              </strong>{' '}
              de <strong className="text-white">{filteredManageCards.length}</strong> flashcards
            </span>
            {filteredManageCards.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  startStudySession({
                    title: `Filtro de Flashcards (${filteredManageCards.length})`,
                    cards: filteredManageCards,
                    practiceMode: 'cram_all',
                    updateSrsInCram: false
                  })
                }
                className="text-emerald-400 hover:text-emerald-300 font-extrabold inline-flex items-center gap-1"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Praticar este filtro
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {filteredManageCards.slice(0, manageVisibleCount).map((card) => {
              const subj = subjectById.get(card.subjectId);
              const topic = topicById.get(card.topicId);
              const st = srsMap[card.id];
              const bucket = getCardDueBucket(st, todayIso);
              const mastered = isCardMastered(st);

              return (
                <div
                  key={card.id}
                  className="p-3.5 rounded-2xl bg-[#252a41] border border-slate-700/80 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: subj?.color || '#34d399' }}
                      />
                      <span className="font-extrabold text-white">{subj?.name || 'Disciplina'}</span>
                      {topic && (
                        <span className="text-slate-400">
                          — {topic.code ? `[${topic.code}] ` : ''}
                          {topic.title}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {card.isCustom && (
                        <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-extrabold">
                          {card.sourceQuestionId ? 'De Questão' : 'Meu Card'}
                        </span>
                      )}
                      {mastered ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold">
                          Dominado ({formatIntervalLabel(st.intervalDays)})
                        </span>
                      ) : (
                        <span
                          className={`px-2 py-0.5 rounded border text-[10px] font-bold ${
                            (STATUS_BADGE_MAP[bucket] || STATUS_BADGE_MAP.new).cls
                          }`}
                        >
                          {st ? `Próx: ${formatDueDateBr(st.dueDateIso, todayIso)}` : 'Novo'}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm font-bold text-slate-100 whitespace-pre-line">
                    {card.front}
                  </p>
                  <p className="text-xs text-slate-300 bg-slate-950/50 border border-slate-800 rounded-xl p-2.5 whitespace-pre-line">
                    {card.back}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-2">
                      <BookOpen className="w-3.5 h-3.5 text-slate-500" />
                      <span>{card.tag || 'Geral'}</span>
                      {st && (
                        <>
                          <span>•</span>
                          <Clock className="w-3 h-3 text-slate-500" />
                          <span>
                            {st.totalReviews} rev. • EF {(st.easeFactor || DEFAULT_EASE_FACTOR).toFixed(2)}
                          </span>
                        </>
                      )}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {st && (
                        <button
                          type="button"
                          onClick={() => handleResetCardSrs(card.id)}
                          className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold inline-flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Resetar SRS
                        </button>
                      )}
                      {card.isCustom && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditModal(card)}
                            className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-cyan-500/20 text-cyan-300 font-bold inline-flex items-center gap-1"
                          >
                            <Edit3 className="w-3 h-3" />
                            Editar
                          </button>

                          {confirmDeleteId === card.id ? (
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomCard(card.id)}
                              className="px-2 py-1 rounded-lg bg-rose-500 text-white font-extrabold inline-flex items-center gap-1"
                            >
                              Confirmar exclusão
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(card.id)}
                              className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-rose-500/20 text-rose-300 font-bold inline-flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" />
                              Excluir
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredManageCards.length > manageVisibleCount && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setManageVisibleCount((prev) => prev + 40)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-extrabold text-slate-200"
              >
                Mostrar mais (+
                {Math.min(40, filteredManageCards.length - manageVisibleCount)} cards)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
