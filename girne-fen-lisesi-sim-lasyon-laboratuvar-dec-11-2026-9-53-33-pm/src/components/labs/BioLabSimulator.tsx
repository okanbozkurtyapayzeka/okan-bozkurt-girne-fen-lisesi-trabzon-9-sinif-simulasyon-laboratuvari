import { useEffect, useState } from 'react';
import { CELL_ORGANELLES, ThreeCellCanvas, type CellModelKind } from './ThreeCellCanvas';

interface SimulatorProps {
  moduleId: string;
  onObservationChange: (summary: string) => void;
}

const THREE_DOMAINS = [
  {
    id: 'bacteria',
    name: 'Bakteriler (Bacteria)',
    cellType: 'Prokaryot (Zarlı çekirdek ve organel yok)',
    wall: 'Peptidoglikan içerir',
    ribosome: '70S Ribozom',
    extreme: 'Çoğu ılıman ortamlarda; fotosentetik, ayrıştırıcı veya patojen türler',
  },
  {
    id: 'archaea',
    name: 'Arkeler (Archaea)',
    cellType: 'Prokaryot (Histon benzeri DNA proteinleri içerir)',
    wall: 'Peptidoglikan İÇERMEZ (Pseudopeptidoglikan/protein)',
    ribosome: '70S Ribozom (rRNA dizilimi ökaryotlara daha yakındır)',
    extreme: 'Metanojenler, aşırı tuzcul (Halofil), aşırı sıcak (Termofil) ortamlarda yaşar',
  },
  {
    id: 'eukarya',
    name: 'Ökaryotlar (Eukarya)',
    cellType: 'Ökaryot (Zarlı çekirdek ve zarlı organeller var)',
    wall: 'Bitkilerde selüloz, mantarlarda kitin; hayvanlarda hücre duvarı yok',
    ribosome: '80S Sitoplazma Ribozomu (Mitokondri/Kloroplastta 70S)',
    extreme: 'Protista, Mantarlar, Bitkiler ve Hayvanlar âlemlerini kapsar',
  },
];

const FOOD_SAMPLES = [
  { id: 'potato', name: 'Patates Özütü', contains: ['starch'] },
  { id: 'grape', name: 'Üzüm Suyu', contains: ['glucose'] },
  { id: 'egg', name: 'Yumurta Akı', contains: ['protein'] },
  { id: 'oil', name: 'Zeytinyağı', contains: ['lipid'] },
  { id: 'milk', name: 'Tam Yağlı Süt', contains: ['protein', 'lipid', 'glucose'] },
];

const REAGENTS = [
  { id: 'lugol', name: 'Lugol (İyot) Çözeltisi', target: 'starch', positiveColor: '#312E81', positiveLabel: 'Mavi-Mor Çökelek (Nişasta VAR)' },
  { id: 'benedict', name: 'Benedict / Fehling + Isı', target: 'glucose', positiveColor: '#C2410C', positiveLabel: 'Kiremit Kırmızısı (Glikoz VAR)' },
  { id: 'biuret', name: 'Biüret Ayıracı', target: 'protein', positiveColor: '#7E22CE', positiveLabel: 'Mor-Menekşe Renk (Protein VAR)' },
  { id: 'sudan', name: 'Sudan III Boyası', target: 'lipid', positiveColor: '#DC2626', positiveLabel: 'Kırmızı-Turuncu Halka (Yağ VAR)' },
];

