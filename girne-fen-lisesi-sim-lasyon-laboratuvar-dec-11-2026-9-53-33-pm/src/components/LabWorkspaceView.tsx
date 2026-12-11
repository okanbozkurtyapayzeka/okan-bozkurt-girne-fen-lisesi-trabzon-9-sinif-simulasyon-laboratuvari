import { useCallback, useMemo, useState } from 'react';
import { Bot, CheckCircle2, ClipboardCheck, ExternalLink, HelpCircle } from 'lucide-react';
import { LAB_MODULES } from '../data/curriculumModules';
import { REFERENCES } from '../data/references';
import type { LabModuleMeta, LabReportRecord, SubjectId } from '../types/lab';
import { MathLabSimulator } from './labs/MathLabSimulator';
import { PhysicsLabSimulator } from './labs/PhysicsLabSimulator';
import { ChemLabSimulator } from './labs/ChemLabSimulator';
import { BioLabSimulator } from './labs/BioLabSimulator';

const INQUIRY_STEPS = [
  '1. Konuyu keşfet',
  '2. Bilimsel açıklamayı oku',
  '3. Deney amacını öğren',
  '4. Değişkenleri belirle',
  '5. Deney öncesi tahmin yap',
  '6. Deneyi başlat',
  '7. Değişkenleri değiştir',
  '8. Sonuçları gözlemle',
  '9. Grafik ve tabloları incele',
  '10. Bilimsel yorum yap',
  '11. Deney raporu oluştur',
  '12. Konu sınav sorularını çöz',
];

const SUBJECT_TITLES: Record<SubjectId, { title: string; subtitle: string }> = {
  matematik: {
    title: 'Matematik Laboratuvarı',
    subtitle: '9 Modül · Sayılar, Fonksiyon Grafikleri, Geometri, Algoritma, İstatistik ve Olasılık',
  },
  fizik: {
    title: 'Fizik Laboratuvarı',
    subtitle: '11 Modül · Vektörler, Hareket Grafikleri, Newton Yasaları, Akışkanlar ve Enerji',
  },
  kimya: {
    title: 'Kimya Laboratuvarı',
    subtitle: '13 Modül · 3D Atom ve Orbitaller, Periyodik Sistem, Bağlar ve Molekül İnşası',
  },
  biyoloji: {
    title: 'Biyoloji Laboratuvarı',
    subtitle: '11 Modül · 3D Hücre Modelleri, Sınıflandırma, Biyomoleküller ve Besin Testleri',
  },
};

interface LabWorkspaceViewProps {
  subject: SubjectId;
  activeModuleId: string;
  onSelectModule: (moduleId: string) => void;
  onSaveReport: (report: LabReportRecord) => void;
  onOpenModuleQuestions: (moduleId: string, subject: SubjectId) => void;
  onOpenAi: (module: LabModuleMeta, observation: string, prediction: string) => void;
}

