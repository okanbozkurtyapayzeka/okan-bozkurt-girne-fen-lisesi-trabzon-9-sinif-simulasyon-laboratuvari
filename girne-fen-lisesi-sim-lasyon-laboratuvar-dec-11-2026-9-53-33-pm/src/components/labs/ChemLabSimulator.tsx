import { useEffect, useMemo, useState } from 'react';
import { buildAtomDescriptor, validateMoleculeComposition } from '../../utils/scienceMath';
import { ThreeAtomCanvas } from './ThreeAtomCanvas';

interface SimulatorProps {
  moduleId: string;
  onObservationChange: (summary: string) => void;
}

const ATOM_MODELS_HISTORY = [
  {
    id: 'dalton',
    year: '1803',
    scientist: 'John Dalton',
    name: 'Bilardo Topu (İçi Dolu Küre)',
    assumption: 'Atomlar bölünemez, içi dolu sert kürelerdir; aynı elementin tüm atomları özdeştir.',
    limitation: 'Atom altı tanecikleri (elektron, proton, nötron) ve izotopları açıklayamamıştır.',
  },
  {
    id: 'thomson',
    year: '1897',
    scientist: 'J. J. Thomson',
    name: 'Üzümlü Kek Modeli',
    assumption: 'Pozitif yüklü küre içinde negatif yüklü elektronlar homojen dağılmıştır.',
    limitation: 'Rutherford’un altın levha alfa saçılma deneyindeki büyük açılı geri sekmeleri açıklayamadı.',
  },
  {
    id: 'rutherford',
    year: '1911',
    scientist: 'Ernest Rutherford',
    name: 'Çekirdekli Atom Modeli',
    assumption: 'Pozitif yük ve kütlenin neredeyse tamamı çok küçük bir çekirdekte toplanmıştır; elektronlar çekirdek çevresinde döner.',
    limitation: 'Elektronların neden çekirdeğe düşmediğini ve atom spektrum çizgilerini açıklayamamıştır.',
  },
  {
    id: 'bohr',
    year: '1913',
    scientist: 'Niels Bohr',
    name: 'Yörüngeli (Katmanlı) Model',
    assumption: 'Elektronlar belirli enerji seviyelerine (katmanlara) sahip dairesel yörüngelerde bulunur; enerji alarak üst katmana geçer.',
    limitation: 'Çok elektronlu atomların spektrumlarını ve elektronun dalga-parçacık ikiliğini açıklayamadı.',
  },
  {
    id: 'modern',
    year: '1926',
    scientist: 'Schrödinger / Heisenberg',
    name: 'Modern Atom Teorisi (Elektron Bulutu)',
    assumption: 'Elektronun yeri ve hızı aynı anda kesin belirlenemez; bulunma olasılığının yüksek olduğu 3B orbitallerde yer alır.',
    limitation: 'Günümüzde geçerli kuantum mekaniksel modeldir.',
  },
];