export function BioLabSimulator({ moduleId, onObservationChange }: SimulatorProps) {
  // 1. Bilimsel Araştırma (Kontrollü deney)
  const [lightColor, setLightColor] = useState<'Beyaz' | 'Kırmızı' | 'Yeşil'>('Beyaz');
  const [fertilizer, setFertilizer] = useState<'Yok (Kontrol)' | 'Azotlu Gübre'>('Yok (Kontrol)');

  // 2. Canlıların Ortak Özellikleri
  const [bodyTemp, setBodyTemp] = useState(37);

  // 3. Sınıflandırma
  const [taxonStep, setTaxonStep] = useState(0); // 0=Tür ... 6=Âlem

  // 4. Üç Üst Âlem
  const [domainIdx, setDomainIdx] = useState(1);

  // 5, 6, 7, 8. 3D Hücreler ve Organeller
  const defaultKind: CellModelKind =
    moduleId === 'biy-bitki-hucresi'
      ? 'plant'
      : moduleId === 'biy-hayvan-hucresi'
        ? 'animal'
        : moduleId === 'biy-prokaryot-okaryot'
          ? 'prokaryote'
          : 'plant';
  const [cellKind, setCellKind] = useState<CellModelKind>(defaultKind);
  const [selectedOrgId, setSelectedOrgId] = useState<string>(CELL_ORGANELLES[defaultKind][0].id);
  const [osmosisEnv, setOsmosisEnv] = useState<'hipotonik' | 'izotonik' | 'hipertonik'>('izotonik');

  // 9. İnorganik Moleküller
  const [phVal, setPhVal] = useState(7.4);

  // 10. Organik Moleküller ve Enzim Aktivitesi
  const [enzTemp, setEnzTemp] = useState(37);
  const [enzPh, setEnzPh] = useState(7);

  // 11. Besin Testleri
  const [foodId, setFoodId] = useState('potato');
  const [reagentId, setReagentId] = useState('lugol');

  useEffect(() => {
    setCellKind(defaultKind);
    setSelectedOrgId(CELL_ORGANELLES[defaultKind][0].id);
  }, [defaultKind]);

  // Compute enzyme activity (BİY.9.1.8)
  const enzTempRate =
    enzTemp >= 60 ? 0 : Math.max(0, Math.round(100 * Math.exp(-Math.pow((enzTemp - 37) / 14, 2))));
  const enzPhRate = Math.max(0, Math.round(100 * Math.exp(-Math.pow((enzPh - 7) / 2.2, 2))));
  const enzTotalRate = Math.round((enzTempRate * enzPhRate) / 100);

  useEffect(() => {
    if (moduleId === 'biy-arastirma') {
      const growth = (lightColor === 'Beyaz' ? 14 : lightColor === 'Kırmızı' ? 12 : 4) + (fertilizer === 'Azotlu Gübre' ? 5 : 0);
      onObservationChange(`Kontrollü deney: Işık=${lightColor}, Gübre=${fertilizer} → 14 günlük boy artışı=${growth} cm.`);
    } else if (moduleId === 'biy-ortak-ozellikler') {
      onObservationChange(`Ortam/Vücut sıcaklığı=${bodyTemp} °C → Homeostazi yanıtı gözlemlendi.`);
    } else if (moduleId === 'biy-siniflandirma') {
      const ranks = ['Tür', 'Cins', 'Aile', 'Takım', 'Sınıf', 'Şube', 'Âlem'];
      onObservationChange(`Taksonomi basamağı: ${ranks[taxonStep]}. Yukarı çıkıldıkça birey sayısı artar, ortak özellik azalır.`);
    } else if (moduleId === 'biy-uc-alem') {
      const d = THREE_DOMAINS[domainIdx];
      onObservationChange(`${d.name}: ${d.cellType}, Hücre duvarı: ${d.wall}.`);
    } else if (
      moduleId === 'biy-prokaryot-okaryot' ||
      moduleId === 'biy-bitki-hucresi' ||
      moduleId === 'biy-hayvan-hucresi' ||
      moduleId === 'biy-organeller'
    ) {
      const org = CELL_ORGANELLES[cellKind].find((o) => o.id === selectedOrgId) ?? CELL_ORGANELLES[cellKind][0];
      onObservationChange(`3D Hücre (${cellKind}): Seçilen organel=${org.name}. Osmoz ortamı=${osmosisEnv}.`);
    } else if (moduleId === 'biy-inorganik') {
      onObservationChange(`Çözelti pH=${phVal.toFixed(1)} (${phVal < 7 ? 'Asidik' : phVal > 7 ? 'Bazik' : 'Nötr'}).`);
    } else if (moduleId === 'biy-organik') {
      onObservationChange(`Enzim aktivitesi (T=${enzTemp} °C, pH=${enzPh}): Tepkime hızı=%${enzTotalRate}${enzTemp >= 60 ? ' (DENATÜRE)' : ''}.`);
    } else if (moduleId === 'biy-besin-testleri') {
      const food = FOOD_SAMPLES.find((f) => f.id === foodId)!;
      const reag = REAGENTS.find((r) => r.id === reagentId)!;
      const pos = food.contains.includes(reag.target);
      onObservationChange(`Örnek=${food.name}, Ayıraç=${reag.name} → Sonuç: ${pos ? reag.positiveLabel : 'Renk değişimi yok (Negatif)'}.`);
    }
  }, [
    moduleId,
    lightColor,
    fertilizer,
    bodyTemp,
    taxonStep,
    domainIdx,
    cellKind,
    selectedOrgId,
    osmosisEnv,
    phVal,
    enzTemp,
    enzPh,
    enzTotalRate,
    foodId,
    reagentId,
    onObservationChange,
  ]);

  // 1. BİLİMSEL ARAŞTIRMA
  if (moduleId === 'biy-arastirma') {
    const growth = (lightColor === 'Beyaz' ? 14 : lightColor === 'Kırmızı' ? 12 : 4) + (fertilizer === 'Azotlu Gübre' ? 5 : 0);
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
          <div className="font-semibold text-[#0B1F3A]">Değişken Kontrol Paneli (Sabit: 24 °C, 50 mL Su)</div>
          <div>
            <div className="mb-1 text-slate-600">Bağımsız Değişken 1: Işık Rengi</div>
            <div className="flex gap-1.5">
              {(['Beyaz', 'Kırmızı', 'Yeşil'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setLightColor(c)}
                  className={`px-3 py-1.5 rounded-lg border ${lightColor === c ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]' : 'bg-white border-slate-300'}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-1 text-slate-600">Bağımsız Değişken 2: Mineral Takviyesi</div>
            <div className="flex gap-1.5">
              {(['Yok (Kontrol)', 'Azotlu Gübre'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFertilizer(f)}
                  className={`px-3 py-1.5 rounded-lg border ${fertilizer === f ? 'bg-[#0D9488] text-white border-[#0D9488]' : 'bg-white border-slate-300'}`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-center space-y-2">
          <div className="text-xs text-slate-500">Bağımlı Değişken: 14 Günlük Bitki Boyu Uzaması</div>
          <div className="text-2xl font-mono font-bold text-[#0D9488]">{growth} cm</div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-[#10B981]" style={{ width: `${(growth / 20) * 100}%` }} />
          </div>
          <div className="text-xs text-slate-600">
            Yeşil ışık klorofil tarafından büyük oranda yansıtıldığı için fotosentez ve büyüme en düşük düzeyde kalır.
          </div>
        </div>
      </div>
    );
  }

  // 2. CANLILARIN ORTAK ÖZELLİKLERİ
  if (moduleId === 'biy-ortak-ozellikler') {
    const status =
      bodyTemp > 37.5
        ? 'Terleme artar, deri damarları genişler (Isı atımı — Homeostazi)'
        : bodyTemp < 36.2
          ? 'Titreme başlar, deri damarları daralır (Isı korunumu — Homeostazi)'
          : 'Normal iç denge aralığı (36.5–37.2 °C)';
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
        <label className="block font-medium">
          Vücut / Çevre Sıcaklık Stresi: <span className="font-mono font-bold text-[#0284C7]">{bodyTemp.toFixed(1)} °C</span>
          <input type="range" min={35} max={40} step={0.1} value={bodyTemp} onChange={(e) => setBodyTemp(Number(e.target.value))} className="w-full accent-[#0284C7] mt-1" />
        </label>
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg font-medium text-[#0B1F3A]">{status}</div>
      </div>
    );
  }

  // 3. CANLILARIN SINIFLANDIRILMASI
  if (moduleId === 'biy-siniflandirma') {
    const ranks = [
      { rank: 'Tür', ex: 'Panthera leo (Aslan)', common: 'En yüksek (%98+)', count: 'En az' },
      { rank: 'Cins', ex: 'Panthera (Aslan, Kaplan)', common: 'Çok yüksek', count: 'Az' },
      { rank: 'Aile', ex: 'Felidae (Kedigiller)', common: 'Yüksek', count: 'Orta' },
      { rank: 'Takım', ex: 'Carnivora (Etçiller)', common: 'Orta', count: 'Artar' },
      { rank: 'Sınıf', ex: 'Mammalia (Memeliler)', common: 'Azalır', count: 'Çok' },
      { rank: 'Şube', ex: 'Chordata (Kordalılar)', common: 'Düşük', count: 'Daha çok' },
      { rank: 'Âlem', ex: 'Animalia (Hayvanlar)', common: 'En az ortak gen', count: 'En fazla birey' },
    ];
    const r = ranks[taxonStep];
    return (
      <div className="space-y-4">
        <input type="range" min={0} max={6} value={taxonStep} onChange={(e) => setTaxonStep(Number(e.target.value))} className="w-full accent-[#0284C7]" />
        <div className="flex justify-between text-[11px] font-mono text-slate-600">
          {ranks.map((item, i) => (
            <button key={item.rank} type="button" onClick={() => setTaxonStep(i)} className={i === taxonStep ? 'font-bold text-[#0284C7]' : ''}>
              {item.rank}
            </button>
          ))}
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>Basamak: <strong className="text-[#0B1F3A]">{r.rank}</strong> ({r.ex})</div>
          <div>Ortak Özellik: <strong className="text-[#0284C7]">{r.common}</strong></div>
          <div>Birey Çeşitliliği: <strong className="text-[#0D9488]">{r.count}</strong></div>
        </div>
      </div>
    );
  }

  // 4. BAKTERİLER, ARKELER VE ÖKARYOTLAR
  if (moduleId === 'biy-uc-alem') {
    const d = THREE_DOMAINS[domainIdx];
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {THREE_DOMAINS.map((dom, i) => (
            <button
              key={dom.id}
              type="button"
              onClick={() => setDomainIdx(i)}
              className={`px-3 py-2 text-xs font-semibold rounded-lg border ${
                domainIdx === i ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              {dom.name}
            </button>
          ))}
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
          <div className="text-base font-bold text-[#0B1F3A]">{d.name}</div>
          <div>Hücre Tipi: <strong>{d.cellType}</strong></div>
          <div>Hücre Duvarı Kimyası: <strong>{d.wall}</strong></div>
          <div>Ribozom Yapısı: <strong>{d.ribosome}</strong></div>
          <div>Ekolojik Dağılım: {d.extreme}</div>
        </div>
      </div>
    );
  }

  // 5, 6, 7, 8. 3D HÜCRELER VE ORGANELLER
  if (
    moduleId === 'biy-prokaryot-okaryot' ||
    moduleId === 'biy-bitki-hucresi' ||
    moduleId === 'biy-hayvan-hucresi' ||
    moduleId === 'biy-organeller'
  ) {
    const list = CELL_ORGANELLES[cellKind];
    const activeOrg = list.find((o) => o.id === selectedOrgId) ?? list[0];

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
            {([
              ['plant', '3D Bitki Hücresi'],
              ['animal', '3D Hayvan Hücresi'],
              ['prokaryote', '3D Prokaryot Hücre'],
            ] as const).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setCellKind(k);
                  setSelectedOrgId(CELL_ORGANELLES[k][0].id);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                  cellKind === k ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {moduleId === 'biy-organeller' && (
            <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
              {(['hipotonik', 'izotonik', 'hipertonik'] as const).map((env) => (
                <button
                  key={env}
                  type="button"
                  onClick={() => setOsmosisEnv(env)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize ${
                    osmosisEnv === env ? 'bg-[#0284C7] text-white' : 'text-slate-700'
                  }`}
                >
                  {env}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeCellCanvas
              cellKind={cellKind}
              selectedOrganelleId={selectedOrgId}
              onSelectOrganelle={setSelectedOrgId}
            />
          </div>
          <div className="lg:col-span-5 space-y-3">
            <div className="text-xs font-semibold text-slate-600">Organel / Hücresel Yapı Seçici (3D sahneden de tıklayabilirsiniz):</div>
            <div className="grid grid-cols-2 gap-1.5">
              {list.map((org) => (
                <button
                  key={org.id}
                  type="button"
                  onClick={() => setSelectedOrgId(org.id)}
                  className={`px-2.5 py-2 text-left text-xs font-medium rounded-lg border transition-colors flex items-center gap-2 ${
                    selectedOrgId === org.id
                      ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                      : 'bg-white text-slate-800 border-slate-200 hover:border-[#0284C7]'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: org.colorHex }} />
                  <span className="truncate">{org.name}</span>
                </button>
              ))}
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5 text-xs">
              <div className="text-sm font-bold text-[#0B1F3A]">{activeOrg.name}</div>
              <div><strong className="text-[#0284C7]">Görevi:</strong> {activeOrg.role}</div>
              <div><strong className="text-[#0D9488]">Bulunduğu Canlılar:</strong> {activeOrg.presence}</div>
              {moduleId === 'biy-organeller' && (
                <div className="pt-1 border-t border-slate-200 text-slate-700">
                  <strong>Osmoz Gözlemi ({osmosisEnv}):</strong>{' '}
                  {osmosisEnv === 'hipotonik'
                    ? 'Su hücre içine girer; bitki hücresinde turgor artar, hayvan hücresi şişip hemoliz olabilir.'
                    : osmosisEnv === 'hipertonik'
                      ? 'Hücre dışarı su kaybeder (plazmoliz); koful küçülür ve ozmotik basınç artar.'
                      : 'Hücre içi ve dışı derişim dengededir; net su akışı sıfırdır.'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 9. İNORGANİK MOLEKÜLLER
  if (moduleId === 'biy-inorganik') {
    const label = phVal < 6.8 ? 'Asidik Ortam (H⁺ fazla)' : phVal > 7.2 ? 'Bazik / Alkali Ortam (OH⁻ fazla)' : 'Nötr Bölge (pH ≈ 7)';
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
        <label className="block font-medium">
          pH Skalası: <span className="font-mono font-bold text-base text-[#0B1F3A]">{phVal.toFixed(1)}</span> ({label})
          <input type="range" min={1} max={14} step={0.2} value={phVal} onChange={(e) => setPhVal(Number(e.target.value))} className="w-full accent-[#0284C7] mt-1" />
        </label>
        <div className="h-3 rounded-full bg-gradient-to-r from-red-600 via-emerald-500 to-indigo-700" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
          <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200"><strong>Fe (Demir):</strong> Hemoglobin yapısı (Eksikliği: Anemi)</div>
          <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200"><strong>Mg (Magnezyum):</strong> Klorofil merkez atomu</div>
          <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200"><strong>Ca (Kalsiyum):</strong> Kemik/diş, kas kasılması</div>
        </div>
      </div>
    );
  }

  // 10. ORGANİK MOLEKÜLLER VE ENZİM AKTİVİTESİ
  if (moduleId === 'biy-organik') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
          <label className="block">
            Sıcaklık: <span className="font-mono font-semibold">{enzTemp} °C</span>
            <input type="range" min={0} max={75} value={enzTemp} onChange={(e) => setEnzTemp(Number(e.target.value))} className="w-full accent-[#DC2626]" />
          </label>
          <label className="block">
            Ortam pH: <span className="font-mono font-semibold">{enzPh}</span>
            <input type="range" min={1} max={12} step={0.5} value={enzPh} onChange={(e) => setEnzPh(Number(e.target.value))} className="w-full accent-[#0284C7]" />
          </label>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
          <div className="text-sm font-bold text-[#0B1F3A]">Enzim Tepkime Hızı: %{enzTotalRate}</div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <div className={`h-full ${enzTemp >= 60 ? 'bg-red-600' : 'bg-emerald-600'}`} style={{ width: `${enzTotalRate}%` }} />
          </div>
          <div className={enzTemp >= 60 ? 'text-red-700 font-semibold' : 'text-slate-600'}>
            {enzTemp >= 60
              ? 'DENATÜRASYON: Yüksek sıcaklık enzimin 3 boyutlu protein yapısını geri dönüşsüz bozdu!'
              : 'Optimum koşul (37 °C, pH 7.0) yaklaştıkça enzim-substrat kompleksi hızlanır.'}
          </div>
        </div>
      </div>
    );
  }

  // 11. BESİN TESTLERİ (AYIRAÇ LABORATUVARI)
  const food = FOOD_SAMPLES.find((f) => f.id === foodId)!;
  const reagent = REAGENTS.find((r) => r.id === reagentId)!;
  const isPositive = food.contains.includes(reagent.target);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
      <div className="md:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
        <div>
          <div className="font-semibold text-[#0B1F3A] mb-1.5">1. Besin Örneği Seçin</div>
          <div className="flex flex-wrap gap-1.5">
            {FOOD_SAMPLES.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFoodId(f.id)}
                className={`px-3 py-1.5 rounded-lg border font-medium ${foodId === f.id ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]' : 'bg-white border-slate-300'}`}
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="font-semibold text-[#0B1F3A] mb-1.5">2. Ayıraç Damlatın</div>
          <div className="flex flex-wrap gap-1.5">
            {REAGENTS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setReagentId(r.id)}
                className={`px-3 py-1.5 rounded-lg border font-medium ${reagentId === r.id ? 'bg-[#0284C7] text-white border-[#0284C7]' : 'bg-white border-slate-300'}`}
              >
                {r.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="md:col-span-5 bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-4">
        <svg viewBox="0 0 80 140" className="w-20 h-32 shrink-0" aria-label="Deney tüpü renk sonucu">
          <rect x="20" y="15" width="40" height="110" rx="20" fill="#F8FAFC" stroke="#0B1F3A" strokeWidth="2.5" />
          <rect x="23" y="55" width="34" height="67" rx="16" fill={isPositive ? reagent.positiveColor : '#FEF3C7'} />
        </svg>
        <div className="text-xs space-y-1.5">
          <div className="font-bold text-sm text-[#0B1F3A]">{food.name} + {reagent.name}</div>
          <div className={`font-semibold ${isPositive ? 'text-emerald-700' : 'text-slate-600'}`}>
            {isPositive ? reagent.positiveLabel : 'Renk Değişimi Gözlenmedi (Negatif Test)'}
          </div>
          <div className="text-slate-500">
            Bu deney BİY.9.1.7 kapsamında besinlerdeki makromolekül varlığını renk tepkimesiyle kanıtlar.
          </div>
        </div>
      </div>
    </div>
  );
}