export function LabWorkspaceView({
  subject,
  activeModuleId,
  onSelectModule,
  onSaveReport,
  onOpenModuleQuestions,
  onOpenAi,
}: LabWorkspaceViewProps) {
  const modules = useMemo(() => LAB_MODULES.filter((m) => m.subject === subject), [subject]);
  const activeModule = useMemo(
    () => modules.find((m) => m.id === activeModuleId) ?? modules[0],
    [modules, activeModuleId],
  );

  const [completedSteps, setCompletedSteps] = useState<number[]>([1, 2, 3, 4]);
  const [studentName, setStudentName] = useState('Girne Fen 9. Sınıf Öğrencisi');
  const [prediction, setPrediction] = useState('');
  const [observation, setObservation] = useState('');
  const [conclusion, setConclusion] = useState('');
  const [matchStatus, setMatchStatus] = useState<LabReportRecord['predictionMatched']>('doğrulandı');
  const [reportSavedMsg, setReportSavedMsg] = useState('');

  const handleObservationChange = useCallback((summary: string) => {
    setObservation(summary);
    setCompletedSteps((prev) => {
      const needed = [6, 7, 8, 9];
      const merged = new Set([...prev, ...needed]);
      return [...merged].sort((a, b) => a - b);
    });
  }, []);

  const toggleStep = (stepNum: number) => {
    setCompletedSteps((prev) =>
      prev.includes(stepNum) ? prev.filter((s) => s !== stepNum) : [...prev, stepNum].sort((a, b) => a - b),
    );
  };

  const moduleRefs = useMemo(
    () => REFERENCES.filter((r) => activeModule.referenceIds.includes(r.id)),
    [activeModule],
  );

  const handleCreateReport = (e: React.FormEvent) => {
    e.preventDefault();
    const record: LabReportRecord = {
      id: `rep-${Date.now()}`,
      createdAt: new Date().toLocaleString('tr-TR'),
      subject: activeModule.subject,
      moduleId: activeModule.id,
      moduleTitle: activeModule.title,
      curriculumCode: activeModule.curriculumCode,
      studentName: studentName.trim() || 'Öğrenci',
      prediction: prediction.trim() || 'Tahmin girilmedi.',
      observedData: observation || 'Simülasyon gözlem kaydı.',
      scientificConclusion: conclusion.trim() || activeModule.expectedInsight,
      predictionMatched: matchStatus,
      completedSteps: [...new Set([...completedSteps, 10, 11])].sort((a, b) => a - b),
    };
    onSaveReport(record);
    setCompletedSteps((prev) => [...new Set([...prev, 10, 11])].sort((a, b) => a - b));
    setReportSavedMsg('Deney raporunuz "Deney Raporlarım" sayfasına ve tarayıcı belleğine kaydedildi.');
    setTimeout(() => setReportSavedMsg(''), 4500);
  };

  const headerInfo = SUBJECT_TITLES[subject];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Lab Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="text-xs font-medium text-[#0284C7]">
            MEB Türkiye Yüzyılı Maarif Modeli · 9. Sınıf Sanal Deney Alanı
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1">{headerInfo.title}</h1>
          <p className="text-sm text-slate-600 mt-0.5">{headerInfo.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => onOpenAi(activeModule, observation, prediction)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#102A4C] rounded-lg whitespace-nowrap shrink-0"
        >
          <Bot className="w-4 h-4 text-[#06B6D4]" />
          Yapay Zekâ Asistanına Sor
        </button>
      </div>

      {/* Main Layout: Left Module Selector + Right Interactive Stage & 12-Step Inquiry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-3 space-y-1.5">
          <div className="px-2 py-1 text-xs font-semibold text-slate-500">
            Deney Modülleri ({modules.length})
          </div>
          {modules.map((m) => {
            const active = m.id === activeModule.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  onSelectModule(m.id);
                  setPrediction('');
                  setConclusion('');
                  setReportSavedMsg('');
                }}
                className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors ${
                  active
                    ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                    : 'bg-white text-slate-800 border-transparent hover:bg-slate-50 hover:border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold leading-snug">
                    {m.order}. {m.title}
                  </span>
                </div>
                <div className={`text-[11px] font-mono mt-0.5 ${active ? 'text-cyan-200' : 'text-slate-500'}`}>
                  {m.curriculumCode}
                  {m.curriculumTag === 'İleri Keşif' ? ' · İleri Keşif' : ''}
                </div>
              </button>
            );
          })}
        </aside>

        <section className="lg:col-span-9 space-y-6">
          {/* Module Identity & Curriculum Info */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[#0284C7]">{activeModule.themeName}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-slate-700">{activeModule.curriculumCode}</span>
                <span aria-hidden="true">·</span>
                <span className={activeModule.curriculumTag === 'İleri Keşif' ? 'font-semibold text-amber-700' : 'text-emerald-700 font-semibold'}>
                  {activeModule.curriculumTag}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onOpenModuleQuestions(activeModule.id, activeModule.subject)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                <HelpCircle className="w-3.5 h-3.5 text-[#0284C7]" />
                12. Konu Sınav Sorularını Çöz
              </button>
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#0B1F3A]">{activeModule.title}</h2>
              <p className="text-sm text-slate-600 mt-1">{activeModule.shortDesc}</p>
            </div>

            {/* Steps 1-4 Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1">
                <div className="font-semibold text-[#0B1F3A]">1–2. Keşif ve Bilimsel Açıklama</div>
                <p className="text-slate-700 leading-relaxed">{activeModule.scientificExplanation}</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1">
                <div className="font-semibold text-[#0B1F3A]">3–4. Deney Amacı ve Değişkenler</div>
                <div className="text-slate-700"><strong>Amaç:</strong> {activeModule.experimentGoal}</div>
                <div className="text-slate-700"><strong>Bağımsız:</strong> {activeModule.variables.independent}</div>
                <div className="text-slate-700"><strong>Bağımlı:</strong> {activeModule.variables.dependent}</div>
                <div className="text-slate-700"><strong>Kontrol:</strong> {activeModule.variables.controlled}</div>
              </div>
            </div>

            {/* Step 5: Pre-experiment prediction */}
            <div className="bg-[#F0FDFA] border border-[#99F6E4] rounded-xl p-4 space-y-2">
              <div className="text-xs font-bold text-[#0F766E]">
                5. Deney Öncesi Tahmin (Hipotezini Deneyden Önce Kaydet)
              </div>
              <p className="text-xs text-slate-700">{activeModule.defaultPredictionPrompt}</p>
              <input
                type="text"
                value={prediction}
                onChange={(e) => {
                  setPrediction(e.target.value);
                  if (e.target.value.trim().length > 3 && !completedSteps.includes(5)) {
                    setCompletedSteps((prev) => [...prev, 5].sort((a, b) => a - b));
                  }
                }}
                placeholder="Deneye başlamadan önce tahminini buraya yaz..."
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            {/* Steps 6-9: Live Interactive Simulation Stage */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0B1F3A]">
                  6–9. Etkileşimli Simülasyon, Değişken Kontrolü ve Canlı Grafikler
                </h3>
                <span className="text-xs font-mono text-slate-500">
                  Tamamlanan Aşama: {completedSteps.length}/12
                </span>
              </div>

              {subject === 'matematik' && (
                <MathLabSimulator moduleId={activeModule.id} onObservationChange={handleObservationChange} />
              )}
              {subject === 'fizik' && (
                <PhysicsLabSimulator moduleId={activeModule.id} onObservationChange={handleObservationChange} />
              )}
              {subject === 'kimya' && (
                <ChemLabSimulator moduleId={activeModule.id} onObservationChange={handleObservationChange} />
              )}
              {subject === 'biyoloji' && (
                <BioLabSimulator moduleId={activeModule.id} onObservationChange={handleObservationChange} />
              )}
            </div>

            {/* Prediction vs Observation Comparison & Step 10-11 Report Form */}
            <form onSubmit={handleCreateReport} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="text-xs font-bold text-[#0B1F3A]">
                10–11. Tahmin vs. Gözlem Karşılaştırması ve Deney Raporu Oluşturma
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="bg-white border border-slate-200 rounded-lg p-3">
                  <div className="text-slate-500 font-medium">Deney Öncesi Tahminin:</div>
                  <div className="text-slate-800 mt-1">{prediction.trim() || 'Henüz tahmin girilmedi (5. Adım).'}</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-3">
                  <div className="text-slate-500 font-medium">Anlık Deney Gözlemi:</div>
                  <div className="font-mono text-[#0284C7] mt-1">{observation || 'Değişkenleri oynatarak gözlem oluşturun.'}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="block text-xs text-slate-700">
                  Öğrenci Adı Soyadı
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </label>
                <label className="block text-xs text-slate-700">
                  Tahmin-Gözlem Karşılaştırma Sonucu
                  <select
                    value={matchStatus}
                    onChange={(e) => setMatchStatus(e.target.value as LabReportRecord['predictionMatched'])}
                    className="mt-1 w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="doğrulandı">Tahminim deneyle doğrulandı</option>
                    <option value="kısmen">Tahminim kısmen doğru çıktı</option>
                    <option value="revize-edildi">Gözlem sonucu tahminimi güncelledim</option>
                  </select>
                </label>
              </div>

              <label className="block text-xs text-slate-700">
                Bilimsel Yorumun ve Çıkarımın (Beklenen İlke: {activeModule.expectedInsight})
                <textarea
                  rows={2}
                  value={conclusion}
                  onChange={(e) => setConclusion(e.target.value)}
                  placeholder="Deneyde değiştirdiğin değişkenlerin sonucu neden ve nasıl etkilediğini özetle..."
                  className="mt-1 w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg"
                >
                  <ClipboardCheck className="w-4 h-4" />
                  Deney Raporunu Kaydet
                </button>
                {reportSavedMsg && (
                  <span className="text-xs font-semibold text-emerald-700">{reportSavedMsg}</span>
                )}
              </div>
            </form>

            {/* 12-Step Interactive Checklist */}
            <div className="border-t border-slate-200 pt-4">
              <div className="text-xs font-semibold text-slate-600 mb-2">12 Aşamalı Ortak Öğrenme İzleme Çizelgesi:</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5">
                {INQUIRY_STEPS.map((label, idx) => {
                  const num = idx + 1;
                  const done = completedSteps.includes(num);
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => (num === 12 ? onOpenModuleQuestions(activeModule.id, activeModule.subject) : toggleStep(num))}
                      className={`px-2.5 py-1.5 rounded-lg border text-left text-[11px] flex items-center gap-1.5 transition-colors ${
                        done
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-medium'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${done ? 'text-emerald-600' : 'text-slate-300'}`} />
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Module-Specific Academic References */}
            <div className="border-t border-slate-200 pt-4">
              <div className="text-xs font-bold text-[#0B1F3A] mb-2">Bu Modülde Kullanılan Bilimsel Kaynaklar</div>
              <ul className="space-y-1.5 text-xs">
                {moduleRefs.map((ref) => (
                  <li key={ref.id} className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                    <div>
                      <span className="font-semibold text-slate-800">{ref.title}</span>
                      <span className="text-slate-500"> · {ref.institution} ({ref.publishYear})</span>
                    </div>
                    {ref.url.startsWith('http') && (
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#0284C7] hover:underline font-medium shrink-0"
                      >
                        Kaynağa Git <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