const PERIODIC_ELEMENTS = [
  { z: 1, sym: 'H', name: 'Hidrojen', group: 1, period: 1, kind: 'Ametal', en: 2.2, radius: 53, ie: 1312 },
  { z: 2, sym: 'He', name: 'Helyum', group: 18, period: 1, kind: 'Soygaz', en: 0, radius: 31, ie: 2372 },
  { z: 3, sym: 'Li', name: 'Lityum', group: 1, period: 2, kind: 'Metal', en: 0.98, radius: 167, ie: 520 },
  { z: 4, sym: 'Be', name: 'Berilyum', group: 2, period: 2, kind: 'Metal', en: 1.57, radius: 112, ie: 900 },
  { z: 5, sym: 'B', name: 'Bor', group: 13, period: 2, kind: 'Yarı Metal', en: 2.04, radius: 87, ie: 801 },
  { z: 6, sym: 'C', name: 'Karbon', group: 14, period: 2, kind: 'Ametal', en: 2.55, radius: 67, ie: 1086 },
  { z: 7, sym: 'N', name: 'Azot', group: 15, period: 2, kind: 'Ametal', en: 3.04, radius: 56, ie: 1402 },
  { z: 8, sym: 'O', name: 'Oksijen', group: 16, period: 2, kind: 'Ametal', en: 3.44, radius: 48, ie: 1314 },
  { z: 9, sym: 'F', name: 'Flor', group: 17, period: 2, kind: 'Ametal', en: 3.98, radius: 42, ie: 1681 },
  { z: 10, sym: 'Ne', name: 'Neon', group: 18, period: 2, kind: 'Soygaz', en: 0, radius: 38, ie: 2081 },
  { z: 11, sym: 'Na', name: 'Sodyum', group: 1, period: 3, kind: 'Metal', en: 0.93, radius: 190, ie: 496 },
  { z: 12, sym: 'Mg', name: 'Magnezyum', group: 2, period: 3, kind: 'Metal', en: 1.31, radius: 145, ie: 738 },
  { z: 13, sym: 'Al', name: 'Alüminyum', group: 13, period: 3, kind: 'Metal', en: 1.61, radius: 118, ie: 578 },
  { z: 14, sym: 'Si', name: 'Silisyum', group: 14, period: 3, kind: 'Yarı Metal', en: 1.9, radius: 111, ie: 787 },
  { z: 15, sym: 'P', name: 'Fosfor', group: 15, period: 3, kind: 'Ametal', en: 2.19, radius: 98, ie: 1012 },
  { z: 16, sym: 'S', name: 'Kükürt', group: 16, period: 3, kind: 'Ametal', en: 2.58, radius: 88, ie: 1000 },
  { z: 17, sym: 'Cl', name: 'Klor', group: 17, period: 3, kind: 'Ametal', en: 3.16, radius: 79, ie: 1251 },
  { z: 18, sym: 'Ar', name: 'Argon', group: 18, period: 3, kind: 'Soygaz', en: 0, radius: 71, ie: 1521 },
];

const MOLECULE_ATOMS = [
  { sym: 'H', name: 'Hidrojen', valence: 1, color: '#E2E8F0', text: '#0B1F3A' },
  { sym: 'C', name: 'Karbon', valence: 4, color: '#334155', text: '#FFFFFF' },
  { sym: 'N', name: 'Azot', valence: 3, color: '#2563EB', text: '#FFFFFF' },
  { sym: 'O', name: 'Oksijen', valence: 2, color: '#DC2626', text: '#FFFFFF' },
  { sym: 'Na', name: 'Sodyum', valence: 1, color: '#7C3AED', text: '#FFFFFF' },
  { sym: 'Cl', name: 'Klor', valence: 1, color: '#16A34A', text: '#FFFFFF' },
];

const LEWIS_SPECIES: Record<string, { formula: string; valenceTotal: number; bondPairs: number; lonePairs: number; dots: string }> = {
  H2O: { formula: 'H — Ö̈ — H', valenceTotal: 8, bondPairs: 2, lonePairs: 2, dots: 'Oksijen üzerinde 2 ortaklanmamış çift' },
  NH3: { formula: 'H — N̈(H) — H', valenceTotal: 8, bondPairs: 3, lonePairs: 1, dots: 'Azot üzerinde 1 ortaklanmamış çift' },
  CH4: { formula: 'H — C(H)₂ — H', valenceTotal: 8, bondPairs: 4, lonePairs: 0, dots: 'Merkez C atomunda ortaklanmamış çift yok' },
  CO2: { formula: ':Ö = C = Ö:', valenceTotal: 16, bondPairs: 4, lonePairs: 4, dots: 'Her oksijende 2’şer ortaklanmamış çift' },
  NaCl: { formula: '[Na]⁺  [:C̈l̈:]⁻', valenceTotal: 8, bondPairs: 0, lonePairs: 4, dots: 'İyonik elektron aktarımı (Lewis iyon gösterimi)' },
};

const LIQUIDS_DATA = [
  { id: 'water', name: 'Su (H₂O)', baseVisc: 1.0, surfaceTension: 72.8, bp: 100, imf: 'Güçlü Hidrojen Bağı' },
  { id: 'glycerin', name: 'Gliserin (C₃H₈O₃)', baseVisc: 950, surfaceTension: 63.4, bp: 290, imf: 'Çoklu OH Hidrojen Bağları' },
  { id: 'ethanol', name: 'Etanol (C₂H₅OH)', baseVisc: 1.2, surfaceTension: 22.1, bp: 78, imf: 'Hidrojen Bağı + London' },
  { id: 'oil', name: 'Zeytinyağı', baseVisc: 84, surfaceTension: 32.0, bp: 300, imf: 'Uzun Zincir London Kuvvetleri' },
];

