import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.get('/api/health', (_req, res) => {
  const ai = getGeminiClient();
  res.json({
    ok: true,
    aiConfigured: Boolean(ai),
  });
});

app.post('/api/ai/assist', async (req, res) => {
  const {
    subject,
    moduleTitle,
    curriculumCode,
    studentQuestion,
    mode,
    currentObservation,
    prediction,
  } = req.body ?? {};

  if (!studentQuestion || typeof studentQuestion !== 'string') {
    res.status(400).json({ error: 'Lütfen bir soru veya yorum metni gönderin.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'API_NOT_CONFIGURED',
      message: 'Yapay zekâ servisi şu an çevrimdışı modda çalışıyor.',
    });
    return;
  }

  const systemInstruction = `Sen Trabzon Girne Fen Lisesi 9. Sınıf Simülasyon Laboratuvarı için görev yapan sabırlı, bilimsel doğruluktan ödün vermeyen bir Fen ve Matematik öğretmenisin.
Öğrencinin seviyesine (MEB Türkiye Yüzyılı Maarif Modeli 9. Sınıf) uygun, anlaşılır, Türkçe ve Sokratik bir dille yanıt ver.
Kurallar:
1. Yanıtı doğrudan cevabı ezbere vermek yerine bilimsel gerekçe, neden-sonuç ilişkisi ve deney değişkenleriyle açıkla.
2. En fazla 3-4 kısa paragraf veya net maddeler kullan; gereksiz süslü ifadelerden kaçın.
3. Öğrencinin deney öncesi tahmini veya gözlemi verilmişse mutlaka karşılaştırarak kavram yanılgısı olup olmadığını nazikçe belirt.
4. "Benzer Soru Üret" modunda MEB yeni nesil beceri temelli 1 özgün soru ve kısa çözüm anahtarı yaz.`;

  const prompt = [
    `Ders: ${subject || 'Genel Fen/Matematik'}`,
    `Modül: ${moduleTitle || 'Genel Laboratuvar'}`,
    curriculumCode ? `MEB Çıktı Kodu: ${curriculumCode}` : '',
    `İstek Türü: ${mode || 'hint'}`,
    prediction ? `Öğrencinin Deney Öncesi Tahmini: ${prediction}` : '',
    currentObservation ? `Mevcut Deney Parametreleri/Gözlem: ${currentObservation}` : '',
    `Öğrencinin Sorusu / İsteği: ${studentQuestion}`,
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    res.json({
      answer: response.text ?? 'Yanıt oluşturulamadı. Lütfen sorunuzu biraz daha açık ifade edin.',
      model: 'gemini-4-hydrogen',
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Bilinmeyen sunucu hatası';
    console.error('Gemini API error:', message);
    res.status(502).json({
      error: 'AI_UPSTREAM_ERROR',
      message: 'Yapay zekâ yanıtı alınırken geçici bir sorun oluştu. Çevrimdışı bilimsel rehber etkinleştirildi.',
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Uygulama derleme çıktısı bulunamadı.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Girne Fen Lisesi Simülasyon Laboratuvarı http://localhost:${PORT} üzerinde çalışıyor.`);
  });
}

startServer();
