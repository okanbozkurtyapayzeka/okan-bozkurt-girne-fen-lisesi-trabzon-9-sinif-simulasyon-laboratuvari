import { ArrowRight, Atom, Calculator, Dna, Zap } from 'lucide-react';
import { LAB_MODULES } from '../data/curriculumModules';
import type { PageId, SubjectId } from '../types/lab';

interface HomeViewProps {
  onOpenLab: (subject: SubjectId, moduleId?: string) => void;
  onNavigate: (page: PageId) => void;
  reportCount: number;
}

const LAB_CARDS: Array<{
  id: SubjectId;
  title: string;
  count: number;
  themes: string;
  highlight: string;
  icon: typeof Calculator;
}> = [
  {
    id: 'matematik',
    title: 'Matematik Laboratuvarı',
    count: 9,
    themes: 'MAT.9.1 – MAT.9.7',
    highlight: 'Parametrik fonksiyon grafikleri, üçgen geometrisi, algoritma mantık kapıları, istatistik ve olasılık simülasyonu.',
    icon: Calculator,
  },
  {
    id: 'fizik',
    title: 'Fizik Laboratuvarı',
    count: 11,
    themes: 'FİZ.9.1 – FİZ.9.4',
    highlight: 'Vektör toplama, eşzamanlı hareket-grafik pisti, F=m·a kuvvet dinamiği, sıvı-gaz basıncı, kaldırma kuvveti ve enerji.',
    icon: Zap,
  },
  {
    id: 'kimya',
    title: 'Kimya Laboratuvarı',
    count: 13,
    themes: 'KİM.9.1 – KİM.9.3',
    highlight: '3D etkileşimli atom inşası, 3D s ve p orbitalleri, periyodik trend grafikleri ve sürükle-bırak molekül laboratuvarı.',
    icon: Atom,
  },
  {
    id: 'biyoloji',
    title: 'Biyoloji Laboratuvarı',
    count: 11,
    themes: 'BİY.9.1 – BİY.9.2',
    highlight: '3D döndürülebilir Bitki, Hayvan ve Prokaryot hücre modelleri, enzim kinetiği, osmoz ve sanal besin ayıraç testleri.',
    icon: Dna,
  },
];

