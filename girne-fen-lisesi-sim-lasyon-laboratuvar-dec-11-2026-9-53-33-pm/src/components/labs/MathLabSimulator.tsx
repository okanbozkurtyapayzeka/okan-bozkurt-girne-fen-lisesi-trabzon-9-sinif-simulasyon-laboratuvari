import { useEffect, useMemo, useState } from 'react';
import {
  computeStatistics,
  describeFunctionTransformation,
  evaluateTransformedFunction,
  type LinearParams,
} from '../../utils/scienceMath';

interface SimulatorProps {
  moduleId: string;
  onObservationChange: (summary: string) => void;
}

export function MathLabSimulator({ moduleId, onObservationChange }: SimulatorProps) {
  // 1. Sayılar ve Sayı Doğrusu
  const [intervalA, setIntervalA] = useState<[number, number]>([-3, 5]);
  const [closedA, setClosedA] = useState<[boolean, boolean]>([true, false]);
  const [intervalB, setIntervalB] = useState<[number, number]>([1, 7]);
  const [closedB, setClosedB] = useState<[boolean, boolean]>([false, true]);
  const [radicalN, setRadicalN] = useState(2);

  // 2 & 3. Fonksiyonlar ve Parametrik Grafikler
  const [fnParams, setFnParams] = useState<LinearParams>({ a: 1, r: 2, k: 1, mode: 'abs' });
  const [whyAnswer, setWhyAnswer] = useState('');
  const [whyChecked, setWhyChecked] = useState(false);

  // 4. Denklem ve Eşitsizlik
  const [eqA, setEqA] = useState(2);
  const [eqB, setEqB] = useState(1);
  const [eqC, setEqC] = useState(1);
  const [eqD, setEqD] = useState(4);
  const [ineqOp, setIneqOp] = useState<'>' | '<' | '='>('>');

  // 5. Geometri (Üçgen Eşitsizliği)
  const [sideA, setSideA] = useState(5);
  const [sideB, setSideB] = useState(6);
  const [sideC, setSideC] = useState(7);

  // 6. Eşlik ve Benzerlik
  const [scaleK, setScaleK] = useState(1.5);
  const [shiftX, setShiftX] = useState(3);
  const [reflectY, setReflectY] = useState(false);

  // 7. Algoritma ve Mantık
  const [propP, setPropP] = useState(true);
  const [propQ, setPropQ] = useState(false);
  const [logicOp, setLogicOp] = useState<'∧' | '∨' | '⇒' | '⇔'>('⇒');
  const [algoN, setAlgoN] = useState(5);

  // 8. İstatistik
  const [rawDataText, setRawDataText] = useState('12, 14, 14, 16, 19, 21');

  // 9. Olasılık
  const [probTrials, setProbTrials] = useState(200);
  const [probMode, setProbMode] = useState<'coin' | 'dice'>('dice');
  const [probSeed, setProbSeed] = useState(1);

  // Derived observations reported to parent 12-step inquiry
  const functionReasons = useMemo(() => describeFunctionTransformation(fnParams), [fnParams]);

  const statsValues = useMemo(
    () =>
      rawDataText
        .split(/[\s,;]+/)
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n)),
    [rawDataText],
  );
  const stats = useMemo(() => computeStatistics(statsValues), [statsValues]);

  const probResults = useMemo(() => {
    const outcomes = probMode === 'coin' ? ['Yazı', 'Tura'] : ['1', '2', '3', '4', '5', '6'];
    const counts = new Array(outcomes.length).fill(0);
    // Deterministic pseudo-random generator for reproducible classroom runs
    let s = probSeed * 9301 + 49297;
    for (let i = 0; i < probTrials; i++) {
      s = (s * 16807) % 2147483647;
      const idx = s % outcomes.length;
      counts[idx]++;
    }
    return outcomes.map((label, i) => ({
      label,
      count: counts[i],
      expRatio: Number((counts[i] / probTrials).toFixed(3)),
      theoRatio: Number((1 / outcomes.length).toFixed(3)),
    }));
  }, [probTrials, probMode, probSeed]);

  useEffect(() => {
    if (moduleId === 'mat-sayilar') {
      const low = Math.max(intervalA[0], intervalB[0]);
      const high = Math.min(intervalA[1], intervalB[1]);
      onObservationChange(
        `A=[${intervalA[0]},${intervalA[1]}] ve B=[${intervalB[0]},${intervalB[1]}] kesişim sınırı: ${
          low <= high ? `[${low}, ${high}]` : 'Boş Küme'
        }, √${radicalN} ≈ ${Math.sqrt(radicalN).toFixed(3)}.`,
      );
    } else if (moduleId === 'mat-grafik' || moduleId === 'mat-fonksiyon') {
      const domain = 'ℝ';
      const range =
        fnParams.mode === 'linear'
          ? fnParams.a === 0
            ? `{${fnParams.k}}`
            : 'ℝ'
          : fnParams.a >= 0
            ? `[${fnParams.k}, ∞)`
            : `(−∞, ${fnParams.k}]`;
      onObservationChange(
        `Fonksiyon g(x) parametreleri: a=${fnParams.a}, r=${fnParams.r}, k=${fnParams.k}. Tanım Kümesi=${domain}, Değer/Görüntü Kümesi=${range}.`,
      );
    } else if (moduleId === 'mat-denklem') {
      const diff = eqA - eqC;
      const rootText = diff !== 0 ? `x₀ = ${((eqD - eqB) / diff).toFixed(2)}` : 'Doğrular paralel';
      onObservationChange(`Denklem ${eqA}x + ${eqB} ${ineqOp} ${eqC}x + ${eqD} incelendi (${rootText}).`);
    } else if (moduleId === 'mat-geometri') {
      const valid = sideA + sideB > sideC && sideA + sideC > sideB && sideB + sideC > sideA;
      onObservationChange(
        `Kenarlar a=${sideA}, b=${sideB}, c=${sideC}. Üçgen eşitsizliği: ${valid ? 'Sağlanıyor' : 'Sağlanmıyor'}.`,
      );
    } else if (moduleId === 'mat-benzerlik') {
      onObservationChange(
        `Benzerlik oranı k=${scaleK}, çevre oranı=${scaleK}, alan oranı k²=${(scaleK * scaleK).toFixed(2)}, yatay öteleme=${shiftX}.`,
      );
    } else if (moduleId === 'mat-algoritma') {
      const truth =
        logicOp === '∧'
          ? propP && propQ
          : logicOp === '∨'
            ? propP || propQ
            : logicOp === '⇒'
              ? !propP || propQ
              : propP === propQ;
      onObservationChange(
        `Mantık ifadesi (${propP ? 1 : 0} ${logicOp} ${propQ ? 1 : 0}) = ${truth ? '1 (Doğru)' : '0 (Yanlış)'}; 1..${algoN} toplamı = ${(algoN * (algoN + 1)) / 2}.`,
      );
    } else if (moduleId === 'mat-istatistik') {
      onObservationChange(
        `n=${stats.count} veri için Ortalama=${stats.mean}, Medyan=${stats.median}, Açıklık=${stats.range}, Std.Sapma=${stats.stdDev}.`,
      );
    } else if (moduleId === 'mat-olasilik') {
      const first = probResults[0];
      onObservationChange(
        `${probTrials} denemede "${first.label}" deneysel oranı=${first.expRatio} (teorik=${first.theoRatio}).`,
      );
    }
  }, [
    moduleId,
    intervalA,
    intervalB,
    radicalN,
    fnParams,
    eqA,
    eqB,
    eqC,
    eqD,
    ineqOp,
    sideA,
    sideB,
    sideC,
    scaleK,
    shiftX,
    propP,
    propQ,
    logicOp,
    algoN,
    stats,
    probTrials,
    probResults,
    onObservationChange,
  ]);

  // Helper SVG coordinate system [-8, 8] -> 360x280
  const mapX = (x: number) => ((x + 8) / 16) * 360;
  const mapY = (y: number) => 280 - ((y + 8) / 16) * 280;

  // MODULE 1: SAYILAR VE SAYI DOĞRUSU
  if (moduleId === 'mat-sayilar') {
    const mapNum = (v: number) => ((v + 10) / 20) * 560 + 20;
    const interStart = Math.max(intervalA[0], intervalB[0]);
    const interEnd = Math.min(intervalA[1], intervalB[1]);
    const hasInter = interStart < interEnd || (interStart === interEnd && closedA[0] && closedB[0]);
    const radVal = Math.sqrt(radicalN);

    return (
      <div className="space-y-5">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <svg viewBox="0 0 600 185" className="w-full h-auto" aria-label="Gerçek sayı doğrusu">
            <line x1="20" y1="95" x2="580" y2="95" stroke="#0B1F3A" strokeWidth="2" />
            {Array.from({ length: 21 }, (_, i) => i - 10).map((tick) => {
              const tx = mapNum(tick);
              return (
                <g key={tick}>
                  <line x1={tx} y1="89" x2={tx} y2="101" stroke="#475569" strokeWidth="1.2" />
                  <text x={tx} y="116" textAnchor="middle" fontSize="10" fill="#475569" className="font-mono">
                    {tick}
                  </text>
                </g>
              );
            })}
            {/* Interval A */}
            <line x1={mapNum(intervalA[0])} y1="45" x2={mapNum(intervalA[1])} y2="45" stroke="#0284C7" strokeWidth="5" />
            <circle cx={mapNum(intervalA[0])} cy="45" r="5" fill={closedA[0] ? '#0284C7' : '#ffffff'} stroke="#0284C7" strokeWidth="2" />
            <circle cx={mapNum(intervalA[1])} cy="45" r="5" fill={closedA[1] ? '#0284C7' : '#ffffff'} stroke="#0284C7" strokeWidth="2" />
            <text x="20" y="30" fontSize="11" fill="#0284C7" fontWeight="600">
              Küme A: {closedA[0] ? '[' : '('}{intervalA[0]}, {intervalA[1]}{closedA[1] ? ']' : ')'}
            </text>

            {/* Interval B */}
            <line x1={mapNum(intervalB[0])} y1="70" x2={mapNum(intervalB[1])} y2="70" stroke="#0D9488" strokeWidth="5" />
            <circle cx={mapNum(intervalB[0])} cy="70" r="5" fill={closedB[0] ? '#0D9488' : '#ffffff'} stroke="#0D9488" strokeWidth="2" />
            <circle cx={mapNum(intervalB[1])} cy="70" r="5" fill={closedB[1] ? '#0D9488' : '#ffffff'} stroke="#0D9488" strokeWidth="2" />
            <text x="310" y="30" fontSize="11" fill="#0D9488" fontWeight="600">
              Küme B: {closedB[0] ? '[' : '('}{intervalB[0]}, {intervalB[1]}{closedB[1] ? ']' : ')'}
            </text>

            {/* Intersection highlight on axis */}
            {hasInter && (
              <line x1={mapNum(interStart)} y1="95" x2={mapNum(interEnd)} y2="95" stroke="#D97706" strokeWidth="7" strokeOpacity="0.85" />
            )}

            {/* Radical pin */}
            <line x1={mapNum(radVal)} y1="128" x2={mapNum(radVal)} y2="97" stroke="#DC2626" strokeWidth="2" strokeDasharray="3 2" />
            <circle cx={mapNum(radVal)} cy="95" r="4.5" fill="#DC2626" />
            <text x={mapNum(radVal)} y="145" textAnchor="middle" fontSize="11" fill="#DC2626" fontWeight="600" className="font-mono">
              √{radicalN} ≈ {radVal.toFixed(2)}
            </text>
          </svg>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#0284C7]">
              <span>A Aralığı Sınırları</span>
              <span className="font-mono">{closedA[0] ? '[' : '('}{intervalA[0]}, {intervalA[1]}{closedA[1] ? ']' : ')'}</span>
            </div>
            <label className="block text-xs text-slate-600">
              Alt sınır: {intervalA[0]}
              <input type="range" min={-9} max={intervalA[1] - 1} value={intervalA[0]} onChange={(e) => setIntervalA([Number(e.target.value), intervalA[1]])} className="w-full accent-[#0284C7]" />
            </label>
            <label className="block text-xs text-slate-600">
              Üst sınır: {intervalA[1]}
              <input type="range" min={intervalA[0] + 1} max={9} value={intervalA[1]} onChange={(e) => setIntervalA([intervalA[0], Number(e.target.value)])} className="w-full accent-[#0284C7]" />
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setClosedA([!closedA[0], closedA[1]])} className="px-2.5 py-1 text-xs rounded border border-slate-300 bg-white hover:bg-slate-100">
                Sol: {closedA[0] ? 'Kapalı [' : 'Açık ('}
              </button>
              <button type="button" onClick={() => setClosedA([closedA[0], !closedA[1]])} className="px-2.5 py-1 text-xs rounded border border-slate-300 bg-white hover:bg-slate-100">
                Sağ: {closedA[1] ? 'Kapalı ]' : 'Açık )'}
              </button>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#0D9488]">
              <span>B Aralığı Sınırları</span>
              <span className="font-mono">{closedB[0] ? '[' : '('}{intervalB[0]}, {intervalB[1]}{closedB[1] ? ']' : ')'}</span>
            </div>
            <label className="block text-xs text-slate-600">
              Alt sınır: {intervalB[0]}
              <input type="range" min={-9} max={intervalB[1] - 1} value={intervalB[0]} onChange={(e) => setIntervalB([Number(e.target.value), intervalB[1]])} className="w-full accent-[#0D9488]" />
            </label>
            <label className="block text-xs text-slate-600">
              Üst sınır: {intervalB[1]}
              <input type="range" min={intervalB[0] + 1} max={9} value={intervalB[1]} onChange={(e) => setIntervalB([intervalB[0], Number(e.target.value)])} className="w-full accent-[#0D9488]" />
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setClosedB([!closedB[0], closedB[1]])} className="px-2.5 py-1 text-xs rounded border border-slate-300 bg-white hover:bg-slate-100">
                Sol: {closedB[0] ? 'Kapalı [' : 'Açık ('}
              </button>
              <button type="button" onClick={() => setClosedB([closedB[0], !closedB[1]])} className="px-2.5 py-1 text-xs rounded border border-slate-300 bg-white hover:bg-slate-100">
                Sağ: {closedB[1] ? 'Kapalı ]' : 'Açık )'}
              </button>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2">
            <div className="text-xs font-semibold text-[#0B1F3A]">Köklü / İrrasyonel Konum</div>
            <label className="block text-xs text-slate-600">
              Kök içi sayı (n = {radicalN}) → √{radicalN} = <span className="font-mono font-semibold">{radVal.toFixed(4)}</span>
              <input type="range" min={1} max={50} value={radicalN} onChange={(e) => setRadicalN(Number(e.target.value))} className="w-full accent-[#DC2626] mt-1" />
            </label>
            <div className="text-xs text-slate-700 pt-1">
              Sınıfı: <span className="font-semibold">{Number.isInteger(radVal) ? 'Rasyonel Tam Sayı (ℤ ⊂ ℚ)' : 'İrrasyonel Sayı (ℚ′)'}</span>
            </div>
            <div className="text-xs text-amber-700 font-medium">
              A ∩ B Kesişim: {hasInter ? `${interStart} ile ${interEnd} arası` : 'Boş Küme (∅)'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // MODULE 2 & 3: FONKSİYON VE PARAMETRİK GRAFİK LABORATUVARI
  if (moduleId === 'mat-fonksiyon' || moduleId === 'mat-grafik') {
    const sampleXs = [-4, -2, 0, fnParams.r, fnParams.r + 2, 5];
    const uniqueXs = [...new Set(sampleXs)].sort((a, b) => a - b);
    const refPoints: string[] = [];
    const transPoints: string[] = [];

    for (let x = -8; x <= 8; x += 0.25) {
      const ry = evaluateTransformedFunction(x, { a: 1, r: 0, k: 0, mode: fnParams.mode });
      const ty = evaluateTransformedFunction(x, fnParams);
      if (ry >= -8.5 && ry <= 8.5) refPoints.push(`${mapX(x).toFixed(1)},${mapY(ry).toFixed(1)}`);
      if (ty >= -8.5 && ty <= 8.5) transPoints.push(`${mapX(x).toFixed(1)},${mapY(ty).toFixed(1)}`);
    }

    const formulaText =
      fnParams.mode === 'linear'
        ? `g(x) = ${fnParams.a}·(x ${fnParams.r >= 0 ? `− ${fnParams.r}` : `+ ${Math.abs(fnParams.r)}`}) ${fnParams.k >= 0 ? `+ ${fnParams.k}` : `− ${Math.abs(fnParams.k)}`}`
        : fnParams.mode === 'abs'
          ? `g(x) = ${fnParams.a}·|x ${fnParams.r >= 0 ? `− ${fnParams.r}` : `+ ${Math.abs(fnParams.r)}`}| ${fnParams.k >= 0 ? `+ ${fnParams.k}` : `− ${Math.abs(fnParams.k)}`}`
          : `g(x) = ${fnParams.a}·(x ${fnParams.r >= 0 ? `− ${fnParams.r}` : `+ ${Math.abs(fnParams.r)}`})² ${fnParams.k >= 0 ? `+ ${fnParams.k}` : `− ${Math.abs(fnParams.k)}`}`;

    const valueRange =
      fnParams.mode === 'linear'
        ? fnParams.a === 0
          ? `{${fnParams.k}}`
          : 'ℝ = (−∞, +∞)'
        : fnParams.a > 0
          ? `[${fnParams.k}, +∞)`
          : fnParams.a < 0
            ? `(−∞, ${fnParams.k}]`
            : `{${fnParams.k}}`;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg p-3">
          <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
            {([
              ['linear', 'Doğrusal f(x)=x'],
              ['abs', 'Mutlak Değer f(x)=|x|'],
              ['quadratic', 'Parabol f(x)=x² (İleri)'],
            ] as const).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => setFnParams((p) => ({ ...p, mode: m }))}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  fnParams.mode === m ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600 hover:text-[#0B1F3A]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="font-mono text-sm font-semibold text-[#0284C7]">{formulaText}</div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-3">
            <svg viewBox="0 0 360 280" className="w-full h-auto" aria-label="Fonksiyon koordinat grafiği">
              {[-6, -4, -2, 0, 2, 4, 6].map((g) => (
                <g key={g}>
                  <line x1={mapX(g)} y1="0" x2={mapX(g)} y2="280" stroke="#E2E8F0" strokeWidth="1" />
                  <line x1="0" y1={mapY(g)} x2="360" y2={mapY(g)} stroke="#E2E8F0" strokeWidth="1" />
                </g>
              ))}
              <line x1="0" y1={mapY(0)} x2="360" y2={mapY(0)} stroke="#475569" strokeWidth="1.5" />
              <line x1={mapX(0)} y1="0" x2={mapX(0)} y2="280" stroke="#475569" strokeWidth="1.5" />

              {/* Reference curve */}
              <polyline fill="none" stroke="#94A3B8" strokeWidth="1.8" strokeDasharray="4 4" points={refPoints.join(' ')} />
              {/* Transformed curve */}
              <polyline fill="none" stroke="#0284C7" strokeWidth="3" points={transPoints.join(' ')} />

              {/* Key vertex / reference point (r, k) */}
              <circle cx={mapX(fnParams.r)} cy={mapY(fnParams.k)} r="5" fill="#06B6D4" stroke="#0B1F3A" strokeWidth="1.5" />
              <text x={Math.min(300, Math.max(12, mapX(fnParams.r) + 8))} y={Math.max(16, mapY(fnParams.k) - 8)} fontSize="10" fill="#0B1F3A" className="font-mono font-semibold">
                ({fnParams.r}, {fnParams.k})
              </text>
            </svg>
            <div className="flex items-center justify-between text-xs text-slate-500 px-1 pt-1">
              <span>Kesikli gri: Referans f(x) · Mavi: Dönüşmüş g(x)</span>
              <span>Tanım: ℝ · Değer: {valueRange}</span>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2.5">
              <label className="block text-xs font-medium text-slate-700">
                Ölçek / Yansıma Katsayısı (a = <span className="font-mono font-semibold">{fnParams.a}</span>)
                <input
                  type="range"
                  min={-3}
                  max={3}
                  step={0.5}
                  value={fnParams.a}
                  onChange={(e) => setFnParams((p) => ({ ...p, a: Number(e.target.value) }))}
                  className="w-full accent-[#0284C7]"
                />
              </label>
              <label className="block text-xs font-medium text-slate-700">
                Yatay Öteleme (r = <span className="font-mono font-semibold">{fnParams.r}</span> birim)
                <input
                  type="range"
                  min={-5}
                  max={5}
                  step={1}
                  value={fnParams.r}
                  onChange={(e) => setFnParams((p) => ({ ...p, r: Number(e.target.value) }))}
                  className="w-full accent-[#06B6D4]"
                />
              </label>
              <label className="block text-xs font-medium text-slate-700">
                Dikey Öteleme (k = <span className="font-mono font-semibold">{fnParams.k}</span> birim)
                <input
                  type="range"
                  min={-5}
                  max={5}
                  step={1}
                  value={fnParams.k}
                  onChange={(e) => setFnParams((p) => ({ ...p, k: Number(e.target.value) }))}
                  className="w-full accent-[#0D9488]"
                />
              </label>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-1.5 font-mono">x (Tanım)</th>
                    <th className="px-3 py-1.5 font-mono">f(x)</th>
                    <th className="px-3 py-1.5 font-mono text-[#0284C7]">g(x) (Değer)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  {uniqueXs.map((xv) => (
                    <tr key={xv}>
                      <td className="px-3 py-1.5">{xv}</td>
                      <td className="px-3 py-1.5 text-slate-500">
                        {evaluateTransformedFunction(xv, { a: 1, r: 0, k: 0, mode: fnParams.mode }).toFixed(1)}
                      </td>
                      <td className="px-3 py-1.5 font-semibold text-[#0B1F3A]">
                        {evaluateTransformedFunction(xv, fnParams).toFixed(1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Öğrenciye grafiğin neden değiştiğini sorma paneli */}
        <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-4 space-y-2">
          <div className="text-xs font-semibold text-[#1E3A8A]">
            Sorgulama İstasyonu: Grafik neden bu yöne ve miktarda değişti?
          </div>
          <p className="text-xs text-slate-700">
            Şu anki parametreler (a={fnParams.a}, r={fnParams.r}, k={fnParams.k}) grafiği nasıl etkiledi? Kısa bilimsel açıklamanı yaz ve nedenleriyle karşılaştır:
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={whyAnswer}
              onChange={(e) => setWhyAnswer(e.target.value)}
              placeholder="Örn: r pozitif olduğu için sağa, k pozitif olduğu için yukarı ötelendi..."
              className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
            />
            <button
              type="button"
              onClick={() => setWhyChecked(true)}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#102A4C] rounded-lg whitespace-nowrap"
            >
              Nedenini Karşılaştır
            </button>
          </div>
          {whyChecked && (
            <ul className="text-xs text-slate-800 space-y-1 pt-2 list-disc pl-4">
              {functionReasons.map((reason, idx) => (
                <li key={idx}>{reason}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }

  // MODULE 4: DENKLEM VE EŞİTSİZLİK
  if (moduleId === 'mat-denklem') {
    const diff = eqA - eqC;
    const rootX = diff !== 0 ? (eqD - eqB) / diff : null;
    const leftPts: string[] = [];
    const rightPts: string[] = [];
    for (let x = -8; x <= 8; x += 1) {
      leftPts.push(`${mapX(x)},${mapY(eqA * x + eqB)}`);
      rightPts.push(`${mapX(x)},${mapY(eqC * x + eqD)}`);
    }

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-3">
            <svg viewBox="0 0 360 280" className="w-full h-auto" aria-label="Denklem ve eşitsizlik grafiği">
              {[-6, -4, -2, 0, 2, 4, 6].map((g) => (
                <g key={g}>
                  <line x1={mapX(g)} y1="0" x2={mapX(g)} y2="280" stroke="#E2E8F0" />
                  <line x1="0" y1={mapY(g)} x2="360" y2={mapY(g)} stroke="#E2E8F0" />
                </g>
              ))}
              <line x1="0" y1={mapY(0)} x2="360" y2={mapY(0)} stroke="#475569" strokeWidth="1.5" />
              <line x1={mapX(0)} y1="0" x2={mapX(0)} y2="280" stroke="#475569" strokeWidth="1.5" />
              <polyline fill="none" stroke="#0284C7" strokeWidth="2.5" points={leftPts.join(' ')} />
              <polyline fill="none" stroke="#0D9488" strokeWidth="2.5" points={rightPts.join(' ')} />
              {rootX !== null && Math.abs(rootX) <= 8 && (
                <>
                  <circle cx={mapX(rootX)} cy={mapY(eqA * rootX + eqB)} r="5" fill="#DC2626" />
                  <text x={mapX(rootX) + 6} y={mapY(eqA * rootX + eqB) - 6} fontSize="10" fill="#DC2626" className="font-mono font-semibold">
                    Kesişim ({rootX.toFixed(2)}, {(eqA * rootX + eqB).toFixed(2)})
                  </text>
                </>
              )}
            </svg>
          </div>
          <div className="lg:col-span-5 space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="font-mono text-sm font-semibold text-[#0B1F3A]">
              {eqA}x + ({eqB}) {ineqOp} {eqC}x + ({eqD})
            </div>
            <div className="flex gap-2">
              {(['=', '>', '<'] as const).map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => setIneqOp(op)}
                  className={`px-3 py-1.5 text-xs font-mono rounded-md border ${
                    ineqOp === op ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]' : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  {op}
                </button>
              ))}
            </div>
            <label className="block text-xs">
              Sol eğim a = {eqA}
              <input type="range" min={-4} max={4} step={0.5} value={eqA} onChange={(e) => setEqA(Number(e.target.value))} className="w-full accent-[#0284C7]" />
            </label>
            <label className="block text-xs">
              Sol sabit b = {eqB}
              <input type="range" min={-5} max={5} value={eqB} onChange={(e) => setEqB(Number(e.target.value))} className="w-full accent-[#0284C7]" />
            </label>
            <label className="block text-xs">
              Sağ eğim c = {eqC}
              <input type="range" min={-4} max={4} step={0.5} value={eqC} onChange={(e) => setEqC(Number(e.target.value))} className="w-full accent-[#0D9488]" />
            </label>
            <label className="block text-xs">
              Sağ sabit d = {eqD}
              <input type="range" min={-5} max={5} value={eqD} onChange={(e) => setEqD(Number(e.target.value))} className="w-full accent-[#0D9488]" />
            </label>
            <div className="p-3 bg-white border border-slate-200 rounded-lg text-xs">
              <div className="font-semibold text-[#0B1F3A]">Çözüm Özeti:</div>
              <div className="font-mono mt-1 text-[#0284C7]">
                {rootX === null
                  ? eqB === eqD
                    ? 'Çakışık doğrular (ℝ)'
                    : 'Paralel doğrular (Çözüm Yok / ∅)'
                  : ineqOp === '='
                    ? `x = ${rootX.toFixed(2)}`
                    : (ineqOp === '>' && diff > 0) || (ineqOp === '<' && diff < 0)
                      ? `x > ${rootX.toFixed(2)}`
                      : `x < ${rootX.toFixed(2)}`}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // MODULE 5: GEOMETRİ (ÜÇGEN EŞİTSİZLİĞİ VE AÇILAR)
  if (moduleId === 'mat-geometri') {
    const valid = sideA + sideB > sideC && sideA + sideC > sideB && sideB + sideC > sideA;
    let bx = 280;
    let by = 210;
    let cx = 180;
    let cy = 80;
    let angles = [60, 60, 60];
    let area = 0;
    if (valid) {
      const scale = 22;
      const ax = 80;
      const ay = 215;
      bx = ax + sideC * scale;
      by = ay;
      const cosA = (sideB * sideB + sideC * sideC - sideA * sideA) / (2 * sideB * sideC);
      const angA = Math.acos(Math.max(-1, Math.min(1, cosA)));
      cx = ax + sideB * scale * Math.cos(angA);
      cy = ay - sideB * scale * Math.sin(angA);
      const angB = Math.acos(
        Math.max(-1, Math.min(1, (sideA * sideA + sideC * sideC - sideB * sideB) / (2 * sideA * sideC))),
      );
      const degA = (angA * 180) / Math.PI;
      const degB = (angB * 180) / Math.PI;
      angles = [degA, degB, 180 - degA - degB];
      const s = (sideA + sideB + sideC) / 2;
      area = Math.sqrt(s * (s - sideA) * (s - sideB) * (s - sideC));
    }

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-center">
          <svg viewBox="0 0 400 250" className="w-full h-auto" aria-label="Dinamik üçgen geometrisi">
            {valid ? (
              <>
                <polygon points={`80,215 ${bx},${by} ${cx},${cy}`} fill="#06B6D4" fillOpacity="0.14" stroke="#0B1F3A" strokeWidth="2.5" />
                <text x="80" y="232" fontSize="11" fill="#0B1F3A" className="font-mono">A ({angles[0].toFixed(1)}°)</text>
                <text x={bx - 30} y="232" fontSize="11" fill="#0B1F3A" className="font-mono">B ({angles[1].toFixed(1)}°)</text>
                <text x={cx} y={cy - 10} textAnchor="middle" fontSize="11" fill="#0284C7" className="font-mono">C ({angles[2].toFixed(1)}°)</text>
                <text x={(80 + bx) / 2} y="232" textAnchor="middle" fontSize="11" fill="#475569">c = {sideC}</text>
                <text x={(80 + cx) / 2 - 14} y={(215 + cy) / 2} fontSize="11" fill="#475569">b = {sideB}</text>
                <text x={(bx + cx) / 2 + 8} y={(by + cy) / 2} fontSize="11" fill="#475569">a = {sideA}</text>
              </>
            ) : (
              <text x="200" y="125" textAnchor="middle" fontSize="14" fill="#DC2626" fontWeight="600">
                Üçgen Oluşmuyor! (|b − c| &lt; a &lt; b + c sağlanmadı)
              </text>
            )}
          </svg>
        </div>
        <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
          <label className="block text-xs font-medium">
            a kenarı (BC): <span className="font-mono font-semibold">{sideA} cm</span>
            <input type="range" min={1} max={12} value={sideA} onChange={(e) => setSideA(Number(e.target.value))} className="w-full accent-[#0284C7]" />
          </label>
          <label className="block text-xs font-medium">
            b kenarı (AC): <span className="font-mono font-semibold">{sideB} cm</span>
            <input type="range" min={1} max={12} value={sideB} onChange={(e) => setSideB(Number(e.target.value))} className="w-full accent-[#0284C7]" />
          </label>
          <label className="block text-xs font-medium">
            c kenarı (AB): <span className="font-mono font-semibold">{sideC} cm</span>
            <input type="range" min={1} max={12} value={sideC} onChange={(e) => setSideC(Number(e.target.value))} className="w-full accent-[#0284C7]" />
          </label>
          <div className="bg-white border border-slate-200 rounded-lg p-3 text-xs space-y-1 font-mono">
            <div>Durum: <span className={valid ? 'text-emerald-700 font-semibold' : 'text-red-600 font-semibold'}>{valid ? 'Geçerli Üçgen' : 'Geçersiz Kenarlar'}</span></div>
            <div>Çevre: {sideA + sideB + sideC} cm</div>
            <div>Alan: {valid ? `${area.toFixed(2)} cm²` : '—'}</div>
          </div>
        </div>
      </div>
    );
  }

  // MODULE 6: EŞLİK VE BENZERLİK
  if (moduleId === 'mat-benzerlik') {
    const base = [
      [1, 1],
      [4, 1],
      [2, 3.5],
    ];
    const trans = base.map(([x, y]) => {
      const sx = (reflectY ? -x : x) * scaleK + shiftX;
      const sy = y * scaleK;
      return [sx, sy];
    });
    const toPts = (pts: number[][]) => pts.map(([x, y]) => `${mapX(x).toFixed(1)},${mapY(y).toFixed(1)}`).join(' ');

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-3">
          <svg viewBox="0 0 360 280" className="w-full h-auto" aria-label="Eşlik ve benzerlik düzlemi">
            {[-6, -4, -2, 0, 2, 4, 6].map((g) => (
              <g key={g}>
                <line x1={mapX(g)} y1="0" x2={mapX(g)} y2="280" stroke="#E2E8F0" />
                <line x1="0" y1={mapY(g)} x2="360" y2={mapY(g)} stroke="#E2E8F0" />
              </g>
            ))}
            <line x1="0" y1={mapY(0)} x2="360" y2={mapY(0)} stroke="#475569" strokeWidth="1.5" />
            <line x1={mapX(0)} y1="0" x2={mapX(0)} y2="280" stroke="#475569" strokeWidth="1.5" />
            <polygon points={toPts(base)} fill="#0284C7" fillOpacity="0.22" stroke="#0284C7" strokeWidth="2" />
            <polygon points={toPts(trans)} fill="#0D9488" fillOpacity="0.25" stroke="#0D9488" strokeWidth="2.5" />
          </svg>
        </div>
        <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
          <label className="block text-xs font-medium">
            Benzerlik Oranı (k = <span className="font-mono font-semibold">{scaleK}</span>)
            <input type="range" min={0.5} max={2.5} step={0.25} value={scaleK} onChange={(e) => setScaleK(Number(e.target.value))} className="w-full accent-[#0D9488]" />
          </label>
          <label className="block text-xs font-medium">
            Yatay Öteleme (Δx = <span className="font-mono font-semibold">{shiftX}</span>)
            <input type="range" min={-5} max={5} step={1} value={shiftX} onChange={(e) => setShiftX(Number(e.target.value))} className="w-full accent-[#0284C7]" />
          </label>
          <button
            type="button"
            onClick={() => setReflectY((v) => !v)}
            className={`w-full py-2 px-3 text-xs font-medium rounded-lg border ${
              reflectY ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]' : 'bg-white text-slate-700 border-slate-300'
            }`}
          >
            y Eksenine Göre Yansıma: {reflectY ? 'Açık' : 'Kapalı'}
          </button>
          <div className="bg-white border border-slate-200 rounded-lg p-3 text-xs font-mono space-y-1">
            <div>İlişki: {scaleK === 1 ? 'Eş Üçgenler (≅)' : 'Benzer Üçgenler (~)'}</div>
            <div>Çevre Oranı: {scaleK.toFixed(2)}</div>
            <div>Alan Oranı (k²): {(scaleK * scaleK).toFixed(2)}</div>
          </div>
        </div>
      </div>
    );
  }

  // MODULE 7: ALGORİTMA VE BİLİŞİM
  if (moduleId === 'mat-algoritma') {
    const res =
      logicOp === '∧' ? propP && propQ : logicOp === '∨' ? propP || propQ : logicOp === '⇒' ? !propP || propQ : propP === propQ;
    const steps = Array.from({ length: algoN }, (_, i) => {
      const k = i + 1;
      return { step: k, add: k, sum: (k * (k + 1)) / 2 };
    });

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="text-sm font-semibold text-[#0B1F3A]">Sembolik Mantık Kapısı Simülatörü</div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPropP((v) => !v)}
              className={`px-3 py-2 text-xs font-mono rounded-lg border ${propP ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-100 text-slate-700 border-slate-300'}`}
            >
              p ≡ {propP ? '1 (Doğru)' : '0 (Yanlış)'}
            </button>
            <select
              value={logicOp}
              onChange={(e) => setLogicOp(e.target.value as typeof logicOp)}
              aria-label="Mantık bağlacı"
              className="px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-300 rounded-lg"
            >
              <option value="∧">∧ (VE)</option>
              <option value="∨">∨ (VEYA)</option>
              <option value="⇒">⇒ (İSE)</option>
              <option value="⇔">⇔ (ANCAK VE ANCAK)</option>
            </select>
            <button
              type="button"
              onClick={() => setPropQ((v) => !v)}
              className={`px-3 py-2 text-xs font-mono rounded-lg border ${propQ ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-100 text-slate-700 border-slate-300'}`}
            >
              q ≡ {propQ ? '1 (Doğru)' : '0 (Yanlış)'}
            </button>
          </div>
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg font-mono text-sm">
            Sonuç: ({propP ? 1 : 0} {logicOp} {propQ ? 1 : 0}) ≡{' '}
            <span className={res ? 'text-emerald-700 font-bold' : 'text-red-600 font-bold'}>
              {res ? '1 (DOĞRU)' : '0 (YANLIŞ)'}
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#0B1F3A]">Döngü Algoritması İzleme (1..N Toplamı)</span>
            <span className="font-mono text-xs text-[#0284C7]">N = {algoN}</span>
          </div>
          <input type="range" min={1} max={10} value={algoN} onChange={(e) => setAlgoN(Number(e.target.value))} className="w-full accent-[#0284C7]" />
          <div className="max-h-40 overflow-y-auto border border-slate-200 rounded-lg">
            <table className="w-full text-xs font-mono text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-3 py-1.5">Adım (i)</th>
                  <th className="px-3 py-1.5">Koşul (i ≤ {algoN})</th>
                  <th className="px-3 py-1.5">Toplam</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {steps.map((s) => (
                  <tr key={s.step}>
                    <td className="px-3 py-1">{s.step}</td>
                    <td className="px-3 py-1 text-emerald-700">Doğru (1)</td>
                    <td className="px-3 py-1 font-semibold">{s.sum}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // MODULE 8: İSTATİSTİK
  if (moduleId === 'mat-istatistik') {
    const maxVal = Math.max(1, ...statsValues);
    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={rawDataText}
            onChange={(e) => setRawDataText(e.target.value)}
            aria-label="İstatistik veri seti"
            className="flex-1 px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
            placeholder="Virgülle ayırarak sayılar girin..."
          />
          <button
            type="button"
            onClick={() => setRawDataText((prev) => `${prev}, 75`)}
            className="px-4 py-2 text-xs font-semibold bg-amber-600 text-white rounded-lg hover:bg-amber-700 whitespace-nowrap"
          >
            + Uç Değer (75) Ekle
          </button>
          <button
            type="button"
            onClick={() => setRawDataText('12, 14, 14, 16, 19, 21')}
            className="px-4 py-2 text-xs font-medium bg-slate-100 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-200 whitespace-nowrap"
          >
            Sıfırla
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono tabular-nums">
          {[
            ['Ortalama', stats.mean],
            ['Ortanca (Medyan)', stats.median],
            ['Tepe Değer (Mod)', stats.modes.length ? stats.modes.join(', ') : 'Yok'],
            ['Açıklık', stats.range],
            ['Std. Sapma', stats.stdDev],
          ].map(([label, val]) => (
            <div key={String(label)} className="bg-white border border-slate-200 rounded-lg p-3">
              <div className="text-[11px] text-slate-500">{label}</div>
              <div className="text-base font-bold text-[#0B1F3A] mt-0.5">{val}</div>
            </div>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-semibold text-slate-600 mb-3">Veri Dağılım Grafiği ve Ortalama Çizgisi</div>
          <div className="flex items-end gap-2 h-36 border-b border-slate-300 pb-1">
            {statsValues.map((v, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center justify-end h-full">
                <span className="text-[10px] font-mono text-slate-600 mb-1">{v}</span>
                <div
                  className="w-full max-w-[38px] bg-[#0284C7] rounded-t"
                  style={{ height: `${Math.max(6, (v / maxVal) * 100)}%` }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // MODULE 9: OLASILIK
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3">
        <div className="flex gap-1 bg-slate-200/70 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setProbMode('dice')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md ${probMode === 'dice' ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600'}`}
          >
            6 Yüzlü Zar
          </button>
          <button
            type="button"
            onClick={() => setProbMode('coin')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md ${probMode === 'coin' ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600'}`}
          >
            Madeni Para
          </button>
        </div>
        <label className="text-xs font-medium text-slate-700 flex items-center gap-2">
          Deneme Sayısı: <span className="font-mono font-semibold">{probTrials}</span>
          <input type="range" min={10} max={2000} step={10} value={probTrials} onChange={(e) => setProbTrials(Number(e.target.value))} className="accent-[#0284C7]" />
        </label>
        <button
          type="button"
          onClick={() => setProbSeed((s) => s + 1)}
          className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#102A4C]"
        >
          Yeni Örneklem Çek
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        {probResults.map((row) => (
          <div key={row.label} className="space-y-1">
            <div className="flex justify-between text-xs font-mono">
              <span className="font-semibold text-[#0B1F3A]">Sonuç: {row.label}</span>
              <span>
                {row.count} kez · Deneysel: {(row.expRatio * 100).toFixed(1)}% · Teorik: {(row.theoRatio * 100).toFixed(1)}%
              </span>
            </div>
            <div className="h-3 bg-slate-100 rounded-full overflow-hidden relative">
              <div className="h-full bg-[#0284C7]" style={{ width: `${Math.min(100, row.expRatio * 100)}%` }} />
              <div className="absolute top-0 bottom-0 w-0.5 bg-red-600" style={{ left: `${row.theoRatio * 100}%` }} title="Teorik Olasılık" />
            </div>
          </div>
        ))}
        <div className="text-xs text-slate-500 pt-1">Kırmızı dikey çizgi teorik olasılık sınırını gösterir.</div>
      </div>
    </div>
  );
}
