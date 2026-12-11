import { useMemo, useState } from 'react';
import { QUESTION_BANK } from '../data/questionBank';
import type { DifficultyLevel, QuestionType, SubjectId } from '../types/lab';

interface QuestionBankViewProps {
  initialSubject?: SubjectId | 'all';
  initialModuleId?: string;
}

const QUESTION_TYPES: Array<QuestionType | 'Tümü'> = [
  'Tümü',
  'Çoktan Seçmeli',
  'Açık Uçlu',
  'Kısa Cevaplı',
  'Grafik Yorumlama',
  'Tablo Yorumlama',
  'Deney Değerlendirme',
  'Görsel Analiz',
  'Neden-Sonuç İlişkisi',
  'Yeni Nesil Beceri Temelli',
];

export function QuestionBankView({ initialSubject = 'all', initialModuleId = '' }: QuestionBankViewProps) {
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubject);
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'Tümü'>('Tümü');
  const [typeFilter, setTypeFilter] = useState<QuestionType | 'Tümü'>('Tümü');
  const [moduleFilter, setModuleFilter] = useState<string>(initialModuleId);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});

  const filteredQuestions = useMemo(() => {
    return QUESTION_BANK.filter((q) => {
      if (subjectFilter !== 'all' && q.subject !== subjectFilter) return false;
      if (difficultyFilter !== 'Tümü' && q.difficulty !== difficultyFilter) return false;
      if (typeFilter !== 'Tümü' && q.type !== typeFilter) return false;
      if (moduleFilter && q.moduleId !== moduleFilter) return false;
      return true;
    });
  }, [subjectFilter, difficultyFilter, typeFilter, moduleFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <div className="text-xs font-medium text-[#0284C7]">MEB Öğrenme Çıktılarıyla İlişkilendirilmiş Özgün Ölçme Sistemi</div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1">9. Sınıf Soru Bankası ve Sınav Modülü</h1>
        <p className="text-sm text-slate-600 mt-1">
          Her soru MEB Türkiye Yüzyılı Maarif Modeli öğrenme çıktısı kodu, zorluk seviyesi, cevap anahtarı ve ayrıntılı bilimsel çözümle birlikte sunulur.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Ders Alanı</label>
          <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-lg">
            {([
              ['all', 'Tümü'],
              ['matematik', 'Matematik'],
              ['fizik', 'Fizik'],
              ['kimya', 'Kimya'],
              ['biyoloji', 'Biyoloji'],
            ] as const).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSubjectFilter(id);
                  setModuleFilter('');
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md ${
                  subjectFilter === id ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="qb-type" className="block text-xs font-semibold text-slate-600 mb-1">
            Soru Türü
          </label>
          <select
            id="qb-type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as QuestionType | 'Tümü')}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
          >
            {QUESTION_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="qb-diff" className="block text-xs font-semibold text-slate-600 mb-1">
            Zorluk Seviyesi
          </label>
          <div className="flex gap-2">
            <select
              id="qb-diff"
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as DifficultyLevel | 'Tümü')}
              className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
            >
              <option value="Tümü">Tümü</option>
              <option value="Temel">Temel</option>
              <option value="Orta">Orta</option>
              <option value="İleri (Fen Lisesi)">İleri (Fen Lisesi)</option>
            </select>
            {moduleFilter && (
              <button
                type="button"
                onClick={() => setModuleFilter('')}
                className="px-3 py-2 text-xs font-medium bg-slate-100 border border-slate-300 rounded-lg hover:bg-slate-200 whitespace-nowrap"
              >
                Modül Filtresini Temizle
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Question Cards */}
      {filteredQuestions.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
          Seçilen filtrelere uygun soru bulunamadı. Filtreleri genişleterek tüm soruları görüntüleyebilirsiniz.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQuestions.map((q, idx) => {
            const userAns = answers[q.id] ?? '';
            const isChecked = Boolean(checkedIds[q.id]);
            const isCorrect =
              userAns.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();

            return (
              <article key={q.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[#0B1F3A]">Soru {idx + 1}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize font-medium text-[#0284C7]">{q.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-slate-700">{q.curriculumCode}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>{q.type}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-700">{q.difficulty}</span>
                  </div>
                </div>

                <p className="text-sm font-medium text-[#0B1F3A] leading-relaxed">{q.stem}</p>

                {q.options ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt) => {
                      const selected = userAns === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                          className={`text-left px-3.5 py-2.5 text-xs rounded-lg border transition-colors ${
                            selected
                              ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                              : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-[#0284C7]'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <input
                    type="text"
                    value={userAns}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="Yanıtınızı buraya yazın..."
                    aria-label={`Soru ${idx + 1} yanıtı`}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
                  />
                )}

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setCheckedIds((prev) => ({ ...prev, [q.id]: true }))}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg"
                  >
                    Cevabı Kontrol Et ve Çözümü Gör
                  </button>
                </div>

                {isChecked && (
                  <div
                    className={`rounded-lg border p-3.5 text-xs space-y-1.5 ${
                      q.type === 'Açık Uçlu'
                        ? 'bg-slate-50 border-slate-200 text-slate-800'
                        : isCorrect
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                          : 'bg-amber-50 border-amber-200 text-amber-950'
                    }`}
                  >
                    <div className="font-bold">
                      {q.type === 'Açık Uçlu'
                        ? 'Örnek Ölçme Anahtarı:'
                        : isCorrect
                          ? 'Doğru Yanıt!'
                          : `Beklenen Cevap: ${q.correctAnswer}`}
                    </div>
                    {q.type === 'Açık Uçlu' && <div className="font-medium">{q.correctAnswer}</div>}
                    <div>
                      <strong>Bilimsel Açıklama:</strong> {q.explanation}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
