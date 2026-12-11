import { useEffect, useState } from 'react';
import { Bot } from 'lucide-react';
import { LAB_MODULES } from './data/curriculumModules';
import type { LabModuleMeta, LabReportRecord, PageId, SubjectId } from './types/lab';
import { HomeView } from './components/HomeView';
import { LabWorkspaceView } from './components/LabWorkspaceView';
import { QuestionBankView } from './components/QuestionBankView';
import {
  AboutProjectView,
  BibliographyView,
  GlossaryView,
  ReportsView,
} from './components/ReportsGlossaryRefsView';
import { AiAssistantDrawer } from './components/AiAssistantDrawer';

const REPORTS_STORAGE_KEY = 'girne_fen_simlab_reports_v1';

const SECONDARY_TABS: Array<{ id: PageId; label: string }> = [
  { id: 'home', label: 'Ana Sayfa' },
  { id: 'matematik', label: 'Matematik Laboratuvarı' },
  { id: 'fizik', label: 'Fizik Laboratuvarı' },
  { id: 'kimya', label: 'Kimya Laboratuvarı' },
  { id: 'biyoloji', label: 'Biyoloji Laboratuvarı' },
  { id: 'soru-bankasi', label: 'Soru Bankası' },
  { id: 'raporlar', label: 'Deney Raporlarım' },
  { id: 'sozluk', label: 'Bilimsel Sözlük' },
  { id: 'kaynakca', label: 'Kaynakça ve Referanslar' },
  { id: 'hakkinda', label: 'Proje Hakkında' },
];