export function ChemLabSimulator({ moduleId, onObservationChange }: SimulatorProps) {
  // History model
  const [historyIdx, setHistoryIdx] = useState(2);
  // 3D Atom / Mass / Isotope / Electron Config
  const [protons, setProtons] = useState(6);
  const [neutrons, setNeutrons] = useState(6);
  const [electrons, setElectrons] = useState(6);
  // 3D Orbital
  const [orbitalType, setOrbitalType] = useState<'1s' | '2s' | '2px' | '2py' | '2pz' | 'all-p'>('2px');
  // Periodic Table & Trends
  const [elemFilter, setElemFilter] = useState<'Tümü' | 'Metal' | 'Ametal' | 'Yarı Metal' | 'Soygaz'>('Tümü');
  const [selectedZ, setSelectedZ] = useState(6);
  const [trendMetric, setTrendMetric] = useState<'radius' | 'ie' | 'en'>('radius');
  // Chemical Bonds
  const [bondType, setBondType] = useState<'ionic' | 'polar' | 'apolar' | 'metallic'>('ionic');
  // Lewis
  const [lewisKey, setLewisKey] = useState<keyof typeof LEWIS_SPECIES>('H2O');
  // Molecule Builder (drag & click)
  const [atomCounts, setAtomCounts] = useState<Record<string, number>>({ H: 2, O: 1 });
  // Intermolecular forces
  const [imfSelection, setImfSelection] = useState<'H2O' | 'HCl' | 'CH4'>('H2O');
  // Liquids
  const [liquidId, setLiquidId] = useState('water');
  const [liquidTemp, setLiquidTemp] = useState(25);

  const atomDesc = useMemo(() => buildAtomDescriptor(protons, neutrons, electrons), [protons, neutrons, electrons]);
  const moleculeResult = useMemo(() => validateMoleculeComposition(atomCounts), [atomCounts]);

  useEffect(() => {
    if (moduleId === 'kim-modeller') {
      const m = ATOM_MODELS_HISTORY[historyIdx];
      onObservationChange(`${m.year} – ${m.scientist} (${m.name}): ${m.assumption}`);
    } else if (moduleId === 'kim-3d-atom' || moduleId === 'kim-kutle' || moduleId === 'kim-izotop-iyon' || moduleId === 'kim-dizilim') {
      onObservationChange(
        `${atomDesc.nameTr} (${atomDesc.symbol}), Z=${atomDesc.protons}, A=${atomDesc.massNumber}, Yük=${atomDesc.netCharge > 0 ? `+${atomDesc.netCharge}` : atomDesc.netCharge} (${atomDesc.ionType}), Dizilim: ${atomDesc.electronConfig}.`,
      );
    } else if (moduleId === 'kim-orbital') {
      onObservationChange(`Seçilen 3D orbital: ${orbitalType}. ${orbitalType.includes('s') ? 'Küresel simetrik (maks 2e⁻)' : 'Çift loblu p orbitali (maks 2e⁻/lob)'}.`);
    } else if (moduleId === 'kim-periyodik-tablo' || moduleId === 'kim-periyodik-ozellik') {
      const el = PERIODIC_ELEMENTS.find((e) => e.z === selectedZ) ?? PERIODIC_ELEMENTS[0];
      onObservationChange(`${el.name} (${el.sym}): Z=${el.z}, ${el.period}. Periyot, ${el.group}. Grup, Yarıçap=${el.radius} pm, 1.İE=${el.ie} kJ/mol.`);
    } else if (moduleId === 'kim-baglar') {
      onObservationChange(`Seçilen bağ türü: ${bondType.toUpperCase()}.`);
    } else if (moduleId === 'kim-lewis') {
      const sp = LEWIS_SPECIES[lewisKey];
      onObservationChange(`${lewisKey} Lewis yapısı: ${sp.bondPairs} bağlayıcı çift, ${sp.lonePairs} ortaklanmamış çift.`);
    } else if (moduleId === 'kim-molekul') {
      onObservationChange(
        `Oluşturulan yapı: ${moleculeResult.formula} (${moleculeResult.nameTr}) — ${moleculeResult.valid ? 'Bilimsel olarak GEÇERLİ' : 'Geçersiz değerlik dengesi'}.`,
      );
    } else if (moduleId === 'kim-molekuller-arasi') {
      onObservationChange(`Molekül: ${imfSelection} için zayıf etkileşimler ve kaynama noktası karşılaştırması incelendi.`);
    } else if (moduleId === 'kim-sivilar') {
      const liq = LIQUIDS_DATA.find((l) => l.id === liquidId) ?? LIQUIDS_DATA[0];
      const tempFactor = Math.exp(-0.025 * (liquidTemp - 20));
      onObservationChange(`${liq.name} @ ${liquidTemp} °C: Viskozite ≈ ${(liq.baseVisc * tempFactor).toFixed(2)} mPa·s, Kaynama Noktası=${liq.bp} °C.`);
    }
  }, [
    moduleId,
    historyIdx,
    atomDesc,
    orbitalType,
    selectedZ,
    bondType,
    lewisKey,
    moleculeResult,
    imfSelection,
    liquidId,
    liquidTemp,
    onObservationChange,
  ]);

  // 1. ATOM MODELLERİ TARİHSEL GELİŞİMİ
  if (moduleId === 'kim-modeller') {
    const active = ATOM_MODELS_HISTORY[historyIdx];
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {ATOM_MODELS_HISTORY.map((m, idx) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setHistoryIdx(idx)}
              className={`px-3 py-2 text-xs font-medium rounded-lg border ${
                historyIdx === idx ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]' : 'bg-white text-slate-700 border-slate-200 hover:border-[#0284C7]'
              }`}
            >
              {m.year} · {m.scientist}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-white border border-slate-200 rounded-xl p-4">
          <div className="md:col-span-5 flex items-center justify-center bg-[#0B1F3A] rounded-xl p-4">
            <svg viewBox="0 0 220 180" className="w-full max-w-[240px]" aria-label={active.name}>
              {active.id === 'dalton' && <circle cx="110" cy="90" r="55" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="3" />}
              {active.id === 'thomson' && (
                <>
                  <circle cx="110" cy="90" r="58" fill="#F59E0B" fillOpacity="0.8" />
                  {[
                    [85, 70],
                    [125, 65],
                    [95, 110],
                    [132, 105],
                    [110, 88],
                  ].map(([cx, cy], i) => (
                    <circle key={i} cx={cx} cy={cy} r="7" fill="#0B1F3A" stroke="#38BDF8" strokeWidth="1.5" />
                  ))}
                </>
              )}
              {active.id === 'rutherford' && (
                <>
                  <circle cx="110" cy="90" r="58" fill="none" stroke="#38BDF8" strokeDasharray="4 4" strokeOpacity="0.5" />
                  <circle cx="110" cy="90" r="10" fill="#EF4444" />
                  <line x1="20" y1="60" x2="200" y2="60" stroke="#10B981" strokeWidth="2" />
                  <line x1="20" y1="90" x2="96" y2="90" stroke="#F59E0B" strokeWidth="2" />
                  <line x1="96" y1="90" x2="35" y2="128" stroke="#F59E0B" strokeWidth="2" />
                </>
              )}
              {active.id === 'bohr' && (
                <>
                  <circle cx="110" cy="90" r="10" fill="#EF4444" />
                  <circle cx="110" cy="90" r="32" fill="none" stroke="#38BDF8" strokeWidth="1.8" />
                  <circle cx="110" cy="90" r="58" fill="none" stroke="#38BDF8" strokeWidth="1.8" />
                  <circle cx="142" cy="90" r="5" fill="#22D3EE" />
                  <circle cx="52" cy="90" r="5" fill="#22D3EE" />
                </>
              )}
              {active.id === 'modern' && (
                <>
                  <circle cx="110" cy="90" r="60" fill="#38BDF8" fillOpacity="0.16" />
                  <circle cx="110" cy="90" r="38" fill="#38BDF8" fillOpacity="0.28" />
                  <circle cx="110" cy="90" r="18" fill="#38BDF8" fillOpacity="0.45" />
                  <circle cx="110" cy="90" r="7" fill="#EF4444" />
                </>
              )}
            </svg>
          </div>
          <div className="md:col-span-7 space-y-2.5 text-xs">
            <div className="text-base font-bold text-[#0B1F3A]">
              {active.name} ({active.year})
            </div>
            <div>
              <span className="font-semibold text-[#0284C7]">Temel Varsayım: </span>
              {active.assumption}
            </div>
            <div>
              <span className="font-semibold text-amber-700">Sınırlılık / Değişim Nedeni: </span>
              {active.limitation}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2, 3, 4, 5. 3D ATOM, KÜTLE NUMARASI, İZOTOP-İYON, ELEKTRON DİZİLİMİ
  if (
    moduleId === 'kim-3d-atom' ||
    moduleId === 'kim-kutle' ||
    moduleId === 'kim-izotop-iyon' ||
    moduleId === 'kim-dizilim'
  ) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7">
          <ThreeAtomCanvas
            mode="atom"
            protons={atomDesc.protons}
            neutrons={atomDesc.neutrons}
            shells={atomDesc.shells}
          />
        </div>
        <div className="lg:col-span-5 space-y-3">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-xl bg-[#0B1F3A] text-white flex flex-col items-center justify-center font-mono">
                <span className="text-[10px] leading-none text-cyan-300">{atomDesc.massNumber}</span>
                <span className="text-lg font-bold leading-tight">{atomDesc.symbol}</span>
                <span className="text-[10px] leading-none text-slate-300">{atomDesc.protons}</span>
              </div>
              <div>
                <div className="text-base font-bold text-[#0B1F3A]">{atomDesc.nameTr}</div>
                <div className="text-xs text-slate-600">
                  {atomDesc.ionType} · Net Yük:{' '}
                  <span className="font-mono font-semibold">
                    {atomDesc.netCharge > 0 ? `+${atomDesc.netCharge}` : atomDesc.netCharge}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5 text-xs">
            {(
              [
                { label: 'Proton (p⁺)', val: protons, min: 1, max: 20, setter: setProtons, badge: 'bg-red-600' },
                { label: 'Nötron (n⁰)', val: neutrons, min: 0, max: 26, setter: setNeutrons, badge: 'bg-slate-600' },
                { label: 'Elektron (e⁻)', val: electrons, min: 0, max: 24, setter: setElectrons, badge: 'bg-[#0284C7]' },
              ] as const
            ).map(({ label, val, min, max, setter, badge }) => (
              <div key={label} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${badge}`} />
                  <span className="font-medium text-slate-800">{label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={`${label} azalt`}
                    onClick={() => setter((v) => Math.max(min, v - 1))}
                    className="w-7 h-7 rounded bg-white border border-slate-300 font-bold hover:bg-slate-100"
                  >
                    −
                  </button>
                  <span className="w-7 text-center font-mono font-bold text-sm">{val}</span>
                  <button
                    type="button"
                    aria-label={`${label} artır`}
                    onClick={() => setter((v) => Math.min(max, v + 1))}
                    className="w-7 h-7 rounded bg-white border border-slate-300 font-bold hover:bg-slate-100"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-3 text-xs space-y-1">
            <div>
              <span className="font-semibold text-[#0B1F3A]">Elektron Dizilimi: </span>
              <span className="font-mono text-[#0284C7] font-semibold">{atomDesc.electronConfig}</span>
            </div>
            <div>
              <span className="font-semibold text-[#0B1F3A]">Katman Dağılımı: </span>
              <span className="font-mono">{atomDesc.shells.join(' – ')}</span>
            </div>
            <div className="text-slate-600 pt-0.5">{atomDesc.stabilityNote}</div>
          </div>
        </div>
      </div>
    );
  }

  // 6. 3D s VE p ORBİTALLERİ
  if (moduleId === 'kim-orbital') {
    const orbitalButtons: Array<[typeof orbitalType, string]> = [
      ['1s', '1s Küresel'],
      ['2s', '2s Küresel'],
      ['2px', '2p_x Lobu'],
      ['2py', '2p_y Lobu'],
      ['2pz', '2p_z Lobu'],
      ['all-p', 'Tüm 2p Alt Kabuğu'],
    ];
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {orbitalButtons.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setOrbitalType(id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
                orbitalType === id ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <ThreeAtomCanvas mode="orbital" protons={6} neutrons={6} shells={[2, 4]} orbitalType={orbitalType} />
      </div>
    );
  }

  // 7 & 8. PERİYODİK TABLO VE PERİYODİK ÖZELLİKLER
  if (moduleId === 'kim-periyodik-tablo' || moduleId === 'kim-periyodik-ozellik') {
    const activeEl = PERIODIC_ELEMENTS.find((e) => e.z === selectedZ) ?? PERIODIC_ELEMENTS[0];
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-lg">
            {(['Tümü', 'Metal', 'Ametal', 'Yarı Metal', 'Soygaz'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setElemFilter(f)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md ${
                  elemFilter === f ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          {moduleId === 'kim-periyodik-ozellik' && (
            <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
              {([
                ['radius', 'Atom Yarıçapı (pm)'],
                ['ie', '1. İyonlaşma Enerjisi'],
                ['en', 'Elektronegatiflik'],
              ] as const).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setTrendMetric(m)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md ${
                    trendMetric === m ? 'bg-[#0284C7] text-white' : 'text-slate-700'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-9 gap-2">
          {PERIODIC_ELEMENTS.map((el) => {
            const visible = elemFilter === 'Tümü' || el.kind === elemFilter;
            const isSel = el.z === selectedZ;
            return (
              <button
                key={el.z}
                type="button"
                onClick={() => setSelectedZ(el.z)}
                className={`p-2 rounded-lg border text-left transition-opacity ${
                  isSel
                    ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                    : 'bg-white text-slate-800 border-slate-200 hover:border-[#0284C7]'
                } ${visible ? 'opacity-100' : 'opacity-25'}`}
              >
                <div className="text-[10px] font-mono opacity-75">{el.z}</div>
                <div className="text-sm font-bold">{el.sym}</div>
                <div className="text-[10px] truncate">{el.name}</div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-1.5">
            <div className="text-sm font-bold text-[#0B1F3A]">
              {activeEl.z} {activeEl.name} ({activeEl.sym})
            </div>
            <div>Sınıf: <span className="font-semibold text-[#0284C7]">{activeEl.kind}</span></div>
            <div>Konum: {activeEl.period}. Periyot · {activeEl.group}. Grup</div>
            <div className="font-mono">Atom Yarıçapı: {activeEl.radius} pm · 1. İE: {activeEl.ie} kJ/mol · EN: {activeEl.en || '—'}</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs font-semibold text-[#0B1F3A] mb-2">
              Z = 1–18 Periyodik Değişim Grafiği ({trendMetric === 'radius' ? 'Yarıçap pm' : trendMetric === 'ie' ? 'İyonlaşma kJ/mol' : 'Elektronegatiflik'})
            </div>
            <div className="flex items-end gap-1 h-24 border-b border-slate-300">
              {PERIODIC_ELEMENTS.map((el) => {
                const raw = trendMetric === 'radius' ? el.radius : trendMetric === 'ie' ? el.ie : el.en * 100;
                const maxVal = trendMetric === 'radius' ? 200 : trendMetric === 'ie' ? 2400 : 410;
                return (
                  <button
                    key={el.z}
                    type="button"
                    onClick={() => setSelectedZ(el.z)}
                    title={`${el.sym}: ${trendMetric === 'en' ? el.en : raw}`}
                    className={`flex-1 rounded-t transition-colors ${el.z === selectedZ ? 'bg-[#06B6D4]' : 'bg-[#0284C7]/75 hover:bg-[#0284C7]'}`}
                    style={{ height: `${Math.max(5, (raw / maxVal) * 100)}%` }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 9. KİMYASAL BAĞLAR
  if (moduleId === 'kim-baglar') {
    const bondInfo = {
      ionic: {
        title: 'İyonik Bağ (Na⁺ Cl⁻)',
        desc: 'Sodyum (1A) 1 değerlik elektronunu Klora (7A) aktarır. Zıt yüklü iyonlar elektrostatik çekimle kristal örgü oluşturur.',
        props: 'Yüksek erime noktası, katı hâlde iletken değil, sulu çözelti ve eriyik hâlde iletken.',
      },
      polar: {
        title: 'Polar Kovalent Bağ (H — Cl)',
        desc: 'Elektronegatifliği yüksek olan Klor (3.16), ortak kullanılan elektron çiftini Hidrojenden (2.20) daha güçlü çeker (δ⁺ / δ⁻ kutuplaşma).',
        props: 'Kısmi yük kutupları oluşur; suda çözünme eğilimi yüksektir.',
      },
      apolar: {
        title: 'Apolar Kovalent Bağ (Cl — Cl)',
        desc: 'Özdeş iki ametal atomu elektronları eşit güçle çektiği için elektron yoğunluğu simetrik paylaşılır.',
        props: 'Kutuplaşma yoktur (ΔEN = 0); suda genellikle az çözünür.',
      },
      metallic: {
        title: 'Metalik Bağ (Elektron Denizi)',
        desc: 'Metal katyonları serbest hareket eden değerlik elektronu denizi içinde sıralanır.',
        props: 'Isı ve elektriği katı hâlde iletir, tel ve levha hâline getirilebilir.',
      },
    }[bondType];

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {([
            ['ionic', 'İyonik Bağ'],
            ['polar', 'Polar Kovalent'],
            ['apolar', 'Apolar Kovalent'],
            ['metallic', 'Metalik Bağ'],
          ] as const).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setBondType(k)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
                bondType === k ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <div className="text-base font-bold text-[#0B1F3A]">{bondInfo.title}</div>
          <p className="text-sm text-slate-700">{bondInfo.desc}</p>
          <div className="text-xs font-medium text-[#0284C7] bg-slate-50 border border-slate-200 rounded-lg p-3">
            Makroskobik Özellikler: {bondInfo.props}
          </div>
        </div>
      </div>
    );
  }

  // 10. LEWİS NOKTA YAPILARI
  if (moduleId === 'kim-lewis') {
    const sp = LEWIS_SPECIES[lewisKey];
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(LEWIS_SPECIES) as Array<keyof typeof LEWIS_SPECIES>).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setLewisKey(k)}
              className={`px-3 py-1.5 text-xs font-mono font-semibold rounded-lg border ${
                lewisKey === k ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
        <div className="bg-[#0B1F3A] text-white rounded-xl p-6 text-center space-y-2">
          <div className="text-2xl font-mono font-bold tracking-wider text-cyan-300">{sp.formula}</div>
          <div className="text-xs text-slate-300">{sp.dots}</div>
        </div>
        <div className="grid grid-cols-3 gap-3 text-xs font-mono">
          <div className="bg-white border border-slate-200 rounded-lg p-3">Toplam Değerlik e⁻: <strong>{sp.valenceTotal}</strong></div>
          <div className="bg-white border border-slate-200 rounded-lg p-3">Bağlayıcı Çift: <strong>{sp.bondPairs}</strong></div>
          <div className="bg-white border border-slate-200 rounded-lg p-3">Ortaklanmamış Çift: <strong>{sp.lonePairs}</strong></div>
        </div>
      </div>
    );
  }

  // 11. MOLEKÜL OLUŞTURMA LABORATUVARI (DRAG & DROP + BİLİMSEL DOĞRULAMA)
  if (moduleId === 'kim-molekul') {
    const addAtom = (sym: string) => {
      setAtomCounts((prev) => ({ ...prev, [sym]: Math.min(6, (prev[sym] ?? 0) + 1) }));
    };
    const removeAtom = (sym: string) => {
      setAtomCounts((prev) => {
        const next = { ...prev, [sym]: Math.max(0, (prev[sym] ?? 0) - 1) };
        if (next[sym] === 0) delete next[sym];
        return next;
      });
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3">
          <div className="text-xs text-slate-700 font-medium">
            Atom paletinden atomları çalışma alanına sürükleyin veya tıklayarak birleştirin:
          </div>
          <button
            type="button"
            onClick={() => setAtomCounts({})}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg hover:bg-slate-100"
          >
            Çalışma Alanını Temizle
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {MOLECULE_ATOMS.map((atom) => (
            <button
              key={atom.sym}
              type="button"
              draggable
              onDragStart={(e) => e.dataTransfer.setData('text/plain', atom.sym)}
              onClick={() => addAtom(atom.sym)}
              className="px-3 py-2 rounded-xl border border-slate-300 bg-white hover:border-[#0284C7] flex items-center gap-2 text-xs font-semibold shadow-sm"
            >
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center font-mono text-xs"
                style={{ backgroundColor: atom.color, color: atom.text }}
              >
                {atom.sym}
              </span>
              <span>{atom.name} ({atom.valence} bağ)</span>
            </button>
          ))}
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const sym = e.dataTransfer.getData('text/plain');
            if (sym) addAtom(sym);
          }}
          className="min-h-[130px] border-2 border-dashed border-[#0284C7]/50 bg-[#EFF6FF]/60 rounded-xl p-4 flex flex-wrap items-center justify-center gap-3"
        >
          {Object.entries(atomCounts).length === 0 ? (
            <span className="text-xs text-slate-500">Buraya atom sürükleyin veya yukarıdaki atomlara tıklayın (Örn: 2 H + 1 O)</span>
          ) : (
            Object.entries(atomCounts).map(([sym, count]) => {
              const meta = MOLECULE_ATOMS.find((a) => a.sym === sym);
              return Array.from({ length: count }).map((_, idx) => (
                <button
                  key={`${sym}-${idx}`}
                  type="button"
                  onClick={() => removeAtom(sym)}
                  title="Çıkarmak için tıkla"
                  className="w-12 h-12 rounded-full flex items-center justify-center font-mono font-bold text-sm shadow border-2 border-white hover:scale-95 transition-transform"
                  style={{ backgroundColor: meta?.color ?? '#334155', color: meta?.text ?? '#fff' }}
                >
                  {sym}
                </button>
              ));
            })
          )}
        </div>

        <div
          className={`rounded-xl border p-4 space-y-1.5 text-xs ${
            moleculeResult.valid ? 'bg-emerald-50 border-emerald-200 text-emerald-950' : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold">
              {moleculeResult.formula} — {moleculeResult.nameTr}
            </span>
            <span className="font-mono font-semibold">
              {moleculeResult.valid ? 'Bilimsel Olarak Geçerli Yapı' : 'Değerlik / Oktet Uyumsuz'}
            </span>
          </div>
          <div>Bağ Türü: {moleculeResult.bondType}</div>
          <div>Molekül Polarlığı: {moleculeResult.polarity}</div>
          <div className="pt-1">{moleculeResult.explanation}</div>
        </div>
      </div>
    );
  }

  // 12. MOLEKÜLLER ARASI ETKİLEŞİMLER
  if (moduleId === 'kim-molekuller-arasi') {
    const imfData = {
      H2O: { name: 'Su (H₂O)', dominant: 'Hidrojen Bağı + Dipol-Dipol + London', bp: '100 °C', note: 'H atomunun yüksek elektronegatif Oksijene bağlı olması güçlü H-bağı kurar.' },
      HCl: { name: 'Hidrojen Klorür (HCl)', dominant: 'Dipol-Dipol + London', bp: '−85 °C', note: 'Polar moleküldür ancak Cl atomu F, O, N sınıfında olmadığı için Hidrojen bağı oluşturmaz.' },
      CH4: { name: 'Metan (CH₄)', dominant: 'Yalnızca London Dağılma Kuvvetleri', bp: '−161.5 °C', note: 'Apolar simetrik molekül olduğundan anlık indüklenmiş dipoller etkindir; kaynama noktası çok düşüktür.' },
    }[imfSelection];

    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          {(['H2O', 'HCl', 'CH4'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setImfSelection(k)}
              className={`px-3 py-1.5 text-xs font-mono font-semibold rounded-lg border ${
                imfSelection === k ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
          <div className="text-base font-bold text-[#0B1F3A]">{imfData.name}</div>
          <div>Baskın Etkileşim: <span className="font-semibold text-[#0284C7]">{imfData.dominant}</span></div>
          <div>Normal Kaynama Noktası (1 atm): <span className="font-mono font-bold text-[#0D9488]">{imfData.bp}</span></div>
          <p className="text-slate-700">{imfData.note}</p>
        </div>
      </div>
    );
  }

  // 13. SIVILARIN ÖZELLİKLERİ
  const liq = LIQUIDS_DATA.find((l) => l.id === liquidId) ?? LIQUIDS_DATA[0];
  const visc = liq.baseVisc * Math.exp(-0.025 * (liquidTemp - 20));
  const vaporRatio = Math.min(100, Math.round((liquidTemp / liq.bp) * 100));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {LIQUIDS_DATA.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLiquidId(item.id)}
              className={`px-2.5 py-1.5 rounded-lg border font-medium ${
                liquidId === item.id ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
        <label className="block">
          Sıcaklık T: <span className="font-mono font-semibold">{liquidTemp} °C</span>
          <input type="range" min={10} max={90} value={liquidTemp} onChange={(e) => setLiquidTemp(Number(e.target.value))} className="w-full accent-[#0284C7]" />
        </label>
        <div className="text-slate-600">Baskın Etkileşim: {liq.imf}</div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 text-xs font-mono">
        <div>Viskozite: <strong className="text-[#0B1F3A]">{visc.toFixed(2)} mPa·s</strong></div>
        <div>Yüzey Gerilimi (20 °C): <strong>{liq.surfaceTension} mN/m</strong></div>
        <div>Kaynama Noktasına Yakınlık (Buhar Basıncı Eğilimi): <strong>%{vaporRatio}</strong></div>
        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-[#06B6D4]" style={{ width: `${vaporRatio}%` }} />
        </div>
      </div>
    </div>
  );
}
