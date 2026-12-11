import { useState } from 'react';
import { Bot, Send, X } from 'lucide-react';
import type { LabModuleMeta } from '../types/lab';

interface AiAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeModule?: LabModuleMeta;
  currentObservation: string;
  prediction: string;
}

function buildOfflinePedagogicalReply(
  mode: 'hint' | 'misconception' | 'interpret' | 'question',
  question: string,
  mod?: LabModuleMeta,
  observation?: string,
  prediction?: string,
): string {
  const title = mod ? mod.title : '9. Sınıf Fen ve Matematik Laboratuvarı';
  const code = mod ? mod.curriculumCode : 'MEB TYMM 9. Sınıf';

  if (mode === 'question') {
    return `${title} (${code}) için Örnek Beceri Temelli Soru:\n\nSoru: Deneyde bağımsız değişken (${
      mod?.variables.independent ?? 'parametre'
    }) iki katına çıkarılırken kontrol değişkenleri sabit tutuluyor. Buna göre bağımlı değişkende (${
      mod?.variables.dependent ?? 'sonuç'
    }) nasıl bir değişim beklenir? Gerekçesiyle açıklayınız.\n\nÇözüm İpucu: ${
      mod?.expectedInsight ?? 'Değişkenler arasındaki doğrusal veya ters orantı bağıntısını gözlem tablosu üzerinden kontrol ediniz.'
    }`;
  }

  if (mode === 'misconception') {
    return `${title} konusunda sık karşılaşılan kavram yanılgısı:\n\nÖğrenciler genellikle tek bir ölçüm değerine bakarak genelleme yapar veya aynı anda birden fazla değişkeni değiştirir. ${
      mod?.scientificExplanation ?? ''
    }\n\n${
      prediction
        ? `Senin tahminin ("${prediction}") ile mevcut gözlemini ("${observation || 'henüz kaydedilmedi'}") karşılaştırırken kontrol değişkenlerinin sabit kaldığından emin ol.`
        : 'Tahmin adımında hipotezini net bir neden-sonuç cümlesiyle yazıp deney sonrası ölçümle karşılaştır.'
    }`;
  }

  if (mode === 'interpret') {
    return `Bilimsel Yorum Rehberi (${code}):\n\nMevcut Gözlem: ${observation || 'Simülasyonda değişkenleri değiştirerek yeni bir ölçüm al.'}\nBeklenen Bilimsel İlke: ${
      mod?.expectedInsight ?? 'Değişkenler arasındaki örüntüyü grafik eğimi veya tablo değişim oranından çıkarabilirsiniz.'
    }`;
  }

  return `9. Sınıf Öğrenme İpucu (${title}):\n\nSorun: "${question}"\n\nÖnce deneydeki bağımsız değişkeni (${
    mod?.variables.independent ?? 'kontrol sürgüsü'
  }) tek başına değiştir ve sonucun (${
    mod?.variables.dependent ?? 'grafik/ölçüm'
  }) nasıl tepki verdiğini gözlemle. Bilimsel dayanak: ${mod?.scientificExplanation ?? ''}`;
}

