import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { BibleReader } from './components/BibleReader';
import { DevotionalView } from './components/DevotionalView';
import { StudyPlansView } from './components/StudyPlansView';
import { ReflectionsPrayerJournal } from './components/ReflectionsPrayerJournal';
import { DiscordBotHub } from './components/DiscordBotHub';
import { AIStudyCompanion } from './components/AIStudyCompanion';
import { BibleQuiz } from './components/BibleQuiz';
import { FriendsHub } from './components/FriendsHub';
import { VerseActionModal } from './components/VerseActionModal';
import { AuthModal } from './components/AuthModal';
import { AudioPlayerBar } from './components/AudioPlayerBar';
import { InstallPrompt } from './components/InstallPrompt';
import { NotificationPrompt } from './components/NotificationPrompt';

import {
  BibleVerse, BookmarkItem, DiscordConfig, HighlightItem,
  Language, NoteItem, PrayerItem, QuizSetProgress, StudyPlan, UserPlanProgress,
  UserProfile, UserStats
} from './types';
import { StorageManager } from './utils/offlineStorage';

const AUTH_TOKEN_KEY = 'berean_auth_token_v1';
import { useTranslation } from './utils/translations';

export const App: React.FC = () => {
  // Navigation & Language
  const [currentTab, setCurrentTab] = useState<'bible' | 'devotionals' | 'plans' | 'journal' | 'quiz' | 'friends' | 'discord' | 'ai'>('bible');
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('berean_app_lang_v1');
    return (saved === 'am' ? 'am' : 'en') as Language;
  });

  // Bible Reader Position -- resume where they left off instead of always
  // reopening at Genesis 1 (also carried in the cloud sync payload so it
  // follows a logged-in reader across devices, see handleLogin below).
  const [selectedBookId, setSelectedBookId] = useState<string>(() => StorageManager.getLastReadPosition()?.bookId ?? 'GEN');
  const [selectedChapter, setSelectedChapter] = useState<number>(() => StorageManager.getLastReadPosition()?.chapter ?? 1);
  const [activeVerseForModal, setActiveVerseForModal] = useState<BibleVerse | null>(null);

  // App Data State (Synced with localStorage and Cloud API)
  const [highlights, setHighlights] = useState<HighlightItem[]>(() => StorageManager.getHighlights());
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => StorageManager.getBookmarks());
  const [notes, setNotes] = useState<NoteItem[]>(() => StorageManager.getNotes());
  const [prayers, setPrayers] = useState<PrayerItem[]>(() => StorageManager.getPrayers());
  const [plansProgress, setPlansProgress] = useState<Record<string, UserPlanProgress>>(() => StorageManager.getPlansProgress());
  const [customPlans, setCustomPlans] = useState<StudyPlan[]>(() => StorageManager.getCustomPlans());
  const [quizProgress, setQuizProgress] = useState<Record<string, QuizSetProgress>>(() => StorageManager.getQuizProgress());
  const [stats, setStats] = useState<UserStats>(() => StorageManager.getStats());

  // Online & Sync State
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  // User Auth
  const [user, setUser] = useState<UserProfile | null>(null);

  // Discord Bot Hub is admin-only server-side too (see requireAdmin in
  // server.ts) -- this just makes sure a non-admin never gets stranded on
  // that tab, e.g. if they were viewing it and then logged out.
  useEffect(() => {
    if (currentTab === 'discord' && !user?.isAdmin) {
      setCurrentTab('bible');
    }
  }, [currentTab, user]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);

  // Persist language preference
  const handleSetLang = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem('berean_app_lang_v1', newLang);
  };

  // Monitor Network connectivity
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Re-read every synced collection from local storage into React state --
  // used after a sync merges in data from another device.
  const reloadStateFromStorage = useCallback(() => {
    setHighlights(StorageManager.getHighlights());
    setBookmarks(StorageManager.getBookmarks());
    setNotes(StorageManager.getNotes());
    setPrayers(StorageManager.getPrayers());
    setPlansProgress(StorageManager.getPlansProgress());
    setCustomPlans(StorageManager.getCustomPlans());
    setQuizProgress(StorageManager.getQuizProgress());
    setStats(StorageManager.getStats());
  }, []);

  // Cloud Synchronization Handler -- pull, merge, then push. This used to
  // push this device's whole local copy blindly, so an older phone that was
  // still signed in would overwrite newer progress from another device the
  // moment it opened the app. Now the cloud copy is merged in first (see
  // syncMerge.ts) and only the combined result is pushed back. Syncs are
  // chained so two never interleave.
  const syncChainRef = useRef<Promise<void>>(Promise.resolve());
  const handleCloudSync = useCallback((): Promise<void> => {
    const run = async () => {
      const token = localStorage.getItem(AUTH_TOKEN_KEY);
      if (!token) return; // signed out: everything stays local
      setIsSyncing(true);
      try {
        const authHeader = { Authorization: `Bearer ${token}` };
        const pullRes = await fetch('/api/sync/pull', { headers: authHeader });
        if (pullRes.status === 401) {
          // Session no longer valid -- sign out locally rather than
          // pretending the data was saved.
          localStorage.removeItem(AUTH_TOKEN_KEY);
          setUser(null);
          return;
        }
        if (!pullRes.ok) throw new Error(`Pull failed (${pullRes.status})`);
        const pulled = await pullRes.json();

        const merged = StorageManager.mergeWithCloudData(pulled.data);
        reloadStateFromStorage();

        const pushRes = await fetch('/api/sync/push', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeader },
          body: JSON.stringify({ payload: merged }),
        });
        if (!pushRes.ok) throw new Error(`Push failed (${pushRes.status})`);
        const data = await pushRes.json();
        if (data.syncedAt) setLastSyncedAt(data.syncedAt);
      } catch (err) {
        console.warn('Cloud sync failed; data is safely stored locally and will sync next time.', err);
      } finally {
        setIsSyncing(false);
      }
    };
    syncChainRef.current = syncChainRef.current.then(run, run);
    return syncChainRef.current;
  }, [reloadStateFromStorage]);

  // Check stored auth session, then bring this device up to date with the
  // cloud copy before anything gets pushed from it.
  useEffect(() => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
      fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => {
          if (res.status === 401) localStorage.removeItem(AUTH_TOKEN_KEY);
          return res.json();
        })
        .then(data => {
          if (data.user) {
            setUser(data.user);
            setLastSyncedAt(data.user.lastSyncedAt || null);
            handleCloudSync();
          }
        })
        .catch(() => {
          // Offline -- keep working locally.
        });
    }
  }, [handleCloudSync]);

  // Track real reading activity (streak, chapters-read count, resume
  // position) whenever the open chapter actually changes -- whether that's
  // Next/Previous, the book/chapter/verse picker, or a cross-tab jump from
  // Devotionals/Plans. This used to only fire from that last case, so
  // normal reading never touched the streak at all.
  //
  // Not on first render, though: just opening the app (which restores the
  // last position) isn't reading, and used to count toward the streak and
  // chapters-read total. Same for a position restored from the cloud at
  // sign-in (skipNextReadRecordRef).
  const isFirstPositionRef = useRef(true);
  const skipNextReadRecordRef = useRef(false);
  useEffect(() => {
    StorageManager.saveLastReadPosition(selectedBookId, selectedChapter);
    if (isFirstPositionRef.current || skipNextReadRecordRef.current) {
      isFirstPositionRef.current = false;
      skipNextReadRecordRef.current = false;
      return;
    }
    StorageManager.recordReadingActivity(`${selectedBookId}.${selectedChapter}`);
    setStats(StorageManager.getStats());
    handleCloudSync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBookId, selectedChapter]);

  // Quick helper to jump from Devotionals or Study Plans to the exact chapter in Bible Reader
  const handleOpenPassageInBible = (bookId: string, chapter: number) => {
    // Reading activity is now tracked by the effect above, for every
    // navigation path including this one -- no need to record it here too.
    setSelectedBookId(bookId);
    setSelectedChapter(chapter);
    setCurrentTab('bible');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Highlights handlers
  const handleSetHighlight = (verse: BibleVerse, color: 'amber' | 'emerald' | 'sky' | 'rose' | 'purple') => {
    const item: HighlightItem = {
      id: `hl-${verse.id}`,
      verseId: verse.id,
      bookId: verse.bookId,
      chapter: verse.chapter,
      verse: verse.verse,
      color,
      createdAt: new Date().toISOString()
    };
    const updated = StorageManager.saveHighlight(item);
    setHighlights([...updated]);
  };

  const handleRemoveHighlight = (verseId: string) => {
    const updated = StorageManager.removeHighlight(verseId);
    setHighlights([...updated]);
  };

  // Bookmarks handler
  const handleToggleBookmark = (verse: BibleVerse) => {
    const item: BookmarkItem = {
      id: `bm-${verse.id}`,
      verseId: verse.id,
      bookId: verse.bookId,
      bookNameEn: verse.bookNameEn,
      bookNameAm: verse.bookNameAm,
      chapter: verse.chapter,
      verse: verse.verse,
      textEn: verse.textEn,
      textAm: verse.textAm,
      createdAt: new Date().toISOString()
    };
    const { list } = StorageManager.toggleBookmark(item);
    setBookmarks([...list]);
  };

  // Notes / Reflections handlers
  const handleSaveNote = (note: NoteItem) => {
    const updated = StorageManager.saveNote(note);
    setNotes([...updated]);
    setStats(StorageManager.getStats());
    handleCloudSync();
  };

  const handleDeleteNote = (id: string) => {
    const updated = StorageManager.deleteNote(id);
    setNotes([...updated]);
    handleCloudSync();
  };

  // Quick save from Verse Modal
  const handleSaveVerseNote = (verse: BibleVerse, title: string, content: string, category: any, tags: string[]) => {
    const newNote: NoteItem = {
      id: `note-verse-${verse.id}-${Date.now()}`,
      verseId: verse.id,
      bookId: verse.bookId,
      chapter: verse.chapter,
      verse: verse.verse,
      title,
      content,
      category,
      tags,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    handleSaveNote(newNote);
  };

  // Prayers handlers
  const handleSavePrayer = (prayer: PrayerItem) => {
    const updated = StorageManager.savePrayer(prayer);
    setPrayers([...updated]);
    setStats(StorageManager.getStats());
    handleCloudSync();
  };

  const handleDeletePrayer = (id: string) => {
    const updated = StorageManager.deletePrayer(id);
    setPrayers([...updated]);
    handleCloudSync();
  };

  // Study Plans progress handler
  const handleUpdatePlanProgress = (progress: UserPlanProgress) => {
    const all = StorageManager.savePlanProgress(progress);
    setPlansProgress({ ...all });
    setStats(StorageManager.getStats());
    handleCloudSync();
  };

  // Bible Quiz completion handler -- also counts as the day's activity for
  // the reading streak (see StorageManager.recordQuizResult).
  const handleQuizComplete = (setId: string, correctCount: number, totalQuestions: number) => {
    StorageManager.recordQuizResult(setId, correctCount, totalQuestions);
    setQuizProgress(StorageManager.getQuizProgress());
    setStats(StorageManager.getStats());
    handleCloudSync();
  };

  const handleWordleWin = (xpEarned: number) => {
    StorageManager.recordWordleWin(xpEarned);
    setStats(StorageManager.getStats());
    handleCloudSync();
  };

  // The server is the source of truth for username uniqueness -- this just
  // reflects what it already accepted back into local user state.
  const handleUsernameSet = (username: string) => {
    setUser((prev) => (prev ? { ...prev, username } : prev));
  };

  const handleSaveCustomPlan = (plan: StudyPlan) => {
    const updated = StorageManager.saveCustomPlan(plan);
    setCustomPlans([...updated]);
    handleCloudSync();
  };

  // Discord Dispatchers -- config is server-side now (a single global
  // webhook, not per-user local storage), since the automatic daily post
  // is triggered by a server-side cron job that has no access to the browser.
  const handleSendDiscordWebhook = async (cfg: DiscordConfig): Promise<{ success: boolean; message: string; verse?: any }> => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    const res = await fetch('/api/discord/test-webhook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({
        webhookUrl: cfg.webhookUrl,
        language: cfg.language,
        customMessage: cfg.includeDevotionalSnippet ? undefined : 'Sent via Berean Study Bible'
      })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to dispatch to Discord');
    }
    return data;
  };

  const handleSendVerseToDiscord = async (verse: BibleVerse): Promise<{ success: boolean; message: string }> => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    const authHeader = token ? { Authorization: `Bearer ${token}` } : {};
    const cfgRes = await fetch('/api/discord/config', { headers: authHeader });
    const { config: cfg } = await cfgRes.json();
    const webhookUrl = cfg?.webhookUrl;
    if (!webhookUrl) {
      throw new Error('Please configure a Discord Webhook URL in the Discord Bot Hub tab first.');
    }

    const res = await fetch('/api/discord/test-webhook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader },
      body: JSON.stringify({
        webhookUrl: webhookUrl,
        language: cfg.language || 'both',
        verseRef: `${verse.bookNameEn} ${verse.chapter}:${verse.verse}`,
        customMessage: `Scripture Reflection from ${verse.bookNameEn} (${verse.bookNameAm})`
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to send to Discord');
    return data;
  };

  // Auth actions

  // Shared by login, register, and Google sign-in -- stores the session
  // token, updates the user in state, and (when the account already had
  // synced data, i.e. login/Google on a returning account) restores it.
  const applyAuthResponse = (data: { token: string; user: UserProfile; cloudData?: any }) => {
    localStorage.setItem(AUTH_TOKEN_KEY, data.token);
    setUser(data.user);
    // Merge rather than overwrite: anything done on this device before
    // signing in is kept alongside what the account already had.
    StorageManager.mergeWithCloudData(data.cloudData);
    reloadStateFromStorage();
    const position = data.cloudData?.lastReadPosition;
    if (position && (position.bookId !== selectedBookId || position.chapter !== selectedChapter)) {
      skipNextReadRecordRef.current = true;
      setSelectedBookId(position.bookId);
      setSelectedChapter(position.chapter);
    }
    handleCloudSync();
  };

  const handleLogin = async (email: string, pass: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pass })
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error };
    applyAuthResponse(data);
    return { success: true };
  };

  const handleRegister = async (email: string, pass: string, name: string) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pass, name, preferredLanguage: lang })
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error };

    localStorage.setItem(AUTH_TOKEN_KEY, data.token);
    setUser(data.user);
    handleCloudSync();
    return { success: true };
  };

  const handleGoogleLogin = async (credential: string) => {
    const res = await fetch('/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential })
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error };
    applyAuthResponse(data);
    return { success: true };
  };

  const handleLogout = () => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    setUser(null);
  };

  const bookmarkedIds = bookmarks.map(b => b.verseId);
  const notesIds = notes.map(n => n.verseId || '').filter(Boolean);

  return (
    <div className="min-h-screen bg-stone-100 dark:bg-[#121110] text-stone-900 dark:text-stone-100 flex flex-col font-sans selection:bg-amber-500 selection:text-white">
      
      {/* Top Header Navbar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        lang={lang}
        setLang={handleSetLang}
        isOnline={isOnline}
        isSyncing={isSyncing}
        onSync={handleCloudSync}
        streakDays={stats.streakDays}
        user={user}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      {/* "Add to Home Screen" / "Install" prompt for the PWA -- sits in
          normal document flow right below the header so it pushes page
          content down instead of floating over it (a fixed-position
          version collided with every tab's own colored hero banner). */}
      <InstallPrompt lang={lang} />

      {/* Daily streak-reminder push opt-in -- same in-flow pattern as
          InstallPrompt above, and only ever shows to a signed-in user with
          no active subscription yet. */}
      <NotificationPrompt lang={lang} user={user} />

      {/* Main View Router */}
      <div className="flex-1">
        {currentTab === 'bible' && (
          <BibleReader
            lang={lang}
            selectedBookId={selectedBookId}
            setSelectedBookId={setSelectedBookId}
            selectedChapter={selectedChapter}
            setSelectedChapter={setSelectedChapter}
            onSelectVerse={(v) => setActiveVerseForModal(v)}
            highlights={highlights}
            bookmarkedVerseIds={bookmarkedIds}
            notesVerseIds={notesIds}
          />
        )}

        {currentTab === 'devotionals' && (
          <DevotionalView
            lang={lang}
            onOpenPassageInBible={handleOpenPassageInBible}
            onSendDiscordVerse={!user?.isAdmin ? undefined : async (ref) => {
              // Both endpoints are admin-only, so they need the session
              // token -- without it this always failed with "Please sign in".
              const token = localStorage.getItem(AUTH_TOKEN_KEY);
              const authHeader: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
              const cfgRes = await fetch('/api/discord/config', { headers: authHeader });
              const cfgData = await cfgRes.json();
              if (!cfgRes.ok) throw new Error(cfgData.error || 'Only the site admin can post to Discord.');
              const cfg = cfgData.config;
              if (!cfg?.webhookUrl) {
                throw new Error('Please configure a Discord Webhook URL in the Discord Bot Hub tab first.');
              }
              const res = await fetch('/api/discord/test-webhook', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...authHeader },
                body: JSON.stringify({
                  webhookUrl: cfg.webhookUrl,
                  language: cfg.language || 'both',
                  verseRef: ref
                })
              });
              const data = await res.json();
              if (!res.ok) throw new Error(data.error || 'Failed');
              return data;
            }}
            onSaveReflectionNote={(title, content, tags) => {
              const newNote: NoteItem = {
                id: `note-devotional-${Date.now()}`,
                title,
                content,
                category: 'Reflection',
                tags,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              };
              handleSaveNote(newNote);
            }}
          />
        )}

        {currentTab === 'plans' && (
          <StudyPlansView
            lang={lang}
            onOpenPassageInBible={handleOpenPassageInBible}
            plansProgress={plansProgress}
            onUpdatePlanProgress={handleUpdatePlanProgress}
            customPlans={customPlans}
            onSaveCustomPlan={handleSaveCustomPlan}
          />
        )}

        {currentTab === 'journal' && (
          <ReflectionsPrayerJournal
            lang={lang}
            notes={notes}
            prayers={prayers}
            onSaveNote={handleSaveNote}
            onDeleteNote={handleDeleteNote}
            onSavePrayer={handleSavePrayer}
            onDeletePrayer={handleDeletePrayer}
            onOpenPassageInBible={handleOpenPassageInBible}
            isSyncing={isSyncing}
            onManualSync={handleCloudSync}
            lastSyncedAt={lastSyncedAt}
            user={user}
            onOpenAuth={() => setIsAuthModalOpen(true)}
          />
        )}

        {currentTab === 'quiz' && (
          <BibleQuiz
            lang={lang}
            stats={stats}
            quizProgress={quizProgress}
            onComplete={handleQuizComplete}
            onWordleWin={handleWordleWin}
          />
        )}

        {currentTab === 'friends' && (
          <FriendsHub
            lang={lang}
            user={user}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onUsernameSet={handleUsernameSet}
          />
        )}

        {currentTab === 'discord' && user?.isAdmin && (
          <DiscordBotHub
            lang={lang}
            onSendWebhookTest={handleSendDiscordWebhook}
          />
        )}

        {currentTab === 'ai' && (
          <AIStudyCompanion
            lang={lang}
            user={user}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onSaveToJournal={(title, content) => {
              const newNote: NoteItem = {
                id: `note-ai-${Date.now()}`,
                title,
                content,
                category: 'Study Note',
                tags: ['AI Study', 'Theology', 'Gemini'],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              };
              handleSaveNote(newNote);
              setCurrentTab('journal');
            }}
            onOpenPassageInBible={handleOpenPassageInBible}
          />
        )}
      </div>

      {/* Verse Action & AI Analysis Modal */}
      <VerseActionModal
        verse={activeVerseForModal}
        onClose={() => setActiveVerseForModal(null)}
        lang={lang}
        user={user}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onSaveNote={handleSaveVerseNote}
        onToggleBookmark={handleToggleBookmark}
        isBookmarked={activeVerseForModal ? bookmarkedIds.includes(activeVerseForModal.id) : false}
        currentHighlight={activeVerseForModal ? highlights.find(h => h.verseId === activeVerseForModal.id) : undefined}
        onSetHighlight={handleSetHighlight}
        onRemoveHighlight={handleRemoveHighlight}
        onSendDiscord={handleSendVerseToDiscord}
      />

      {/* User Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        lang={lang}
        user={user}
        onLogin={handleLogin}
        onRegister={handleRegister}
        onGoogleLogin={handleGoogleLogin}
        onLogout={handleLogout}
      />

      {/* Floating Audio Player & Narrator Controller */}
      <AudioPlayerBar appLang={lang} />

      {/* Global Minimal Footer */}
      <footer className="py-6 px-4 border-t border-stone-200 dark:border-stone-800 bg-white/60 dark:bg-stone-900/60 backdrop-blur-sm text-center text-xs text-stone-500 space-y-1">
        <p className="font-medium text-stone-700 dark:text-stone-300">
          Berean Bilingual Study Bible & Discord Guide • <span className="font-ethiopic">የቤሪያ መጽሐፍ ቅዱስ</span>
        </p>
        <p className="text-[11px] text-stone-400">
          King James Version / World English Bible (English) & መጽሐፍ ቅዱስ (አማርኛ) • Offline-First & Cloud-Synced
        </p>
      </footer>

    </div>
  );
};
export default App;
