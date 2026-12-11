import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { computeBuoyancyState, computeKinematicsSeries } from '../../utils/scienceMath';

interface SimulatorProps {
  moduleId: string;
  onObservationChange: (summary: string) => void;
}

const PHYSICS_BRANCHES = [
  { scenario: 'MR Görüntüleme Cihazı', branch: 'Elektromanyetizma & Atom Fiziği', career: 'Biyomedikal Mühendisliği' },
  { scenario: 'Yüksek Hızlı Tren Aerodinamiği', branch: 'Mekanik', career: 'Makine / Uçak Mühendisliği' },
  { scenario: 'Fiber Optik İnternet İletimi', branch: 'Optik', career: 'Fotonik ve Haberleşme Mühendisliği' },
  { scenario: 'Güneş Panellerinde Yarı İletkenler', branch: 'Katıhal Fiziği', career: 'Malzeme Bilimi ve Enerji Sistemleri' },
  { scenario: 'Isı Yalıtımlı Akıllı Bina Tasarımı', branch: 'Termodinamik', career: 'Enerji Sistemleri Mühendisliği' },
];

const SI_QUANTITIES = [
  { name: 'Uzunluk', unit: 'metre (m)', tool: 'Şerit Metre / Kumpas', kind: 'Temel', dir: 'Skaler' },
  { name: 'Kütle', unit: 'kilogram (kg)', tool: 'Eşit Kollu / Dijital Terazi', kind: 'Temel', dir: 'Skaler' },
  { name: 'Zaman', unit: 'saniye (s)', tool: 'Kronometre', kind: 'Temel', dir: 'Skaler' },
  { name: 'Kuvvet', unit: 'Newton (N = kg·m/s²)', tool: 'Dinamometre', kind: 'Türetilmiş', dir: 'Vektörel' },
  { name: 'Hız', unit: 'm/s', tool: 'Radar / Hareket Sensörü', kind: 'Türetilmiş', dir: 'Vektörel' },
  { name: 'Basınç', unit: 'Pascal (Pa = N/m²)', tool: 'Barometre / Manometre', kind: 'Türetilmiş', dir: 'Skaler' },
];