export function AiAssistantDrawer({
  isOpen,
  onClose,
  activeModule,
  currentObservation,
  prediction,
}: AiAssistantDrawerProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string; source?: string }>>([
    {
      role: 'assistant',
      text: 'Merhaba! Ben Girne Fen Lisesi 9. Sınıf Bilimsel Asistanı. Deney sırasında ipucu isteyebilir, kavram yanılgılarını sorgulayabilir, gözlemini yorumlatabilir veya benzer soru ürettirebilirsin.',
    },
  ]);

  if (!isOpen) return null;

  const askAssistant = async (
    promptText: string,
    mode: 'hint' | 'misconception' | 'interpret' | 'question' = 'hint',
  ) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);

    try {
      const resp = await fetch('/api/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: activeModule?.subject ?? 'genel',
          moduleTitle: activeModule?.title ?? 'Genel Laboratuvar',
          curriculumCode: activeModule?.curriculumCode ?? '',
          studentQuestion: trimmed,
          mode,
          currentObservation,
          prediction,
        }),
      });

      if (!resp.ok) {
        throw new Error('offline-fallback');
      }
      const data = await resp.json();
      if (!data?.answer) {
        throw new Error('empty-answer');
      }
      setMessages((prev) => [...prev, { role: 'assistant', text: data.answer, source: 'Canlı Yapay Zekâ' }]);
    } catch {
      const offlineText = buildOfflinePedagogicalReply(
        mode,
        trimmed,
        activeModule,
        currentObservation,
        prediction,
      );
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: offlineText, source: 'Yerel Pedagojik Rehber (Çevrimdışı Mod)' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside
      aria-label="Yapay Zekâ Bilimsel Asistanı"
      className="fixed right-4 bottom-4 top-20 z-40 w-[calc(100vw-2rem)] max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl flex flex-col overflow-hidden"
    >
      <div className="bg-[#0B1F3A] text-white px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Bot className="w-5 h-5 text-[#06B6D4] shrink-0" />
          <div className="min-w-0">
            <div className="text-sm font-bold truncate">Yapay Zekâ Bilimsel Asistanı</div>
            <div className="text-[11px] text-cyan-200 truncate">
              {activeModule ? activeModule.title : '9. Sınıf Rehberlik Modu'}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Asistanı kapat"
          className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => askAssistant('Bu deneyde doğru sonuca ulaşmak için bana bir ipucu ver.', 'hint')}
          className="px-2.5 py-1 text-[11px] font-medium bg-white border border-slate-200 rounded-md hover:border-[#0284C7]"
        >
          İpucu Al
        </button>
        <button
          type="button"
          onClick={() => askAssistant('Bu konuda öğrencilerin düştüğü yaygın kavram yanılgıları nelerdir?', 'misconception')}
          className="px-2.5 py-1 text-[11px] font-medium bg-white border border-slate-200 rounded-md hover:border-[#0284C7]"
        >
          Yanılgıları Açıkla
        </button>
        <button
          type="button"
          onClick={() => askAssistant('Mevcut gözlemimi ve tahminimi bilimsel olarak yorumlar mısın?', 'interpret')}
          className="px-2.5 py-1 text-[11px] font-medium bg-white border border-slate-200 rounded-md hover:border-[#0284C7]"
        >
          Yorumu Değerlendir
        </button>
        <button
          type="button"
          onClick={() => askAssistant('Bu modülle ilgili 9. sınıf seviyesinde benzer bir yeni nesil soru üret.', 'question')}
          className="px-2.5 py-1 text-[11px] font-medium bg-white border border-slate-200 rounded-md hover:border-[#0284C7]"
        >
          Benzer Soru Üret
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`rounded-xl p-3 text-xs leading-relaxed whitespace-pre-wrap ${
              m.role === 'user'
                ? 'bg-[#0B1F3A] text-white ml-8'
                : 'bg-slate-50 border border-slate-200 text-slate-800 mr-4'
            }`}
          >
            {m.source && (
              <div className="text-[10px] font-mono text-[#0284C7] mb-1">{m.source}</div>
            )}
            {m.text}
          </div>
        ))}
        {loading && (
          <div className="text-xs text-slate-500 px-2">Bilimsel açıklama hazırlanıyor...</div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          askAssistant(input, 'hint');
        }}
        className="p-3 border-t border-slate-200 bg-slate-50 flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Deneyle ilgili sorunuzu yazın..."
          aria-label="Asistana soru sor"
          className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
        />
        <button
          type="submit"
          disabled={loading}
          aria-label="Soruyu gönder"
          className="px-3 py-2 bg-[#0284C7] text-white rounded-lg hover:bg-[#0369A1] disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </aside>
  );
}
