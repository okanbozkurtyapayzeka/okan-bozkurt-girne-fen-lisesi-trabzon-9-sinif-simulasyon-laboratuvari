# OKAN BOZKURT – GİRNE FEN LİSESİ 9. SINIF SİMÜLASYON LABORATUVARI PROJESİ

**Proje Tasarımcısı ve Fikir Sahibi:** OKAN BOZKURT  
**Kurum:** Trabzon Girne Fen Lisesi  
**Hedef Düzey:** 9. Sınıf (2026–2027 MEB Türkiye Yüzyılı Maarif Modeli)

## Proje Özeti

Bu platform; 9. sınıf öğrencilerinin Matematik (9 modül), Fizik (11 modül), Kimya (13 modül) ve Biyoloji (11 modül) derslerini toplam **44 etkileşimli simülasyon**, 2B dinamik grafikler, **Three.js 3D atom/orbital ve 3D hücre modelleri**, 12 aşamalı bilimsel sorgulama döngüsü, MEB uyumlu soru bankası, yerel deney raporu portfolyosu (`localStorage`), bilimsel sözlük, tam kaynakça ve yapay zekâ bilimsel asistanı ile öğrenmesini sağlayan dijital bir bilim merkezidir.

## Müfredat Uyumu (MEB TYMM)

- **Matematik (`MAT.9.1 – MAT.9.7`):** Sayılar, Nicelikler ve Değişimler (Fonksiyonlar, Grafik Dönüşümleri, Denklem/Eşitsizlik), Algoritma ve Bilişim, Geometrik Şekiller, Eşlik ve Benzerlik, İstatistik, Olasılık.
- **Fizik (`FİZ.9.1 – FİZ.9.4`):** Fizik Bilimi, Ölçüm ve Birimler, Vektörler, Doğrusal Hareket, Kuvvet (`F=m·a`), Katı/Sıvı/Gaz Basıncı, Kaldırma Kuvveti, İş ve Enerji (*İleri Keşif* konuları ayrıca işaretlenmiştir).
- **Kimya (`KİM.9.1 – KİM.9.3`):** Atom Modellerinin Tarihsel Gelişimi, 3D Proton-Nötron-Elektron, İzotop/İyon, Elektron Dizilimi, 3D s/p Orbitalleri, Periyodik Tablo ve Özellikler, Kimyasal Bağlar, Lewis Nokta Yapıları, Sürükle-Bırak Molekül İnşası, Zayıf Etkileşimler, Sıvıların Özellikleri.
- **Biyoloji (`BİY.9.1 – BİY.9.2`):** Bilimsel Araştırma, Canlıların Ortak Özellikleri, Sınıflandırma, Üç Üst Âlem (Bacteria, Archaea, Eukarya), 3D Prokaryot/Bitki/Hayvan Hücreleri, Organeller ve Osmoz, İnorganik/Organik Moleküller, Enzim Aktivitesi, Sanal Besin Ayıraç Testleri.

## Kurulum ve Geliştirme

```bash
npm install
npm run dev        # Express + Vite geliştirme sunucusu (http://localhost:3000)
npx tsx --test src/utils/scienceMath.test.ts  # Birim testleri
npm run build      # Statik üretim çıktısı (dist/)
```

## Ücretsiz ve Reklamsız Herkese Açık Yayınlama (Cloudflare Pages / GitHub Pages)

1. `npm run build` çalıştırıldığında tüm uygulama tarayıcıda çalışan statik HTML/CSS/JS dosyalarına (`dist/index.html` ve `dist/assets/`) dönüşür.
2. Hazırlanan `public/downloads/girne-fen-simlab-static.zip` paketi doğrudan indirilebilir durumdadır.
3. **Cloudflare Pages (Direct Upload):** [Cloudflare Pages](https://developers.cloudflare.com/pages/get-started/direct-upload/) panelinden ücretsiz proje açıp `dist/` klasörünü veya ZIP paketini yükleyin. Reklamsız, rozetsiz, ücretsiz HTTPS alan adı (`*.pages.dev`) otomatik sağlanır.
4. **GitHub Pages:** [GitHub Pages](https://docs.github.com/en/pages) üzerinden statik `dist/` çıktısı yayınlanabilir.
