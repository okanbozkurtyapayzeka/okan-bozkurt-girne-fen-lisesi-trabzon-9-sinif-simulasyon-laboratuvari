import { useMemo, useState } from 'react';
import { Download, ExternalLink, Printer, Search, Trash2 } from 'lucide-react';
import { GLOSSARY_TERMS } from '../data/glossary';
import { REFERENCES } from '../data/references';
import type { LabReportRecord, ReferenceCategory, SubjectId } from '../types/lab';

export function ReportsView({
  reports,
  onDeleteReport,
}: {
  reports: LabReportRecord[];
  onDeleteReport: (id: string) => void;
}) {
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(reports, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `girne-fen-deney-raporlari-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="text-xs font-medium text-[#0284C7]">Tarayıcı Belleği (LocalStorage) Kalıcı Öğrenci Portfolyosu</div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1">Deney Raporlarım</h1>
        </div>
        <div className="flex gap-2 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            <Printer className="w-4 h-4" /> Yazdır / PDF
          </button>
          <button
            type="button"
            onClick={exportJson}
            disabled={reports.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#102A4C] disabled:opacity-40"
          >
            <Download className="w-4 h-4" /> JSON İndir
          </button>
        </div>
      </div>

      {reports.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
          <div className="text-base font-semibold text-[#0B1F3A]">Henüz kayıtlı deney raporunuz bulunmuyor</div>
          <p className="text-xs text-slate-600 max-w-lg mx-auto">
            Matematik, Fizik, Kimya veya Biyoloji laboratuvarlarından bir deney seçip 5. adımda tahmininizi yazın, simülasyonu çalıştırın ve 11. adımda "Deney Raporunu Kaydet" butonuna basın.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((rep) => (
            <article key={rep.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="capitalize font-semibold text-[#0284C7]">{rep.subject}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-slate-700">{rep.curriculumCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>{rep.createdAt}</span>
                  <span aria-hidden="true">·</span>
                  <span>Öğrenci: {rep.studentName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteReport(rep.id)}
                  aria-label={`${rep.moduleTitle} raporunu sil`}
                  className="no-print inline-flex items-center gap-1 text-red-600 hover:text-red-800 font-medium"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Sil
                </button>
              </div>
              <h2 className="text-lg font-bold text-[#0B1F3A]">{rep.moduleTitle}</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <div className="font-semibold text-slate-600">Deney Öncesi Tahmin</div>
                  <p className="text-slate-800 mt-1">{rep.prediction}</p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <div className="font-semibold text-slate-600">Ölçülen Gözlem Verisi</div>
                  <p className="font-mono text-[#0284C7] mt-1">{rep.observedData}</p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <div className="font-semibold text-slate-600">Bilimsel Yorum ({rep.predictionMatched})</div>
                  <p className="text-slate-800 mt-1">{rep.scientificConclusion}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function GlossaryView() {
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState<SubjectId | 'all'>('all');

  const terms = useMemo(() => {
    return GLOSSARY_TERMS.filter((t) => {
      if (subject !== 'all' && t.subject !== subject) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return t.term.toLowerCase().includes(q) || t.definition.toLowerCase().includes(q);
      }
      return true;
    });
  }, [query, subject]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <div className="text-xs font-medium text-[#0284C7]">9. Sınıf Fen Lisesi Kavram Dizini</div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1">Bilimsel Sözlük</h1>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Terim veya tanım ara (ör. Osmoz, İvme, Orbital)..."
            aria-label="Sözlükte ara"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>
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
              onClick={() => setSubject(id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                subject === id ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {terms.map((item) => (
          <div key={item.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
              <span className="capitalize font-semibold text-[#0284C7]">{item.subject}</span>
              <span className="font-mono">{item.curriculumCode}</span>
            </div>
            <h2 className="text-base font-bold text-[#0B1F3A]">{item.term}</h2>
            <p className="text-xs text-slate-700 leading-relaxed">{item.definition}</p>
            {item.formulaOrUnit && (
              <div className="font-mono text-xs text-[#0D9488] pt-1">{item.formulaOrUnit}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const REF_SECTIONS: Array<{ title: string; categories: ReferenceCategory[] }> = [
  { title: 'Matematik Kaynakçası', categories: ['matematik'] },
  { title: 'Fizik Kaynakçası', categories: ['fizik'] },
  { title: 'Kimya Kaynakçası', categories: ['kimya'] },
  { title: 'Biyoloji Kaynakçası ve Bilimsel Yayınlar', categories: ['biyoloji', 'bilimsel-yayin'] },
  { title: 'MEB ve Resmî Eğitim Kaynakları', categories: ['meb'] },
  { title: 'Kullanılan Görseller ve Lisansları', categories: ['gorsel-lisans'] },
  { title: 'Simülasyon ve Yazılım Teknolojileri', categories: ['teknik', 'etkilesimli'] },
];

export function BibliographyView() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="border-b border-slate-200 pb-4">
        <div className="text-xs font-medium text-[#0284C7]">Akademik Doğruluk ve Birincil Kaynak Disiplini</div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1">
          BİLİMSEL KAYNAKÇA VE REFERANSLAR
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Bu platformda sunulan tüm müfredat kodları, formüller, bilimsel açıklamalar ve yazılımsal simülasyonlar yalnızca aşağıda listelenen doğrulanmış birincil kaynaklara dayanmaktadır.
        </p>
      </div>

      <div className="space-y-8">
        {REF_SECTIONS.map((sec) => {
          const items = REFERENCES.filter((r) => sec.categories.includes(r.category));
          if (items.length === 0) return null;
          return (
            <section key={sec.title} className="space-y-3">
              <h2 className="text-lg font-bold text-[#0B1F3A] border-b border-slate-200 pb-2">{sec.title}</h2>
              <div className="grid grid-cols-1 gap-3">
                {items.map((ref) => (
                  <article key={ref.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#0B1F3A]">{ref.title}</h3>
                      {ref.url.startsWith('http') ? (
                        <a
                          href={ref.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#0284C7] hover:underline font-semibold"
                        >
                          {ref.url} <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <span className="font-mono text-slate-500">{ref.url}</span>
                      )}
                    </div>
                    <div className="text-slate-600">
                      <strong>Kurum:</strong> {ref.institution} · <strong>Yazar / Birim:</strong> {ref.authorOrUnit} ·{' '}
                      <strong>Yayın Tarihi:</strong> {ref.publishYear} · <strong>Erişim Tarihi:</strong> {ref.accessDate}
                    </div>
                    <div className="text-slate-700">
                      <strong>Kullanıldığı Modül / İçerik:</strong> {ref.usedIn}
                    </div>
                    {ref.license && (
                      <div className="text-emerald-700 font-medium">
                        <strong>Lisans:</strong> {ref.license}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export function AboutProjectView() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6">
        <img
          src="/assets/aistudio/girne.01_415c2014.jpg"
          alt="Girne Koleji Kurumsal Logosu"
          className="w-24 h-24 rounded-xl object-cover border border-white/20 shrink-0"
        />
        <div className="space-y-2">
          <div className="text-xs font-mono text-cyan-300">Trabzon Girne Fen Lisesi · Bilim ve Yapay Zekâ Girişimi</div>
          <h1 className="text-xl sm:text-2xl font-bold">
            OKAN BOZKURT – GİRNE FEN LİSESİ 9. SINIF SİMÜLASYON LABORATUVARI PROJESİ
          </h1>
          <p className="text-sm text-slate-200">
            Proje Tasarımcısı ve Fikir Sahibi: <strong className="text-white">OKAN BOZKURT</strong>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2 text-sm text-slate-700">
          <h2 className="text-lg font-bold text-[#0B1F3A]">Projenin Vizyonu ve Öğrenci Proje Ekipleri</h2>
          <p>
            Bu dijital bilim merkezi, 9. sınıf öğrencilerinin Matematik, Fizik, Kimya ve Biyoloji derslerini yalnızca okuyarak değil; değişkenleri değiştirip tahminlerini test ederek, 2D grafikler ve 3D WebGL modeller üzerinde inceleyerek öğrenmesini amaçlar.
          </p>
          <p>
            Aynı zamanda Trabzon Girne Fen Lisesi bünyesinde yapay zekâ farkındalığı oluşturmak ve fizik, kimya, biyoloji, matematik alanlarında kendi simülasyonlarını geliştiren öğrenci AR-GE ekipleri kurmak için açık kaynaklı bir başlangıç platformu olarak tasarlanmıştır.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-xs text-slate-700">
          <h2 className="text-lg font-bold text-[#0B1F3A]">Statik Yayınlama ve Dağıtım Rehberi (Cloudflare Pages / GitHub Pages)</h2>
          <p>
            Uygulamanın tüm temel simülasyonları tamamen tarayıcı içinde çalışır ve <code className="font-mono bg-slate-100 px-1 rounded">dist/</code> klasöründe reklamsız, rozetsiz, tek giriş noktalı (<code className="font-mono bg-slate-100 px-1 rounded">index.html</code>) statik web paketi olarak derlenir.
          </p>
          <ol className="list-decimal pl-4 space-y-1.5">
            <li><strong>Paketi İndirin:</strong> Proje çıktısı olan <code className="font-mono">girne-fen-simlab-static.zip</code> paketini bilgisayarınıza indirin veya <code className="font-mono">npm run build</code> çıktısındaki <code className="font-mono">dist/</code> klasörünü kullanın.</li>
            <li><strong>Cloudflare Pages Direct Upload:</strong> Cloudflare hesabınızla <em>Workers &amp; Pages → Create → Pages → Upload Assets</em> adımına girip <code className="font-mono">dist/</code> klasörünü sürükleyin (Ücretsiz planda sınırsız bant genişliği, reklam yok, HTTPS otomatik).</li>
            <li><strong>Alternatif (GitHub Pages):</strong> Depoyu GitHub’a yükleyip <em>Settings → Pages</em> üzerinden <code className="font-mono">dist</code> yayınlayın.</li>
          </ol>
          <a
            href="/downloads/girne-fen-simlab-static.zip"
            download="girne-fen-simlab-static.zip"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg"
          >
            <Download className="w-4 h-4" /> Statik HTML ZIP Paketini İndir
          </a>
        </div>
      </div>
    </div>
  );
}
