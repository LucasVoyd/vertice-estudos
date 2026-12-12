import React, { useState, useEffect, useRef } from 'react';
import {
  Home,
  FileText,
  PlusCircle,
  Calendar,
  Menu,
  BookOpen,
  Bell,
  Plus,
  Play,
  Pause,
  Clock,
  Award,
  Check,
  ChevronDown,
  UserPlus,
  Trash2,
  WifiOff
} from 'lucide-react';
import {
  loadAppState,
  saveAppState,
  DEFAULT_PROFILES,
  PENDING_REVIEWS_PURGE_TOKEN
} from './utils/appStore';
import { linesToTopicsTree, generateStudyCycle, calculateSubjectWeight } from './utils/editalParser';
import { getLocalDateIso } from './utils/dateUtils';
import {
  loadPersistentTimer,
  savePersistentTimer,
  computeTimerSnapshot,
  formatHHMMSS,
  registerVerticeServiceWorker,
  showBackgroundTimerNotification,
  clearBackgroundTimerNotification,
  notifyCountdownFinished,
  requestScreenWakeLock,
  releaseScreenWakeLock
} from './utils/persistentTimer';
import { getOfflineCacheStatus, isPortableOfflineMode } from './utils/offlineManager';
import { loadActiveSimuladoAttempts } from './utils/simuladosStore';
import HomeDashboardTab from './components/HomeDashboardTab';
import EditalVerticalTab from './components/EditalVerticalTab';
import StudyRegisterTab from './components/StudyRegisterTab';
import CycleTab from './components/CycleTab';
import MoreHubTab from './components/MoreHubTab';
import SimuladosTab from './components/SimuladosTab';
import ProficiencyTab from './components/ProficiencyTab';
import ExportReportModal from './components/ExportReportModal';
import { NewPlanWizardModal } from './components/EditalWizardModal';