export function HomeView({ onOpenLab, onNavigate, reportCount }: HomeViewProps) {
  const mathCount = LAB_MODULES.filter((m) => m.subject === 'matematik').length;
  const physCount = LAB_MODULES.filter((m) => m.subject === 'fizik').length;
  const chemCount = LAB_MODULES.filter((m) => m.subject === 'kimya').length;
  const bioCount = LAB_MODULES.filter((m) => m.subject === 'biyoloji').length;

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Banner */}
      <section className="bg-[#0B1F3A] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/girne.01_415c2014.jpg"
                alt="Girne Koleji Resmi Kurum Logosu"
                className="w-14 h-14 rounded-xl object-cover border border-white/20 shrink-0"
              />
              <div className="text-xs text-cyan-200 leading-snug">
                <div className="font-semibold text-white">Trabzon Girne Fen Lisesi · Dijital Bilim Merkezi</div>
                <div>MEB Türkiye Yüzyılı Maarif Modeli (2026–2027)</div>
              </div>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-tight text-balance">
              OKAN BOZKURT – GİRNE FEN LİSESİ 9. SINIF SİMÜLASYON LABORATUVARI PROJESİ
            </h1>

            <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
              9. sınıf Matematik, Fizik, Kimya ve Biyoloji derslerini ezberden çıkarıp değişken değiştirerek, 2D grafikler okuyarak, 3D atom ve hücre modellerini inceleyerek ve bilimsel hipotezleri test ederek öğrenin.
            </p>

            <div className="text-xs text-cyan-300 font-medium">
              Proje Tasarımcısı ve Fikir Sahibi: <span className="text-white font-bold">OKAN BOZKURT</span>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenLab('fizik')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#06B6D4] text-[#0B1F3A] hover:bg-[#22D3EE] rounded-lg transition-colors whitespace-nowrap"
              >
                Deneylere Başla <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('kaynakca')}
                className="px-5 py-2.5 text-sm font-semibold bg-white/10 text-white hover:bg-white/20 border border-white/20 rounded-lg transition-colors whitespace-nowrap"
              >
                Bilimsel Kaynakça
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#102A4C] border border-white/10 rounded-2xl p-6 flex flex-col justify-between space-y-5">
            <div>
              <div className="text-xs font-mono text-cyan-300">Simülasyon Envanteri</div>
              <div className="text-xl font-bold mt-1">44 Etkileşimli Deney Modülü</div>
              <p className="text-xs text-slate-300 mt-1">
                Her deneyde 12 aşamalı bilimsel sorgulama döngüsü, tahmin-gözlem karşılaştırması ve raporlama yer alır.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
              <div className="bg-[#0B1F3A] border border-white/10 rounded-xl p-3">
                <div className="text-xs text-slate-300">Matematik</div>
                <div className="text-2xl font-bold text-cyan-300">{mathCount} Modül</div>
              </div>
              <div className="bg-[#0B1F3A] border border-white/10 rounded-xl p-3">
                <div className="text-xs text-slate-300">Fizik</div>
                <div className="text-2xl font-bold text-cyan-300">{physCount} Modül</div>
              </div>
              <div className="bg-[#0B1F3A] border border-white/10 rounded-xl p-3">
                <div className="text-xs text-slate-300">Kimya (3D)</div>
                <div className="text-2xl font-bold text-cyan-300">{chemCount} Modül</div>
              </div>
              <div className="bg-[#0B1F3A] border border-white/10 rounded-xl p-3">
                <div className="text-xs text-slate-300">Biyoloji (3D)</div>
                <div className="text-2xl font-bold text-cyan-300">{bioCount} Modül</div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-300 border-t border-white/10 pt-3">
              <span>Kayıtlı Deney Raporların: <strong className="text-white font-mono">{reportCount}</strong></span>
              <button type="button" onClick={() => onNavigate('raporlar')} className="text-cyan-300 hover:underline font-medium">
                Raporlara Git
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Laboratuvar Kartları */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-[#0B1F3A]">Dört Temel Bilim Laboratuvarı</h2>
            <p className="text-sm text-slate-600">
              İncelemek istediğiniz dersi seçerek doğrudan deney sahnesine ve 12 aşamalı öğrenme akışına geçin.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {LAB_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:border-[#0284C7] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#0284C7] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-mono text-slate-500">{card.themes}</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#0B1F3A]">{card.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{card.highlight}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenLab(card.id)}
                  className="w-full py-2 px-3 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#102A4C] rounded-lg inline-flex items-center justify-center gap-1.5"
                >
                  Laboratuvara Gir ({card.count} Deney) <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Konu - Simülasyon Eşleştirme ve Müfredat Özeti (Aşama 3) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
        <h2 className="text-2xl font-bold text-[#0B1F3A]">MEB 9. Sınıf Müfredat – Simülasyon Eşleştirme Özeti</h2>
        <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Ders</th>
                <th className="px-4 py-3 font-semibold">TYMM Temaları &amp; Öğrenme Çıktısı Kodları</th>
                <th className="px-4 py-3 font-semibold">Temel Simülasyon Araçları</th>
                <th className="px-4 py-3 font-semibold">İleri Keşif Ayrımı</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="px-4 py-3 font-bold text-[#0B1F3A]">Matematik</td>
                <td className="px-4 py-3 font-mono">MAT.9.1 – MAT.9.7 (7 Tema, 20 Çıktı)</td>
                <td className="px-4 py-3">Sayı doğrusu, parametrik grafikler, üçgen/benzerlik, mantık kapıları, olasılık</td>
                <td className="px-4 py-3">Parabol f(x)=x² dönüşümleri ileri keşif olarak ayrıldı</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-bold text-[#0B1F3A]">Fizik</td>
                <td className="px-4 py-3 font-mono">FİZ.9.1 – FİZ.9.4 (4 Ünite, 24 Çıktı)</td>
                <td className="px-4 py-3">Vektör düzlemi, hareket pisti, Newton dinamiği, basınç, Arşimet tankı, enerji</td>
                <td className="px-4 py-3">x-t eğim, v-t alan ve sabit ivme analizleri ileri keşif etiketli</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-bold text-[#0B1F3A]">Kimya</td>
                <td className="px-4 py-3 font-mono">KİM.9.1 – KİM.9.3 (3 Tema, 23 Çıktı)</td>
                <td className="px-4 py-3">3D Atom, 3D s/p orbitalleri, periyodik tablo trendleri, sürükle-bırak molekül</td>
                <td className="px-4 py-3">Tüm 9. sınıf bağ, Lewis ve orbital sınırları TYMM uyumlu</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-bold text-[#0B1F3A]">Biyoloji</td>
                <td className="px-4 py-3 font-mono">BİY.9.1 – BİY.9.2 (2 Tema, 14 Çıktı)</td>
                <td className="px-4 py-3">3D Prokaryot/Bitki/Hayvan hücreleri, osmoz, enzim kinetiği, besin ayıraçları</td>
                <td className="px-4 py-3">Woese 3 Üst Âlem ve BİY.9.1.7 besin testleri birebir eşleşti</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Hızlı Araç Şeridi */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { page: 'soru-bankasi' as PageId, title: 'Soru Bankası', desc: '9 farklı soru türünde MEB beceri temelli sorular çözün.' },
          { page: 'raporlar' as PageId, title: 'Deney Raporlarım', desc: 'Tahmin ve gözlemlerinizi kalıcı portfolyo olarak saklayın.' },
          { page: 'sozluk' as PageId, title: 'Bilimsel Sözlük', desc: '4 ders için formül ve birim destekli kavram dizini.' },
          { page: 'hakkinda' as PageId, title: 'Proje ve Yayınlama', desc: 'Girne Fen Lisesi proje ekipleri ve statik ZIP dağıtımı.' },
        ].map((item) => (
          <button
            key={item.page}
            type="button"
            onClick={() => onNavigate(item.page)}
            className="text-left bg-slate-50 border border-slate-200 hover:border-[#0284C7] rounded-xl p-4 space-y-1 transition-colors"
          >
            <div className="text-sm font-bold text-[#0B1F3A]">{item.title}</div>
            <div className="text-xs text-slate-600">{item.desc}</div>
          </button>
        ))}
      </section>
    </div>
  );
}
