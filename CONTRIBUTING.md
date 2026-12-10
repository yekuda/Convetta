# Katkı Rehberi

Convetta'ya katkıda bulunmak istediğin için teşekkürler. Bu dosya, bir değişikliğin
kabul edilebilmesi için nelerin gerektiğini kısaca anlatır.

## Ortamı kurmak

Gereksinim: **Node ≥ 22.12**. (Test paketi vitest 5 nedeniyle Node 22.12+ gerektirir.)

```bash
npm ci
npm run dev          # http://localhost:4470
```

## Değişiklik göndermeden önce

```bash
npm run check    # svelte-check — 0 hata olmalı
npm test         # vitest
```

İkisi de yeşil olmalı; CI Node 22 ve 24 üzerinde tip kontrolü, test ve derleme çalıştırır.

## Yazım kuralları

- **Dil:** kod yorumları ve dokümantasyon **Türkçe** yazılır. Yeni yorumlarda düzgün
  Türkçe karakter kullan (`dönüşüm`, `görsel`); eski satırlardaki ASCII karşılıkları
  sırf bunun için düzenleme.
- **Biçim:** sekme ile girinti, tek tırnak — mevcut dosyaların düzenini takip et.
- **Yorumlar** *ne* yaptığını değil *neden* öyle yapıldığını anlatsın. Bu depodaki
  yorumların çoğu bir tuzağı kayda geçiriyor; aynı çizgide kal.
- **Commit mesajları** Türkçe ve emir kipinde: `Tema algılamasını localStorage
  hatasından bağımsızlaştır`.

## Bilmen gereken tuzaklar

**Sessiz PNG.** `canvas.toBlob`, desteklemediği bir MIME için hata vermez —
sessizce PNG döndürür. Bu yüzden `src/lib/convert.ts` çıktının `blob.type`
değerini doğrular. Yeni bir tarayıcı formatı eklerken bu doğrulamayı atlama.

**Çıktı biçimleri.** `src/lib/formats.ts` biçimleri, MIME türlerini ve uzantıları
tanımlar. GIF, ICO ve PDF kodlayıcıları `src/lib/encodeImage.ts` üzerinden çağrılır.

**Çeviriler.** `src/lib/i18n/en.ts` sözlük şemasını tanımlar; `tr.ts` ondan
türetildiği için yeni bir anahtar eklediğinde Türkçesi yazılmadan derleme geçmez.
Çeviri metinleri HTML olarak değil metin olarak basılır — `fill()` kaçışlama
yapmaz, bu varsayımı bozma.

**Güvenlik başlıkları.** Cloudflare Pages için `static/_headers`, geliştirme
sunucusunda `src/hooks.server.ts` kullanılır.

**Adresler ve SEO.** Yönlendirme, kanonik adres ya da yol yapısını değiştirirken
`src/lib/i18n/paths.ts`, `static/_redirects` ve `static/sitemap*.xml` arasındaki
tutarlılığı koru.

## Pull request

- Tek bir konuya odaklan; ilgisiz düzeltmeleri ayrı PR'a al.
- Arayüzü etkileyen değişikliklerde ekran görüntüsü ekle (açık ve koyu tema).
- Davranış değiştiren mantık için test yaz — saf mantık `src/lib/` altında
  ve testleri yanına konuluyor (`convert.test.ts` gibi).
- Büyük bir değişiklik düşünüyorsan önce issue aç; boşa emek harcamayalım.

## Güvenlik açıkları

Güvenlik açıklarını **issue olarak açma**. [SECURITY.md](SECURITY.md) dosyasındaki
adımları izle.