export default function App() {
  const [page, setPage] = useState<PageId>('home');
  const [activeModuleBySubject, setActiveModuleBySubject] = useState<Record<SubjectId, string>>({
    matematik: 'mat-grafik',
    fizik: 'fiz-hareket',
    kimya: 'kim-3d-atom',
    biyoloji: 'biy-bitki-hucresi',
  });
  const [qbFilter, setQbFilter] = useState<{ subject: SubjectId | 'all'; moduleId: string }>({
    subject: 'all',
    moduleId: '',
  });
  const [reports, setReports] = useState<LabReportRecord[]>(() => {
    try {
      const saved = localStorage.getItem(REPORTS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as LabReportRecord[]) : [];
    } catch {
      return [];
    }
  });

  const [aiOpen, setAiOpen] = useState(false);
  const [aiContext, setAiContext] = useState<{
    module?: LabModuleMeta;
    observation: string;
    prediction: string;
  }>({ observation: '', prediction: '' });

  useEffect(() => {
    try {
      localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(reports));
    } catch {
      // Ignore storage quota errors
    }
  }, [reports]);

  // Support ?autostart=1 or ?sayfa=... deep links
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      setPage('kimya');
    }
  }, []);

  const handleOpenLab = (subject: SubjectId, moduleId?: string) => {
    if (moduleId) {
      setActiveModuleBySubject((prev) => ({ ...prev, [subject]: moduleId }));
    }
    setPage(subject);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveReport = (report: LabReportRecord) => {
    setReports((prev) => [report, ...prev]);
  };

  const handleDeleteReport = (id: string) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
  };

  const handleOpenModuleQuestions = (moduleId: string, subject: SubjectId) => {
    setQbFilter({ subject, moduleId });
    setPage('soru-bankasi');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isLabPage = page === 'matematik' || page === 'fizik' || page === 'kimya' || page === 'biyoloji';
  const currentSubject = isLabPage ? (page as SubjectId) : undefined;
  const currentModule = currentSubject
    ? LAB_MODULES.find((m) => m.id === activeModuleBySubject[currentSubject])
    : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0B1F3A]">
      {/* Top Bar Contract: 3 zones (Brand wordmark — 5 concise links — 1 primary CTA) */}
      <header className="bg-[#0B1F3A] text-white border-b border-slate-800 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setPage('home')}
            className="text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            Girne Fen SimLab
          </button>

          <nav aria-label="Ana menü" className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-200">
            <button
              type="button"
              onClick={() => setPage('home')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${page === 'home' ? 'text-cyan-300 underline underline-offset-4' : ''}`}
            >
              Ana Sayfa
            </button>
            <button
              type="button"
              onClick={() => setPage('matematik')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${isLabPage ? 'text-cyan-300 underline underline-offset-4' : ''}`}
            >
              Laboratuvarlar
            </button>
            <button
              type="button"
              onClick={() => {
                setQbFilter({ subject: 'all', moduleId: '' });
                setPage('soru-bankasi');
              }}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${page === 'soru-bankasi' ? 'text-cyan-300 underline underline-offset-4' : ''}`}
            >
              Soru Bankası
            </button>
            <button
              type="button"
              onClick={() => setPage('kaynakca')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${page === 'kaynakca' ? 'text-cyan-300 underline underline-offset-4' : ''}`}
            >
              Kaynakça
            </button>
            <button
              type="button"
              onClick={() => setPage('hakkinda')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${page === 'hakkinda' ? 'text-cyan-300 underline underline-offset-4' : ''}`}
            >
              Proje Hakkında
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                setAiContext({ module: currentModule, observation: '', prediction: '' });
                setAiOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0B1F3A] bg-[#06B6D4] hover:bg-[#22D3EE] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Bot className="w-3.5 h-3.5" />
              Bilimsel Asistan
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Navigation Strip for all 10 required pages */}
      <div className="bg-white border-b border-slate-200 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center md:flex-wrap gap-1 overflow-x-auto md:overflow-visible">
          {SECONDARY_TABS.map((tab) => {
            const active = page === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (tab.id === 'soru-bankasi') setQbFilter({ subject: 'all', moduleId: '' });
                  setPage(tab.id);
                }}
                className={`px-2.5 py-1 text-[11.5px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0B1F3A] text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B1F3A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1">
        {page === 'home' && (
          <HomeView
            onOpenLab={handleOpenLab}
            onNavigate={(p) => setPage(p)}
            reportCount={reports.length}
          />
        )}

        {isLabPage && currentSubject && (
          <LabWorkspaceView
            subject={currentSubject}
            activeModuleId={activeModuleBySubject[currentSubject]}
            onSelectModule={(modId) =>
              setActiveModuleBySubject((prev) => ({ ...prev, [currentSubject]: modId }))
            }
            onSaveReport={handleSaveReport}
            onOpenModuleQuestions={handleOpenModuleQuestions}
            onOpenAi={(mod, obs, pred) => {
              setAiContext({ module: mod, observation: obs, prediction: pred });
              setAiOpen(true);
            }}
          />
        )}

        {page === 'soru-bankasi' && (
          <QuestionBankView
            key={`${qbFilter.subject}-${qbFilter.moduleId}`}
            initialSubject={qbFilter.subject}
            initialModuleId={qbFilter.moduleId}
          />
        )}

        {page === 'raporlar' && (
          <ReportsView reports={reports} onDeleteReport={handleDeleteReport} />
        )}

        {page === 'sozluk' && <GlossaryView />}

        {page === 'kaynakca' && <BibliographyView />}

        {page === 'hakkinda' && <AboutProjectView />}
      </main>

      {/* Clean Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-xs text-slate-600 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <strong>OKAN BOZKURT</strong> – Trabzon Girne Fen Lisesi 9. Sınıf Simülasyon Laboratuvarı Projesi
          </div>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => setPage('kaynakca')} className="hover:text-[#0284C7]">
              Bilimsel Kaynakça
            </button>
            <button type="button" onClick={() => setPage('sozluk')} className="hover:text-[#0284C7]">
              Bilimsel Sözlük
            </button>
            <button type="button" onClick={() => setPage('hakkinda')} className="hover:text-[#0284C7]">
              Yayınlama ve Paket
            </button>
          </div>
        </div>
      </footer>

      <AiAssistantDrawer
        isOpen={aiOpen}
        onClose={() => setAiOpen(false)}
        activeModule={aiContext.module ?? currentModule}
        currentObservation={aiContext.observation}
        prediction={aiContext.prediction}
      />
    </div>
  );
}