export default function App() {
  const [state, setState] = useState(() => loadAppState());
  const [timerState, setTimerState] = useState(() => loadPersistentTimer());
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [wakeLockActive, setWakeLockActive] = useState(false);

  // Se o app foi reaberto no celular com o cronômetro rodando, abre direto na aba Estudo
  const [activeTab, setActiveTab] = useState(() => {
    const initialTimer = loadPersistentTimer();
    return initialTimer.running ? 'estudo' : 'inicio';
  });
  const [wizardOpen, setWizardOpen] = useState(false);
  const [preselectedStudy, setPreselectedStudy] = useState(null);
  const [initialSimuladoId, setInitialSimuladoId] = useState(null);
  const [feedFilterRequest, setFeedFilterRequest] = useState(null);
  const [proficiencyExportOpen, setProficiencyExportOpen] = useState(false);
  const [proficiencyReturnTab, setProficiencyReturnTab] = useState('inicio');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const openProficiencyFrom = originTab => {
    setProficiencyReturnTab(originTab);
    setActiveTab('proficiencia');
  };

  const navigateFromTab = (originTab, targetTab) => {
    if (targetTab === 'proficiencia') {
      openProficiencyFrom(originTab);
    } else {
      setActiveTab(targetTab);
    }
  };
  const [addingProfile, setAddingProfile] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine !== false : true
  );
  const [offlineStatus, setOfflineStatus] = useState(null);
  const portableMode = isPortableOfflineMode();
  const profileMenuRef = useRef(null);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    if (!profileMenuOpen) return undefined;
    const handleOutside = event => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
        setAddingProfile(false);
        setNewProfileName('');
      }
    };
    const handleEscape = event => {
      if (event.key === 'Escape') {
        setProfileMenuOpen(false);
        setAddingProfile(false);
        setNewProfileName('');
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [profileMenuOpen]);

  const profilesMap =
    state.profiles && typeof state.profiles === 'object'
      ? { ...DEFAULT_PROFILES, ...state.profiles }
      : { ...DEFAULT_PROFILES };
  const activeProfileKey = profilesMap[state.activeProfile] ? state.activeProfile : 'lucas';
  const activeProfileObj = profilesMap[activeProfileKey] || DEFAULT_PROFILES.lucas;

  const handleSelectProfile = profileId => {
    setState(prev => ({
      ...prev,
      activeProfile: profileId
    }));
    setProfileMenuOpen(false);
    setAddingProfile(false);
    setNewProfileName('');
  };

  const handleAddProfile = event => {
    event.preventDefault();
    const cleanedName = newProfileName.trim();
    if (!cleanedName) return;
    const baseSlug =
      cleanedName
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '') || `perfil_${Date.now()}`;

    const palette = ['#a78bfa', '#f59e0b', '#06b6d4', '#f43f5e', '#84cc16', '#fb923c'];
    setState(prev => {
      const currentProfiles = { ...DEFAULT_PROFILES, ...prev.profiles };
      let candidateId = baseSlug;
      let suffix = 2;
      while (currentProfiles[candidateId]) {
        candidateId = `${baseSlug}_${suffix}`;
        suffix += 1;
      }
      const nextColor = palette[Object.keys(currentProfiles).length % palette.length];
      return {
        ...prev,
        activeProfile: candidateId,
        profiles: {
          ...currentProfiles,
          [candidateId]: { name: cleanedName, color: nextColor }
        }
      };
    });
    setProfileMenuOpen(false);
    setAddingProfile(false);
    setNewProfileName('');
  };

  const handleDeleteProfile = profileId => {
    if (DEFAULT_PROFILES[profileId] || profileId === activeProfileKey) return;
    setState(prev => {
      const nextProfiles = { ...prev.profiles };
      delete nextProfiles[profileId];
      return {
        ...prev,
        profiles: nextProfiles
      };
    });
  };

  // Registra o Service Worker do PWA e acompanha conectividade + status do cache offline
  useEffect(() => {
    let mounted = true;

    const syncOfflineStatus = async () => {
      const status = await getOfflineCacheStatus();
      if (mounted) setOfflineStatus(status);
    };

    registerVerticeServiceWorker().then(() => {
      syncOfflineStatus();
    });

    const handleOnline = () => {
      setIsOnline(true);
      syncOfflineStatus();
    };
    const handleOffline = () => {
      setIsOnline(false);
      syncOfflineStatus();
    };
    const handleControllerChange = () => {
      syncOfflineStatus();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    if ('serviceWorker' in navigator && !isPortableOfflineMode()) {
      navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);
    }

    return () => {
      mounted = false;
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if ('serviceWorker' in navigator && !isPortableOfflineMode()) {
        navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
      }
    };
  }, []);

  // Salva imediatamente qualquer mudança de estado do cronômetro no localStorage
  const updateTimerState = updater => {
    setTimerState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return savePersistentTimer(next);
    });
    setNowMs(Date.now());
  };

  // Relógio de parede global (atualiza a cada 250ms e sincroniza imediatamente ao voltar do 2º plano no Android/iOS)
  useEffect(() => {
    const syncClock = () => {
      const currentNow = Date.now();
      setNowMs(currentNow);
      const latest = loadPersistentTimer();
      const snap = computeTimerSnapshot(latest, currentNow);

      // Se for Timer (30m) ou Pomodoro (25m) e tiver chegado a zero em 2º plano ou 1º plano
      if (snap.isFinished && latest.running) {
        const finishedState = savePersistentTimer({
          ...latest,
          running: false,
          startedAtMs: null,
          accumulatedSeconds: latest.targetSeconds || 1800,
          completionNotified: true
        });
        setTimerState(finishedState);
        notifyCountdownFinished(finishedState);
        releaseScreenWakeLock().then(() => setWakeLockActive(false));
      }
    };

    const intervalId = setInterval(syncClock, 250);

    const handleVisibilityChange = () => {
      const latest = loadPersistentTimer();
      if (document.visibilityState === 'hidden') {
        if (latest.running) {
          showBackgroundTimerNotification(latest);
        }
      } else {
        // Voltou para o aplicativo: recalcula imediatamente pelo relógio físico do sistema
        setTimerState(latest);
        setNowMs(Date.now());
        clearBackgroundTimerNotification();
        if (latest.running) {
          requestScreenWakeLock().then(ok => setWakeLockActive(ok));
        }
      }
    };

    const handleFocusOrPageShow = () => {
      const latest = loadPersistentTimer();
      setTimerState(latest);
      setNowMs(Date.now());
      clearBackgroundTimerNotification();
      if (latest.running) {
        requestScreenWakeLock().then(ok => setWakeLockActive(ok));
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocusOrPageShow);
    window.addEventListener('pageshow', handleFocusOrPageShow);

    // Se já iniciou rodando, solicita Wake Lock
    if (timerState.running) {
      requestScreenWakeLock().then(ok => setWakeLockActive(ok));
    }

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocusOrPageShow);
      window.removeEventListener('pageshow', handleFocusOrPageShow);
    };
  }, [timerState.running]);

  const timerSnapshot = computeTimerSnapshot(timerState, nowMs);

  // Controles do Cronômetro Persistente
  const handleToggleTimerPlayPause = () => {
    const now = Date.now();
    updateTimerState(prev => {
      if (prev.running) {
        // Pausar: consolida os segundos decorridos desde startedAtMs em accumulatedSeconds
        const delta = prev.startedAtMs
          ? Math.max(0, Math.floor((now - Number(prev.startedAtMs)) / 1000))
          : 0;
        releaseScreenWakeLock().then(() => setWakeLockActive(false));
        clearBackgroundTimerNotification();
        return {
          ...prev,
          running: false,
          startedAtMs: null,
          accumulatedSeconds: (Number(prev.accumulatedSeconds) || 0) + delta
        };
      } else {
        // Dar Play: se Timer/Pomodoro já tinha zerado, reinicia a contagem
        const target = prev.targetSeconds || (prev.mode === 'pomodoro' ? 1500 : 1800);
        const resetAcc =
          prev.mode !== 'cronometro' && (Number(prev.accumulatedSeconds) || 0) >= target
            ? 0
            : Number(prev.accumulatedSeconds) || 0;

        requestScreenWakeLock().then(ok => setWakeLockActive(ok));
        return {
          ...prev,
          running: true,
          startedAtMs: now,
          accumulatedSeconds: resetAcc,
          completionNotified: false
        };
      }
    });
  };

  const handleAddTimerSeconds = extraSecs => {
    updateTimerState(prev => ({
      ...prev,
      accumulatedSeconds: Math.max(0, (Number(prev.accumulatedSeconds) || 0) + extraSecs)
    }));
  };

  const handleResetTimer = () => {
    releaseScreenWakeLock().then(() => setWakeLockActive(false));
    clearBackgroundTimerNotification();
    updateTimerState(prev => ({
      ...prev,
      running: false,
      startedAtMs: null,
      accumulatedSeconds: 0,
      completionNotified: false
    }));
  };

  const handleSwitchTimerMode = newMode => {
    releaseScreenWakeLock().then(() => setWakeLockActive(false));
    clearBackgroundTimerNotification();
    const targetSeconds = newMode === 'pomodoro' ? 25 * 60 : 30 * 60;
    updateTimerState(prev => ({
      ...prev,
      mode: newMode,
      running: false,
      startedAtMs: null,
      accumulatedSeconds: 0,
      targetSeconds,
      completionNotified: false
    }));
  };

  const handleSetTimerContext = ctx => {
    updateTimerState(prev => ({
      ...prev,
      ...ctx
    }));
  };

  const currentPlan =
    (state.plans || []).find(p => p.id === state.selectedPlanId) ||
    state.plans?.[0] ||
    null;

  const updateCurrentPlan = updater => {
    setState(prev => {
      const plans = (prev.plans || []).map(p =>
        p.id === currentPlan.id ? updater(p) : p
      );
      return { ...prev, plans };
    });
  };

  // Cascata Pai-Filho ao concluir/desmarcar um tópico no Edital Verticalizado (fiel a FinishTopic _cascadeLocal)
  const handleToggleTopicCascade = (subjectId, topicId, nextFinished) => {
    updateCurrentPlan(plan => {
      const subjects = (plan.subjects || []).map(subj => {
        if (subj.id !== subjectId) return subj;
        const topics = [...(subj.topics || [])];

        const getDescendantIds = parentId => {
          const children = topics.filter(t => t.parentId === parentId);
          return children.reduce(
            (acc, c) => [...acc, c.id, ...getDescendantIds(c.id)],
            []
          );
        };

        const idsToToggle = new Set([topicId, ...getDescendantIds(topicId)]);
        const nowIso = nextFinished ? new Date().toISOString() : null;

        const updatedTopics = topics.map(t =>
          idsToToggle.has(t.id)
            ? { ...t, finished: nextFinished, finishedAt: nowIso }
            : t
        );

        return { ...subj, topics: updatedTopics };
      });

      return { ...plan, subjects };
    });
  };

  // Colar tópicos do edital dentro de uma disciplina existente
  const handlePasteTopicsIntoSubject = (subjectId, approvedLines) => {
    updateCurrentPlan(plan => {
      const subjects = (plan.subjects || []).map(subj => {
        if (subj.id !== subjectId) return subj;
        const rootCount = (subj.topics || []).filter(t => t.depth === 0).length;
        const newTopics = linesToTopicsTree(approvedLines, rootCount);
        return {
          ...subj,
          topics: [...(subj.topics || []), ...newTopics]
        };
      });
      return { ...plan, subjects };
    });
  };

  // Salvar sessão de estudo (Cronômetro, Manual ou Simulado) + Atualizar Ciclo, Múltiplos Tópicos e Agendar Revisões
  const handleSaveStudySession = session => {
    setState(prev => {
      const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const targetTopicIds =
        session.topicIds && session.topicIds.length > 0
          ? session.topicIds
          : session.topicId
          ? [session.topicId]
          : [];
      const numTopics = Math.max(1, targetTopicIds.length);

      const totalDuration = Number(session.durationMinutes) || 0;
      const totalHit = Number(session.questionsHit) || 0;
      const totalMiss = Number(session.questionsMiss) || 0;

      const baseDuration = Math.floor(totalDuration / numTopics);
      const remDuration = totalDuration % numTopics;
      const baseHit = Math.floor(totalHit / numTopics);
      const remHit = totalHit % numTopics;
      const baseMiss = Math.floor(totalMiss / numTopics);
      const remMiss = totalMiss % numTopics;

      const newLog = {
        id: logId,
        planId: currentPlan.id,
        profile: prev.activeProfile,
        ...session,
        topicIds: targetTopicIds,
        topicNames: session.topicNames || (session.topicName ? [session.topicName] : [])
      };

      const updatedPlans = (prev.plans || []).map(plan => {
        if (plan.id !== currentPlan.id) return plan;

        const subjects = (plan.subjects || []).map(subj => {
          if (subj.id !== session.subjectId) return subj;
          const topics = (subj.topics || []).map(top => {
            const targetIdx = targetTopicIds.indexOf(top.id);
            if (targetIdx < 0) return top;

            const exactBreakdown = session.topicBreakdown?.[top.id];
            const topicHitAdd = exactBreakdown
              ? Number(exactBreakdown.hits) || 0
              : baseHit + (targetIdx < remHit ? 1 : 0);
            const topicMissAdd = exactBreakdown
              ? Number(exactBreakdown.misses) || 0
              : baseMiss + (targetIdx < remMiss ? 1 : 0);
            const topicDurationAdd = baseDuration + (targetIdx < remDuration ? 1 : 0);

            return {
              ...top,
              questionsHit: (top.questionsHit || 0) + topicHitAdd,
              questionsMiss: (top.questionsMiss || 0) + topicMissAdd,
              studiedMinutes: (top.studiedMinutes || 0) + topicDurationAdd,
              lastStudiedAt: session.date || getLocalDateIso(),
              finished: session.markTopicsFinished ? true : top.finished,
              finishedAt: session.markTopicsFinished ? (top.finishedAt || new Date().toISOString()) : top.finishedAt
            };
          });
          return { ...subj, topics };
        });

        let cycle = [...(plan.cycle || [])];
        let cyclesCompleted = plan.cyclesCompleted || 0;

        if (session.addToPlanning && cycle.length > 0) {
          let targetIdx = cycle.findIndex(c => c.id === session.cycleItemId);
          if (targetIdx < 0) {
            targetIdx = cycle.findIndex(
              c =>
                c.subjectId === session.subjectId &&
                (c.durationStudied || 0) < (c.duration || 30)
            );
          }
          if (targetIdx < 0) {
            targetIdx = cycle.findIndex(c => c.subjectId === session.subjectId);
          }
          if (targetIdx >= 0) {
            cycle[targetIdx] = {
              ...cycle[targetIdx],
              durationStudied:
                (cycle[targetIdx].durationStudied || 0) + (session.durationMinutes || 0)
            };
          }

          const allDone = cycle.every(c => (c.durationStudied || 0) >= (c.duration || 30));
          if (allDone) {
            cyclesCompleted += 1;
            cycle = cycle.map(c => ({ ...c, durationStudied: 0 }));
          }
        }

        return {
          ...plan,
          subjects,
          cycle,
          cyclesCompleted
        };
      });

      let newReviews = [...(prev.reviews || [])];
      if (session.scheduleReviews) {
        const intervals = prev.preferences?.studyReviewDays || [1, 7, 15, 30];
        const baseDate = new Date((session.date || getLocalDateIso()) + 'T12:00:00');
        targetTopicIds.forEach(tid => {
          const tIndex = targetTopicIds.indexOf(tid);
          const tName = session.topicNames?.[tIndex] || session.topicName || 'Tópico';
          intervals.forEach(days => {
            const d = new Date(baseDate);
            d.setDate(d.getDate() + Number(days));
            newReviews.push({
              id: `rev_${Date.now()}_${tid}_${days}_${Math.random().toString(36).slice(2, 5)}`,
              planId: currentPlan.id,
              subjectId: session.subjectId,
              subjectName: session.subjectName,
              topicId: tid,
              topicName: tName,
              intervalDays: days,
              dueDate: getLocalDateIso(d),
              done: false,
              ignored: false
            });
          });
        });
      }

      return {
        ...prev,
        plans: updatedPlans,
        studyLogs: [newLog, ...(prev.studyLogs || [])],
        reviews: newReviews
      };
    });
  };

  // Atualizar sessão de estudo existente (com reconciliação de horas e acertos nos tópicos)
  const handleUpdateStudyLog = (updatedLog, originalLog) => {
    setState(prev => {
      const updatedLogs = (prev.studyLogs || []).map(l =>
        l.id === updatedLog.id ? updatedLog : l
      );

      const planId = updatedLog.planId || currentPlan.id;
      const origTopicIds =
        originalLog.topicIds && originalLog.topicIds.length > 0
          ? originalLog.topicIds
          : originalLog.topicId
          ? [originalLog.topicId]
          : [];
      const origNum = Math.max(1, origTopicIds.length);
      const origDurationPer = Math.round((originalLog.durationMinutes || 0) / origNum);
      const origHitPer = Math.round((originalLog.questionsHit || 0) / origNum);
      const origMissPer = Math.round((originalLog.questionsMiss || 0) / origNum);

      const newTopicIds =
        updatedLog.topicIds && updatedLog.topicIds.length > 0
          ? updatedLog.topicIds
          : updatedLog.topicId
          ? [updatedLog.topicId]
          : [];
      const newNum = Math.max(1, newTopicIds.length);
      const newDurationPer = Math.round((updatedLog.durationMinutes || 0) / newNum);
      const newHitPer = Math.round((updatedLog.questionsHit || 0) / newNum);
      const newMissPer = Math.round((updatedLog.questionsMiss || 0) / newNum);

      const updatedPlans = (prev.plans || []).map(plan => {
        if (plan.id !== planId) return plan;

        const subjects = (plan.subjects || []).map(subj => {
          let modified = false;
          const topics = (subj.topics || []).map(top => {
            let studiedMinutes = top.studiedMinutes || 0;
            let questionsHit = top.questionsHit || 0;
            let questionsMiss = top.questionsMiss || 0;
            let wasTouched = false;

            // Remove impacto anterior se pertencia a essa disciplina e tópico
            if (subj.id === originalLog.subjectId && origTopicIds.includes(top.id)) {
              studiedMinutes = Math.max(0, studiedMinutes - origDurationPer);
              questionsHit = Math.max(0, questionsHit - origHitPer);
              questionsMiss = Math.max(0, questionsMiss - origMissPer);
              wasTouched = true;
            }

            // Aplica novo impacto se pertence a essa disciplina e tópico
            if (subj.id === updatedLog.subjectId && newTopicIds.includes(top.id)) {
              studiedMinutes += newDurationPer;
              questionsHit += newHitPer;
              questionsMiss += newMissPer;
              wasTouched = true;
            }

            if (wasTouched) {
              modified = true;
              return {
                ...top,
                studiedMinutes,
                questionsHit,
                questionsMiss,
                lastStudiedAt: updatedLog.date
              };
            }
            return top;
          });

          return modified ? { ...subj, topics } : subj;
        });

        return { ...plan, subjects };
      });

      return {
        ...prev,
        plans: updatedPlans,
        studyLogs: updatedLogs
      };
    });
  };

  // Excluir sessão de estudo e abater horas/questões dos tópicos correspondentes
  const handleDeleteStudyLog = logId => {
    setState(prev => {
      const targetLog = (prev.studyLogs || []).find(l => l.id === logId);
      const restLogs = (prev.studyLogs || []).filter(l => l.id !== logId);

      if (!targetLog) {
        return { ...prev, studyLogs: restLogs };
      }

      const planId = targetLog.planId || currentPlan.id;
      const topicIds =
        targetLog.topicIds && targetLog.topicIds.length > 0
          ? targetLog.topicIds
          : targetLog.topicId
          ? [targetLog.topicId]
          : [];
      const numTopics = Math.max(1, topicIds.length);
      const durationPer = Math.round((targetLog.durationMinutes || 0) / numTopics);
      const hitPer = Math.round((targetLog.questionsHit || 0) / numTopics);
      const missPer = Math.round((targetLog.questionsMiss || 0) / numTopics);

      const updatedPlans = (prev.plans || []).map(plan => {
        if (plan.id !== planId) return plan;

        const subjects = (plan.subjects || []).map(subj => {
          if (subj.id !== targetLog.subjectId) return subj;
          const topics = (subj.topics || []).map(top => {
            if (!topicIds.includes(top.id)) return top;
            return {
              ...top,
              studiedMinutes: Math.max(0, (top.studiedMinutes || 0) - durationPer),
              questionsHit: Math.max(0, (top.questionsHit || 0) - hitPer),
              questionsMiss: Math.max(0, (top.questionsMiss || 0) - missPer)
            };
          });
          return { ...subj, topics };
        });

        return { ...plan, subjects };
      });

      return {
        ...prev,
        plans: updatedPlans,
        studyLogs: restLogs
      };
    });
  };

  const hasActiveTimerSession = timerState.running || timerSnapshot.elapsedSeconds > 0;

  return (
    <div className="min-h-screen bg-[#1e2235] text-slate-100 flex flex-col font-sans">
      {/* Top Header fiel aos prints (Logo + Livros + Sino + Avatar de Perfil Lucas/Milayne) */}
      <header className="sticky top-0 z-30 bg-[#1a1d2e]/95 backdrop-blur border-b border-slate-800 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div
            onClick={() => setActiveTab('inicio')}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-400 flex items-center justify-center text-[#1a1d2e] font-black text-lg shadow-md shadow-emerald-500/20">
              V
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-white">
                vértice
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                100% Desbloqueado
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setWizardOpen(true)}
              title="Novo Plano / Colar Edital"
              className="px-2.5 py-1.5 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 text-amber-300 text-xs font-bold flex items-center gap-1"
            >
              <BookOpen className="w-4 h-4" />
              <span className="hidden sm:inline">+ Edital</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('mais')}
              title="Revisões e Lembretes"
              className="p-2 rounded-lg text-emerald-400 hover:bg-slate-800 relative"
            >
              <Bell className="w-5 h-5 fill-current" />
            </button>

            {/* Seletor de Perfil (Lucas, Milayne, Guilherme e perfis adicionais) */}
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(open => !open);
                  setAddingProfile(false);
                }}
                title="Trocar perfil de estudo"
                style={{ backgroundColor: activeProfileObj.color || '#10b981' }}
                className="px-3 py-1 rounded-full text-[#1a1d2e] font-extrabold text-xs uppercase tracking-wider shadow flex items-center gap-1 hover:brightness-105 transition"
              >
                <span className="max-w-[92px] truncate">{activeProfileObj.name}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${profileMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#1a1d2e] border border-slate-700/90 shadow-2xl p-2 z-50 space-y-1">
                  <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Trocar Perfil
                  </div>

                  <div className="space-y-1 max-h-60 overflow-y-auto">
                    {Object.entries(profilesMap).map(([id, prof]) => {
                      const isActive = id === activeProfileKey;
                      const isCustom = !DEFAULT_PROFILES[id];
                      return (
                        <div
                          key={id}
                          className={`flex items-center justify-between gap-1 rounded-xl transition ${
                            isActive
                              ? 'bg-slate-800/90 border border-slate-600/80'
                              : 'hover:bg-slate-800/50 border border-transparent'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleSelectProfile(id)}
                            className="flex-1 flex items-center gap-2.5 px-2.5 py-2 text-left text-xs font-bold text-slate-100"
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: prof?.color || '#10b981' }}
                            />
                            <span className="flex-1 truncate">{prof?.name || id}</span>
                            {isActive && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                          </button>

                          {isCustom && !isActive && (
                            <button
                              type="button"
                              onClick={() => handleDeleteProfile(id)}
                              title={`Remover perfil ${prof?.name || id}`}
                              className="p-2 text-slate-500 hover:text-rose-400 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-1 mt-1 border-t border-slate-800">
                    {addingProfile ? (
                      <form onSubmit={handleAddProfile} className="p-1 space-y-1.5">
                        <input
                          type="text"
                          value={newProfileName}
                          onChange={e => setNewProfileName(e.target.value)}
                          placeholder="Nome do perfil..."
                          maxLength={24}
                          autoFocus
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                        />
                        <div className="flex items-center gap-1.5">
                          <button
                            type="submit"
                            disabled={!newProfileName.trim()}
                            className="flex-1 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 disabled:opacity-40 text-slate-950 font-extrabold text-[11px]"
                          >
                            Adicionar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAddingProfile(false);
                              setNewProfileName('');
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-[11px] font-bold"
                          >
                            Cancelar
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setAddingProfile(true)}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800/60 transition"
                      >
                        <UserPlus className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Adicionar outro perfil</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Indicador global de status offline */}
      {!isOnline && (
        <div className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-1.5">
          <div className="max-w-2xl mx-auto flex items-center justify-between gap-2 text-[11px] sm:text-xs font-semibold text-amber-200">
            <div className="flex items-center gap-2 min-w-0">
              <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">
                {portableMode
                  ? 'Modo Portátil 100% Offline — arquivo único salvo no aparelho'
                  : 'Modo Offline ativo — app, questões e imagens rodando do cache local'}
              </span>
            </div>
            {offlineStatus?.ready && (
              <span className="shrink-0 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                Cache OK
              </span>
            )}
          </div>
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-3.5 sm:px-5 pt-4">
        {activeTab === 'inicio' && (
          <HomeDashboardTab
            state={state}
            plan={currentPlan}
            onSelectPlan={id => setState(prev => ({ ...prev, selectedPlanId: id }))}
            onOpenNewPlanWizard={() => setWizardOpen(true)}
            onUpdatePlanMeta={patch =>
              updateCurrentPlan(p => ({ ...p, ...patch }))
            }
            onStartStudyFromCycle={item => {
              setPreselectedStudy({
                subjectId: item.subjectId,
                topicId: item.suggested?.id || item.suggestedTopic?.id || '',
                cycleItemId: item.id,
                openForm: false
              });
              setActiveTab('estudo');
            }}
            onNavigateTab={tab => navigateFromTab('inicio', tab)}
            onOpenProficiency={() => openProficiencyFrom('inicio')}
            onOpenSimulado={simId => {
              setInitialSimuladoId(simId);
              setActiveTab('simulados');
            }}
            onCompleteReview={revId =>
              setState(prev => ({
                ...prev,
                reviews: (prev.reviews || []).map(r =>
                  r.id === revId ? { ...r, done: true } : r
                )
              }))
            }
            onClearPendingReviews={() =>
              setState(prev => ({
                ...prev,
                reviews: (prev.reviews || []).filter(r => Boolean(r && r.done)),
                pendingReviewsPurgeToken: PENDING_REVIEWS_PURGE_TOKEN
              }))
            }
          />
        )}

        {activeTab === 'edital' && (
          <EditalVerticalTab
            state={state}
            plan={currentPlan}
            activeProfile={state.activeProfile || 'lucas'}
            onToggleTopicCascade={handleToggleTopicCascade}
            onPasteTopicsIntoSubject={handlePasteTopicsIntoSubject}
            onQuickChangeSubjectKnowledge={(subjectId, newKnowledge) =>
              updateCurrentPlan(p => {
                const updatedSubjects = (p.subjects || []).map(s => {
                  if (s.id !== subjectId) return s;
                  return {
                    ...s,
                    knowledge: newKnowledge,
                    weightAbsolute: calculateSubjectWeight(newKnowledge, s.importance)
                  };
                });
                return {
                  ...p,
                  subjects: updatedSubjects,
                  cycle: generateStudyCycle(updatedSubjects, p.weeklyGoalHours || 14)
                };
              })
            }
            onOpenStudyForTopic={(subjectId, topicId) => {
              setPreselectedStudy({ subjectId, topicId, openForm: true });
              setActiveTab('estudo');
            }}
            onOpenProficiency={() => openProficiencyFrom('edital')}
          />
        )}

        {activeTab === 'proficiencia' && (
          <ProficiencyTab
            state={state}
            plan={currentPlan}
            activeProfile={state.activeProfile || 'lucas'}
            onBack={() => setActiveTab(proficiencyReturnTab || 'inicio')}
            onNavigateTab={tab => setActiveTab(tab)}
            onOpenExportModal={() => setProficiencyExportOpen(true)}
            onOpenStudyForTopic={(subjectId, topicId) => {
              setPreselectedStudy({ subjectId, topicId, openForm: true });
              setActiveTab('estudo');
            }}
            onTrainTopic={({ subjectIds, topicIds, statusFilter }) => {
              setFeedFilterRequest({
                requestId: `prof_req_${Date.now()}`,
                subjectIds: subjectIds || [],
                topicIds: topicIds || [],
                statusFilter: statusFilter || 'all'
              });
              setActiveTab('simulados');
            }}
          />
        )}

        {activeTab === 'simulados' && (
          <SimuladosTab
            plan={currentPlan}
            activeProfile={state.activeProfile || 'lucas'}
            simulados={state.simulados || []}
            initialSimuladoId={initialSimuladoId}
            onClearInitialSimulado={() => setInitialSimuladoId(null)}
            feedFilterRequest={feedFilterRequest}
            onClearFeedFilterRequest={() => setFeedFilterRequest(null)}
            onOpenProficiency={() => openProficiencyFrom('simulados')}
            onAddSimulado={sim =>
              setState(prev => ({
                ...prev,
                simulados: [sim, ...(prev.simulados || [])]
              }))
            }
            onDeleteSimulado={simId =>
              setState(prev => ({
                ...prev,
                simulados: (prev.simulados || []).filter(s => s.id !== simId)
              }))
            }
            onSaveStudySession={handleSaveStudySession}
          />
        )}

        {activeTab === 'estudo' && (
          <StudyRegisterTab
            plan={currentPlan}
            preselected={preselectedStudy}
            timerState={timerState}
            timerSnapshot={timerSnapshot}
            wakeLockActive={wakeLockActive}
            onToggleTimerPlayPause={handleToggleTimerPlayPause}
            onAddTimerSeconds={handleAddTimerSeconds}
            onResetTimer={handleResetTimer}
            onSwitchTimerMode={handleSwitchTimerMode}
            onSetTimerContext={handleSetTimerContext}
            onSaveStudySession={handleSaveStudySession}
          />
        )}

        {activeTab === 'planejamento' && (
          <CycleTab
            plan={currentPlan}
            onRestartCycle={() =>
              updateCurrentPlan(p => ({
                ...p,
                cycle: (p.cycle || []).map(c => ({ ...c, durationStudied: 0 }))
              }))
            }
            onSaveCycleConfig={(updatedSubjects, newHours) =>
              updateCurrentPlan(p => ({
                ...p,
                subjects: updatedSubjects,
                weeklyGoalHours: newHours,
                weeklyGoalQuestions: Math.round(newHours * 7),
                cycle: generateStudyCycle(updatedSubjects, newHours)
              }))
            }
            onToggleSuggestTopics={() =>
              updateCurrentPlan(p => ({
                ...p,
                autoSuggestTopics: !p.autoSuggestTopics
              }))
            }
            onStartStudyFromCycle={item => {
              setPreselectedStudy({
                subjectId: item.subjectId,
                topicId: item.suggestedTopic?.id || '',
                cycleItemId: item.id,
                openForm: false
              });
              setActiveTab('estudo');
            }}
          />
        )}

        {activeTab === 'mais' && (
          <MoreHubTab
            state={state}
            plan={currentPlan}
            isOnline={isOnline}
            offlineStatus={offlineStatus}
            onOfflineStatusChange={setOfflineStatus}
            onNavigateTab={tab => navigateFromTab('mais', tab)}
            onSelectPlan={id => {
              setState(prev => ({ ...prev, selectedPlanId: id }));
              setActiveTab('inicio');
            }}
            onOpenNewPlanWizard={() => setWizardOpen(true)}
            onDeletePlan={id =>
              setState(prev => {
                const rest = (prev.plans || []).filter(p => p.id !== id);
                return {
                  ...prev,
                  plans: rest,
                  selectedPlanId: rest[0]?.id || ''
                };
              })
            }
            onCompleteReview={revId =>
              setState(prev => ({
                ...prev,
                reviews: (prev.reviews || []).map(r =>
                  r.id === revId ? { ...r, done: true } : r
                )
              }))
            }
            onIgnoreReview={revId =>
              setState(prev => ({
                ...prev,
                reviews: (prev.reviews || []).map(r =>
                  r.id === revId ? { ...r, ignored: true } : r
                )
              }))
            }
            onClearPendingReviews={() =>
              setState(prev => ({
                ...prev,
                reviews: (prev.reviews || []).filter(r => Boolean(r && r.done)),
                pendingReviewsPurgeToken: PENDING_REVIEWS_PURGE_TOKEN
              }))
            }
            onAddSimulado={sim =>
              setState(prev => ({
                ...prev,
                simulados: [sim, ...(prev.simulados || [])]
              }))
            }
            onUpdateStudyLog={handleUpdateStudyLog}
            onDeleteStudyLog={handleDeleteStudyLog}
            onAddReminder={rem =>
              setState(prev => ({
                ...prev,
                reminders: [...(prev.reminders || []), rem]
              }))
            }
            onToggleReminder={remId =>
              setState(prev => ({
                ...prev,
                reminders: (prev.reminders || []).map(r =>
                  r.id === remId ? { ...r, done: !r.done } : r
                )
              }))
            }
            onReplaceFullState={newState => setState(newState)}
          />
        )}
      </main>

      {/* Mini-Player Flutuante Global quando o Cronômetro está ativo e o usuário navega por outras abas */}
      {activeTab !== 'estudo' && hasActiveTimerSession && (
        <div className="fixed bottom-16 inset-x-3 z-40 max-w-2xl mx-auto">
          <div className="p-3 rounded-2xl bg-[#141726]/95 backdrop-blur border border-emerald-500/50 shadow-2xl flex items-center justify-between gap-3">
            <div
              onClick={() => setActiveTab('estudo')}
              className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  timerState.running
                    ? 'bg-emerald-500/20 text-emerald-400 animate-pulse'
                    : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                <Clock className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-extrabold text-base text-white">
                    {formatHHMMSS(timerSnapshot.displaySeconds)}
                  </span>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    {timerState.running ? 'Rodando' : 'Pausado'}
                  </span>
                </div>
                <p className="text-xs text-slate-300 truncate">
                  {timerState.subjectName || 'Sessão de estudo ativa'} — Toque para abrir
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleToggleTimerPlayPause}
                className={`p-2.5 rounded-xl font-bold text-slate-950 ${
                  timerState.running ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
              >
                {timerState.running ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Botão Flutuante Verde (Quick Register) fiel aos prints */}
      {activeTab !== 'estudo' &&
        activeTab !== 'simulados' &&
        activeTab !== 'proficiencia' &&
        !hasActiveTimerSession && (
        <button
          type="button"
          onClick={() => {
            setPreselectedStudy({ openForm: true });
            setActiveTab('estudo');
          }}
          title="Registrar Estudo Rápido"
          className="fixed bottom-20 right-5 z-30 w-12 h-12 rounded-full bg-emerald-400 hover:bg-emerald-300 text-[#1a1d2e] flex items-center justify-center shadow-xl shadow-emerald-500/30"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>
      )}

      {/* Barra de Navegação Inferior com 6 abas: Início | Edital | Simulados | Estudo | Ciclo | Mais */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-[#1a1d2e] border-t border-slate-800">
        <div className="max-w-2xl mx-auto grid grid-cols-6">
          {[
            { id: 'inicio', label: 'Início', icon: Home },
            { id: 'edital', label: 'Edital', icon: FileText },
            {
              id: 'simulados',
              label: 'Simulados',
              icon: Award,
              badge: Object.keys(loadActiveSimuladoAttempts(state.activeProfile || 'lucas') || {}).length > 0
            },
            { id: 'estudo', label: 'Estudo', icon: PlusCircle, badge: timerState.running },
            { id: 'planejamento', label: 'Ciclo', icon: Calendar },
            { id: 'mais', label: 'Ver mais', icon: Menu }
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2.5 flex flex-col items-center justify-center gap-1 relative transition-colors ${
                  active ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {tab.badge && (
                    <span className="absolute -top-1 -right-1.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#1a1d2e] animate-ping" />
                  )}
                </div>
                <span className="text-[10px] sm:text-[11px] font-medium">{tab.label}</span>
                {active && (
                  <span className="absolute bottom-0 inset-x-3 h-1 rounded-t-full bg-emerald-400" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modal Wizard de Novo Plano + Colar Edital */}
      {wizardOpen && (
        <NewPlanWizardModal
          onSavePlan={newPlan => {
            setState(prev => ({
              ...prev,
              plans: [newPlan, ...(prev.plans || [])],
              selectedPlanId: newPlan.id
            }));
            setWizardOpen(false);
            setActiveTab('planejamento');
          }}
          onClose={() => setWizardOpen(false)}
        />
      )}

      {proficiencyExportOpen && (
        <ExportReportModal
          state={state}
          plan={currentPlan}
          onClose={() => setProficiencyExportOpen(false)}
        />
      )}
    </div>
  );
}