export function PhysicsLabSimulator({ moduleId, onObservationChange }: SimulatorProps) {
  // 1. Fizik ve Bilim
  const [selectedBranchIdx, setSelectedBranchIdx] = useState(0);
  // 2. Ölçüm ve Birimler
  const [selectedQtyIdx, setSelectedQtyIdx] = useState(3);
  const [massG, setMassG] = useState(500);
  // 3. Vektörler
  const [vecAMag, setVecAMag] = useState(4);
  const [vecAAng, setVecAAng] = useState(0);
  const [vecBMag, setVecBMag] = useState(3);
  const [vecBAng, setVecBAng] = useState(90);
  // 4, 5, 6, 7. Hareket / x-t / v-t / İvme
  const [v0, setV0] = useState(2);
  const [acc, setAcc] = useState(2);
  const [duration, setDuration] = useState(6);
  const [simTime, setSimTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const rafRef = useRef<number>(0);

  // 8. Kuvvet ve Hareket
  const [appliedForce, setAppliedForce] = useState(24);
  const [blockMass, setBlockMass] = useState(4);
  const [frictionMu, setFrictionMu] = useState(0.2);

  // 9. Katı, Sıvı, Gaz Basıncı
  const [pressurePhase, setPressurePhase] = useState<'solid' | 'liquid' | 'gas'>('liquid');
  const [solidArea, setSolidArea] = useState(2);
  const [solidForce, setSolidForce] = useState(40);
  const [liquidDepth, setLiquidDepth] = useState(3);
  const [liquidDens, setLiquidDens] = useState(1.0);
  const [gasVolume, setGasVolume] = useState(4);

  // 10. Kaldırma Kuvveti
  const [objDens, setObjDens] = useState(0.7);
  const [fluidDens, setFluidDens] = useState(1.0);
  const [objVol, setObjVol] = useState(1000);

  // 11. İş ve Enerji
  const [rampH, setRampH] = useState(8);
  const [skaterMass, setSkaterMass] = useState(2);
  const [energyFriction, setEnergyFriction] = useState(false);
  const [energyProgress, setEnergyProgress] = useState(0.5); // 0=top, 1=bottom

  const isKinematicsModule =
    moduleId === 'fiz-hareket' ||
    moduleId === 'fiz-konum-zaman' ||
    moduleId === 'fiz-hiz-zaman' ||
    moduleId === 'fiz-ivme';

  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setSimTime((prev) => {
        const next = prev + dt;
        if (next >= duration) {
          setIsPlaying(false);
          return duration;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isPlaying, duration]);

  const kinSeries = useMemo(() => computeKinematicsSeries(v0, acc, duration, 0.5), [v0, acc, duration]);
  const buoyancy = useMemo(() => computeBuoyancyState(objVol, objDens, fluidDens, 10), [objVol, objDens, fluidDens]);

  // Report live observations
  useEffect(() => {
    if (moduleId === 'fiz-bilim') {
      const b = PHYSICS_BRANCHES[selectedBranchIdx];
      onObservationChange(`${b.scenario} → Alt Dal: ${b.branch} (${b.career}).`);
    } else if (moduleId === 'fiz-olcum') {
      const q = SI_QUANTITIES[selectedQtyIdx];
      onObservationChange(`${q.name}: ${q.kind}, ${q.dir}, SI birimi=${q.unit}. Dönüşüm: ${massG} g = ${(massG / 1000).toFixed(3)} kg.`);
    } else if (moduleId === 'fiz-vektor') {
      const rx = vecAMag * Math.cos((vecAAng * Math.PI) / 180) + vecBMag * Math.cos((vecBAng * Math.PI) / 180);
      const ry = vecAMag * Math.sin((vecAAng * Math.PI) / 180) + vecBMag * Math.sin((vecBAng * Math.PI) / 180);
      const rMag = Math.hypot(rx, ry);
      onObservationChange(`|A|=${vecAMag} (${vecAAng}°), |B|=${vecBMag} (${vecBAng}°) → Bileşke |R| = ${rMag.toFixed(2)} br.`);
    } else if (isKinematicsModule) {
      const xNow = v0 * simTime + 0.5 * acc * simTime * simTime;
      const vNow = v0 + acc * simTime;
      onObservationChange(`t=${simTime.toFixed(1)} s anında konum x=${xNow.toFixed(1)} m, anlık hız v=${vNow.toFixed(1)} m/s (v₀=${v0}, a=${acc}).`);
    } else if (moduleId === 'fiz-kuvvet') {
      const fS = frictionMu * blockMass * 10;
      const fNet = Math.max(0, appliedForce - fS);
      const aNet = fNet / blockMass;
      onObservationChange(`F_uyg=${appliedForce} N, F_s=${fS.toFixed(1)} N, m=${blockMass} kg → F_net=${fNet.toFixed(1)} N, ivme a=${aNet.toFixed(2)} m/s².`);
    } else if (moduleId === 'fiz-basinc') {
      if (pressurePhase === 'solid') {
        onObservationChange(`Katı Basıncı: F=${solidForce} N, S=${solidArea} m² → P = ${(solidForce / solidArea).toFixed(1)} Pa.`);
      } else if (pressurePhase === 'liquid') {
        onObservationChange(`Sıvı Basıncı: h=${liquidDepth} m, d=${liquidDens} g/cm³ → P = ${(liquidDepth * liquidDens * 10).toFixed(1)} kPa.`);
      } else {
        onObservationChange(`Gaz Basıncı (Sabit T): V=${gasVolume} L iken P = ${(400 / gasVolume).toFixed(1)} kPa (P·V = 400 sabit).`);
      }
    } else if (moduleId === 'fiz-kaldirma') {
      onObservationChange(`Durum: ${buoyancy.status}. Batan oran=%${(buoyancy.submergedRatio * 100).toFixed(0)}, G=${buoyancy.weightN} N, F_k=${buoyancy.buoyantForceN} N.`);
    } else if (moduleId === 'fiz-enerji') {
      const totalE = skaterMass * 10 * rampH;
      const ep = totalE * (1 - energyProgress);
      const heat = energyFriction ? totalE * 0.25 * energyProgress : 0;
      const ek = Math.max(0, totalE - ep - heat);
      onObservationChange(`Toplam=${totalE.toFixed(0)} J → E_p=${ep.toFixed(1)} J, E_k=${ek.toFixed(1)} J, Isı=${heat.toFixed(1)} J.`);
    }
  }, [
    moduleId,
    selectedBranchIdx,
    selectedQtyIdx,
    massG,
    vecAMag,
    vecAAng,
    vecBMag,
    vecBAng,
    isKinematicsModule,
    v0,
    acc,
    simTime,
    appliedForce,
    blockMass,
    frictionMu,
    pressurePhase,
    solidArea,
    solidForce,
    liquidDepth,
    liquidDens,
    gasVolume,
    buoyancy,
    rampH,
    skaterMass,
    energyFriction,
    energyProgress,
    onObservationChange,
  ]);

  // 1. FİZİK VE BİLİM
  if (moduleId === 'fiz-bilim') {
    const active = PHYSICS_BRANCHES[selectedBranchIdx];
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {PHYSICS_BRANCHES.map((item, idx) => (
            <button
              key={item.scenario}
              type="button"
              onClick={() => setSelectedBranchIdx(idx)}
              className={`p-3 text-left rounded-xl border transition-colors ${
                selectedBranchIdx === idx ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]' : 'bg-white text-slate-800 border-slate-200 hover:border-[#0284C7]'
              }`}
            >
              <div className="text-xs font-semibold">{item.scenario}</div>
            </button>
          ))}
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div className="text-xs text-slate-500">Seçilen Teknoloji / Olay</div>
            <div className="text-sm font-bold text-[#0B1F3A] mt-1">{active.scenario}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">İlişkili Fizik Alt Dalı</div>
            <div className="text-sm font-bold text-[#0284C7] mt-1">{active.branch}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Kariyer Keşfi</div>
            <div className="text-sm font-bold text-[#0D9488] mt-1">{active.career}</div>
          </div>
        </div>
      </div>
    );
  }

  // 2. ÖLÇÜM VE BİRİMLER
  if (moduleId === 'fiz-olcum') {
    const qty = SI_QUANTITIES[selectedQtyIdx];
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {SI_QUANTITIES.map((q, i) => (
            <button
              key={q.name}
              type="button"
              onClick={() => setSelectedQtyIdx(i)}
              className={`px-3 py-2 text-xs font-medium rounded-lg border ${
                selectedQtyIdx === i ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              {q.name}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
            <div className="text-base font-bold text-[#0B1F3A]">{qty.name}</div>
            <div>Temel / Türetilmiş: <span className="font-semibold text-[#0284C7]">{qty.kind}</span></div>
            <div>Skaler / Vektörel: <span className="font-semibold text-[#0D9488]">{qty.dir}</span></div>
            <div>SI Birimi: <span className="font-mono font-semibold">{qty.unit}</span></div>
            <div>Ölçüm Aracı: <span className="font-medium">{qty.tool}</span></div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="text-xs font-semibold text-[#0B1F3A]">SI Kütle Birim Dönüşüm Ölçeği</div>
            <label className="block text-xs text-slate-600">
              Gram (g): <span className="font-mono font-semibold">{massG} g</span>
              <input type="range" min={100} max={5000} step={50} value={massG} onChange={(e) => setMassG(Number(e.target.value))} className="w-full accent-[#0284C7]" />
            </label>
            <div className="font-mono text-xs bg-white border border-slate-200 rounded-lg p-2.5">
              {massG} g = {(massG / 1000).toFixed(3)} kg = {(massG * 1000).toLocaleString('tr-TR')} mg
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. VEKTÖR LABORATUVARI
  if (moduleId === 'fiz-vektor') {
    const scale = 18;
    const cx = 180;
    const cy = 140;
    const ax = vecAMag * Math.cos((vecAAng * Math.PI) / 180);
    const ay = vecAMag * Math.sin((vecAAng * Math.PI) / 180);
    const bx = vecBMag * Math.cos((vecBAng * Math.PI) / 180);
    const by = vecBMag * Math.sin((vecBAng * Math.PI) / 180);
    const rx = ax + bx;
    const ry = ay + by;
    const rMag = Math.hypot(rx, ry);
    const rDeg = (Math.atan2(ry, rx) * 180) / Math.PI;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-3">
          <svg viewBox="0 0 360 280" className="w-full h-auto" aria-label="Vektör toplama düzlemi">
            <defs>
              <marker id="arrowA" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#0284C7" />
              </marker>
              <marker id="arrowB" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#0D9488" />
              </marker>
              <marker id="arrowR" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#DC2626" />
              </marker>
            </defs>
            <line x1="0" y1={cy} x2="360" y2={cy} stroke="#CBD5E1" />
            <line x1={cx} y1="0" x2={cx} y2="280" stroke="#CBD5E1" />
            {/* Vector A from origin */}
            <line x1={cx} y1={cy} x2={cx + ax * scale} y2={cy - ay * scale} stroke="#0284C7" strokeWidth="3" markerEnd="url(#arrowA)" />
            {/* Vector B tip-to-tail */}
            <line
              x1={cx + ax * scale}
              y1={cy - ay * scale}
              x2={cx + rx * scale}
              y2={cy - ry * scale}
              stroke="#0D9488"
              strokeWidth="3"
              markerEnd="url(#arrowB)"
            />
            {/* Resultant R */}
            <line x1={cx} y1={cy} x2={cx + rx * scale} y2={cy - ry * scale} stroke="#DC2626" strokeWidth="3.5" strokeDasharray="5 3" markerEnd="url(#arrowR)" />
          </svg>
          <div className="text-xs text-slate-600 flex justify-between px-1">
            <span>Mavi: A · Turkuaz: B (Uç uca) · Kırmızı: Bileşke R</span>
            <span className="font-mono font-semibold text-[#DC2626]">|R| = {rMag.toFixed(2)} br</span>
          </div>
        </div>
        <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5 text-xs">
          <label className="block">
            Vektör A Büyüklüğü: <span className="font-mono font-semibold">{vecAMag} br</span>
            <input type="range" min={1} max={6} step={0.5} value={vecAMag} onChange={(e) => setVecAMag(Number(e.target.value))} className="w-full accent-[#0284C7]" />
          </label>
          <label className="block">
            Vektör A Açısı: <span className="font-mono font-semibold">{vecAAng}°</span>
            <input type="range" min={0} max={360} step={15} value={vecAAng} onChange={(e) => setVecAAng(Number(e.target.value))} className="w-full accent-[#0284C7]" />
          </label>
          <label className="block">
            Vektör B Büyüklüğü: <span className="font-mono font-semibold">{vecBMag} br</span>
            <input type="range" min={1} max={6} step={0.5} value={vecBMag} onChange={(e) => setVecBMag(Number(e.target.value))} className="w-full accent-[#0D9488]" />
          </label>
          <label className="block">
            Vektör B Açısı: <span className="font-mono font-semibold">{vecBAng}°</span>
            <input type="range" min={0} max={360} step={15} value={vecBAng} onChange={(e) => setVecBAng(Number(e.target.value))} className="w-full accent-[#0D9488]" />
          </label>
          <div className="bg-white border border-slate-200 rounded-lg p-3 font-mono space-y-1">
            <div>Rx = {rx.toFixed(2)}, Ry = {ry.toFixed(2)}</div>
            <div>|R| = {rMag.toFixed(2)} br · Açı = {rDeg.toFixed(1)}°</div>
          </div>
        </div>
      </div>
    );
  }

  // 4, 5, 6, 7. HAREKET / KONUM-ZAMAN / HIZ-ZAMAN / İVME
  if (isKinematicsModule) {
    const xNow = v0 * simTime + 0.5 * acc * simTime * simTime;
    const vNow = v0 + acc * simTime;
    const maxPos = Math.max(10, ...kinSeries.map((p) => Math.abs(p.x)));
    const maxVel = Math.max(5, ...kinSeries.map((p) => Math.abs(p.v)));

    const xGraphPts = kinSeries
      .map((p) => `${(p.t / duration) * 260 + 20},${110 - (p.x / maxPos) * 85}`)
      .join(' ');
    const vGraphPts = kinSeries
      .map((p) => `${(p.t / duration) * 260 + 20},${65 - (p.v / maxVel) * 45}`)
      .join(' ');
    const trackRatio = Math.max(0, Math.min(1, xNow / Math.max(1, maxPos)));

    return (
      <div className="space-y-4">
        {/* Track Animation */}
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (simTime >= duration) setSimTime(0);
                  setIsPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#102A4C]"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? 'Duraklat' : 'Hareketi Başlat'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setSimTime(0);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Sıfırla
              </button>
            </div>
            <div className="font-mono text-xs tabular-nums text-slate-700">
              t = {simTime.toFixed(1)} s · x = {xNow.toFixed(1)} m · v = {vNow.toFixed(1)} m/s
            </div>
          </div>

          <div className="relative h-14 bg-slate-100 rounded-lg border border-slate-200 overflow-hidden">
            <div className="absolute left-4 right-4 bottom-2 border-b-2 border-dashed border-slate-400" />
            <div
              className="absolute top-2.5 w-12 h-7 bg-[#0284C7] rounded-md flex items-center justify-center text-[10px] font-mono font-bold text-white shadow-sm transition-all duration-75"
              style={{ left: `calc(${(trackRatio * 100).toFixed(1)}% - ${(trackRatio * 4).toFixed(2)}rem + 0.5rem)` }}
            >
              Araç
            </div>
          </div>
        </div>

        {/* Simultaneous Controls + Graphs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
            <label className="block">
              İlk Hız v₀: <span className="font-mono font-semibold">{v0} m/s</span>
              <input type="range" min={0} max={20} value={v0} onChange={(e) => setV0(Number(e.target.value))} className="w-full accent-[#0284C7]" />
            </label>
            <label className="block">
              İvme a: <span className="font-mono font-semibold">{acc} m/s²</span>
              <input type="range" min={-4} max={6} step={0.5} value={acc} onChange={(e) => setAcc(Number(e.target.value))} className="w-full accent-[#06B6D4]" />
            </label>
            <label className="block">
              Süre t_max: <span className="font-mono font-semibold">{duration} s</span>
              <input type="range" min={2} max={10} value={duration} onChange={(e) => { setDuration(Number(e.target.value)); setSimTime(0); }} className="w-full accent-[#0D9488]" />
            </label>
            <label className="block">
              Zaman İmleci: <span className="font-mono font-semibold">{simTime.toFixed(1)} s</span>
              <input type="range" min={0} max={duration} step={0.1} value={simTime} onChange={(e) => { setIsPlaying(false); setSimTime(Number(e.target.value)); }} className="w-full accent-[#0B1F3A]" />
            </label>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-3">
            <div className="text-xs font-semibold text-[#0B1F3A] mb-1">Konum-Zaman (x–t) Grafiği</div>
            <svg viewBox="0 0 300 130" className="w-full h-auto" aria-label="Konum-Zaman grafiği">
              <line x1="20" y1="110" x2="290" y2="110" stroke="#475569" />
              <line x1="20" y1="15" x2="20" y2="115" stroke="#475569" />
              <polyline fill="none" stroke="#0284C7" strokeWidth="2.5" points={xGraphPts} />
              <circle cx={(simTime / duration) * 260 + 20} cy={110 - (xNow / maxPos) * 85} r="4.5" fill="#DC2626" />
            </svg>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-3">
            <div className="text-xs font-semibold text-[#0B1F3A] mb-1">Hız-Zaman (v–t) Grafiği</div>
            <svg viewBox="0 0 300 130" className="w-full h-auto" aria-label="Hız-Zaman grafiği">
              <line x1="20" y1="65" x2="290" y2="65" stroke="#475569" />
              <line x1="20" y1="15" x2="20" y2="115" stroke="#475569" />
              <polyline fill="none" stroke="#0D9488" strokeWidth="2.5" points={vGraphPts} />
              <circle cx={(simTime / duration) * 260 + 20} cy={65 - (vNow / maxVel) * 45} r="4.5" fill="#DC2626" />
            </svg>
          </div>
        </div>
      </div>
    );
  }

  // 8. KUVVET VE HAREKET
  if (moduleId === 'fiz-kuvvet') {
    const fS = frictionMu * blockMass * 10;
    const fNet = Math.max(0, appliedForce - fS);
    const aNet = fNet / blockMass;
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
          <svg viewBox="0 0 420 190" className="w-full h-auto" aria-label="Kuvvet ve kütle serbest cisim diyagramı">
            <rect x="20" y="140" width="380" height="16" fill="#E2E8F0" rx="4" />
            <rect x="160" y="75" width={55 + blockMass * 4} height={45 + blockMass * 2} fill="#0284C7" rx="6" />
            <text x={188 + blockMass * 2} y="108" textAnchor="middle" fill="white" fontSize="13" className="font-mono font-bold">
              {blockMass} kg
            </text>
            {/* Applied force arrow */}
            <line x1={215 + blockMass * 4} y1="100" x2={235 + blockMass * 4 + appliedForce * 2.5} y2="100" stroke="#059669" strokeWidth="4" />
            <text x={240 + blockMass * 4 + appliedForce * 2} y="90" fontSize="11" fill="#059669" className="font-mono font-bold">
              F = {appliedForce} N
            </text>
            {/* Friction arrow */}
            {fS > 0 && (
              <>
                <line x1="160" y1="130" x2={Math.max(30, 160 - fS * 2)} y2="130" stroke="#DC2626" strokeWidth="3.5" />
                <text x="65" y="120" fontSize="11" fill="#DC2626" className="font-mono font-bold">
                  F_s = {fS.toFixed(1)} N
                </text>
              </>
            )}
          </svg>
          <div className="grid grid-cols-3 gap-2 pt-2 font-mono text-xs">
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
              <div className="text-slate-500">Net Kuvvet</div>
              <div className="font-bold text-[#0B1F3A]">{fNet.toFixed(1)} N</div>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
              <div className="text-slate-500">İvme (a = F_net/m)</div>
              <div className="font-bold text-[#0284C7]">{aNet.toFixed(2)} m/s²</div>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
              <div className="text-slate-500">Hareket Durumu</div>
              <div className="font-bold text-[#0D9488]">{fNet > 0 ? 'İvmeleniyor' : 'Dengelenmiş'}</div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
          <label className="block">
            Uygulanan Kuvvet F: <span className="font-mono font-semibold">{appliedForce} N</span>
            <input type="range" min={0} max={50} value={appliedForce} onChange={(e) => setAppliedForce(Number(e.target.value))} className="w-full accent-[#059669]" />
          </label>
          <label className="block">
            Cisim Kütlesi m: <span className="font-mono font-semibold">{blockMass} kg</span>
            <input type="range" min={1} max={12} value={blockMass} onChange={(e) => setBlockMass(Number(e.target.value))} className="w-full accent-[#0284C7]" />
          </label>
          <label className="block">
            Sürtünme Katsayısı μ: <span className="font-mono font-semibold">{frictionMu}</span>
            <input type="range" min={0} max={0.6} step={0.05} value={frictionMu} onChange={(e) => setFrictionMu(Number(e.target.value))} className="w-full accent-[#DC2626]" />
          </label>
        </div>
      </div>
    );
  }

  // 9. KATI, SIVI VE GAZ BASINCI
  if (moduleId === 'fiz-basinc') {
    return (
      <div className="space-y-4">
        <div className="flex gap-1 bg-slate-100 p-1 rounded-lg w-fit">
          {([
            ['solid', 'Katı Basıncı (P = F/S)'],
            ['liquid', 'Sıvı Basıncı (P = h·d·g)'],
            ['gas', 'Gaz Basıncı (P·V = Sabit)'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setPressurePhase(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md ${pressurePhase === key ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600'}`}
            >
              {label}
            </button>
          ))}
        </div>

        {pressurePhase === 'solid' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white border border-slate-200 rounded-xl p-4">
            <div className="space-y-3 text-xs">
              <label className="block">
                Ağırlık / Kuvvet F: <span className="font-mono font-semibold">{solidForce} N</span>
                <input type="range" min={10} max={100} value={solidForce} onChange={(e) => setSolidForce(Number(e.target.value))} className="w-full accent-[#0284C7]" />
              </label>
              <label className="block">
                Temas Alanı S: <span className="font-mono font-semibold">{solidArea} m²</span>
                <input type="range" min={1} max={10} step={0.5} value={solidArea} onChange={(e) => setSolidArea(Number(e.target.value))} className="w-full accent-[#0D9488]" />
              </label>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col justify-center font-mono">
              <div className="text-xs text-slate-500">Ölçülen Katı Basıncı</div>
              <div className="text-2xl font-bold text-[#0B1F3A] mt-1">{(solidForce / solidArea).toFixed(1)} Pa</div>
            </div>
          </div>
        )}

        {pressurePhase === 'liquid' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white border border-slate-200 rounded-xl p-4">
            <div className="space-y-3 text-xs">
              <label className="block">
                Derinlik h: <span className="font-mono font-semibold">{liquidDepth} m</span>
                <input type="range" min={0.5} max={10} step={0.5} value={liquidDepth} onChange={(e) => setLiquidDepth(Number(e.target.value))} className="w-full accent-[#0284C7]" />
              </label>
              <label className="block">
                Sıvı Yoğunluğu d: <span className="font-mono font-semibold">{liquidDens} g/cm³</span>
                <input type="range" min={0.6} max={2.0} step={0.1} value={liquidDens} onChange={(e) => setLiquidDens(Number(e.target.value))} className="w-full accent-[#0D9488]" />
              </label>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col justify-center font-mono">
              <div className="text-xs text-slate-500">Sıvı Basıncı (g = 10 m/s²)</div>
              <div className="text-2xl font-bold text-[#0284C7] mt-1">{(liquidDepth * liquidDens * 10).toFixed(1)} kPa</div>
            </div>
          </div>
        )}

        {pressurePhase === 'gas' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white border border-slate-200 rounded-xl p-4">
            <div className="space-y-3 text-xs">
              <label className="block">
                Piston Hacmi V: <span className="font-mono font-semibold">{gasVolume} L</span>
                <input type="range" min={1} max={10} step={0.5} value={gasVolume} onChange={(e) => setGasVolume(Number(e.target.value))} className="w-full accent-[#06B6D4]" />
              </label>
              <div className="text-slate-600">Sabit sıcaklıkta hacim küçüldükçe birim yüzeye çarpan molekül sayısı artar.</div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col justify-center font-mono">
              <div className="text-xs text-slate-500">Manometre Okuması (P·V = 400)</div>
              <div className="text-2xl font-bold text-[#0D9488] mt-1">{(400 / gasVolume).toFixed(1)} kPa</div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 10. KALDIRMA KUVVETİ
  if (moduleId === 'fiz-kaldirma') {
    const topY =
      buoyancy.status === 'Batıyor'
        ? 158
        : buoyancy.status === 'Askıda Kalıyor'
          ? 120
          : 70 + buoyancy.submergedRatio * 42 - 42;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-4">
          <svg viewBox="0 0 320 230" className="w-full h-auto" aria-label="Arşimet kaldırma kuvveti tankı">
            <rect x="60" y="30" width="200" height="180" fill="#F8FAFC" stroke="#0B1F3A" strokeWidth="2.5" rx="6" />
            <rect x="62" y="85" width="196" height="123" fill="#06B6D4" fillOpacity="0.28" />
            <rect x="130" y={topY} width="60" height="48" fill="#D97706" stroke="#78350F" strokeWidth="2" rx="4" />
            <text x="160" y={topY + 28} textAnchor="middle" fill="white" fontSize="11" className="font-mono font-bold">
              {objDens} g/cm³
            </text>
          </svg>
        </div>
        <div className="lg:col-span-6 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
          <label className="block">
            Cisim Yoğunluğu: <span className="font-mono font-semibold">{objDens} g/cm³</span>
            <input type="range" min={0.2} max={2.5} step={0.1} value={objDens} onChange={(e) => setObjDens(Number(e.target.value))} className="w-full accent-[#D97706]" />
          </label>
          <label className="block">
            Sıvı Yoğunluğu: <span className="font-mono font-semibold">{fluidDens} g/cm³</span>
            <input type="range" min={0.6} max={2.0} step={0.1} value={fluidDens} onChange={(e) => setFluidDens(Number(e.target.value))} className="w-full accent-[#06B6D4]" />
          </label>
          <label className="block">
            Cisim Hacmi: <span className="font-mono font-semibold">{objVol} cm³</span>
            <input type="range" min={500} max={2000} step={100} value={objVol} onChange={(e) => setObjVol(Number(e.target.value))} className="w-full accent-[#0284C7]" />
          </label>
          <div className="grid grid-cols-2 gap-2 bg-white border border-slate-200 rounded-lg p-3 font-mono">
            <div>Durum: <span className="font-bold text-[#0B1F3A]">{buoyancy.status}</span></div>
            <div>Batan Hacim: %{(buoyancy.submergedRatio * 100).toFixed(0)}</div>
            <div>Ağırlık G: {buoyancy.weightN} N</div>
            <div>Kaldırma F_k: {buoyancy.buoyantForceN} N</div>
          </div>
        </div>
      </div>
    );
  }

  // 11. İŞ VE ENERJİ
  const totalE = skaterMass * 10 * rampH;
  const ep = totalE * (1 - energyProgress);
  const heat = energyFriction ? totalE * 0.25 * energyProgress : 0;
  const ek = Math.max(0, totalE - ep - heat);
  const speed = Math.sqrt((2 * ek) / skaterMass);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="grid grid-cols-4 gap-3 h-40 items-end border-b border-slate-200 pb-2 px-4">
          {[
            ['Potansiyel (E_p)', ep, 'bg-[#0284C7]'],
            ['Kinetik (E_k)', ek, 'bg-[#059669]'],
            ['Isı (Sürtünme)', heat, 'bg-[#DC2626]'],
            ['Toplam (E_M)', totalE, 'bg-[#0B1F3A]'],
          ].map(([lbl, val, color]) => (
            <div key={String(lbl)} className="flex flex-col items-center justify-end h-full">
              <span className="text-[11px] font-mono font-semibold mb-1">{Number(val).toFixed(0)} J</span>
              <div className={`w-12 rounded-t ${color}`} style={{ height: `${Math.max(4, (Number(val) / Math.max(1, totalE)) * 100)}%` }} />
              <span className="text-[11px] text-slate-600 mt-1 text-center">{lbl}</span>
            </div>
          ))}
        </div>
        <div className="font-mono text-xs text-[#0B1F3A] flex justify-between">
          <span>Anlık Sürat: v = {speed.toFixed(2)} m/s</span>
          <span>Konum İlerlemesi: %{(energyProgress * 100).toFixed(0)} iniş</span>
        </div>
      </div>
      <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
        <label className="block">
          Rampa Yüksekliği h: <span className="font-mono font-semibold">{rampH} m</span>
          <input type="range" min={2} max={20} value={rampH} onChange={(e) => setRampH(Number(e.target.value))} className="w-full accent-[#0284C7]" />
        </label>
        <label className="block">
          Kütle m: <span className="font-mono font-semibold">{skaterMass} kg</span>
          <input type="range" min={1} max={10} value={skaterMass} onChange={(e) => setSkaterMass(Number(e.target.value))} className="w-full accent-[#059669]" />
        </label>
        <label className="block">
          Rampa Konumu (Tepe → Dip): <span className="font-mono font-semibold">{(energyProgress * 100).toFixed(0)}%</span>
          <input type="range" min={0} max={1} step={0.05} value={energyProgress} onChange={(e) => setEnergyProgress(Number(e.target.value))} className="w-full accent-[#0B1F3A]" />
        </label>
        <button
          type="button"
          onClick={() => setEnergyFriction((v) => !v)}
          className={`w-full py-2 px-3 rounded-lg font-medium border ${
            energyFriction ? 'bg-[#DC2626] text-white border-[#DC2626]' : 'bg-white text-slate-700 border-slate-300'
          }`}
        >
          Yüzey Sürtünmesi: {energyFriction ? 'Açık (Isı Kaybı Var)' : 'Kapalı (İdeal Korunum)'}
        </button>
      </div>
    </div>
  );
}
