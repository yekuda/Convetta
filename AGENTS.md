# CLAUDE.md

> **İkiz dosya:** bu dosyanın eşi `CLAUDE.md`. Birini değiştirirsen diğerini de değiştir —
> yoksa Claude ve Codex farklı kurallarla çalışır.


Bu dosya, bu depoda çalışan ajanlara yön verir.

## Proje

Convetta — ücretsiz online görsel dönüştürücü ve boyutlandırıcı
([www.convetta.com](https://www.convetta.com)). SvelteKit 2 + Svelte 5 (rune'lar),
`adapter-static`, TypeScript, Tailwind. Statik çıktı Cloudflare Pages’e yüklenir.

Depo bir zamanlar hem statik HTML siteyi hem de SvelteKit yeniden yazımını
barındırıyordu; **taşıma tamamlandı**. Kökteki `*.html`, `tr/`, `assets/`,
`server.cjs`, `layout/` artık yok. Eski dosyalara atıfta bulunan bir yönerge ya da
yorumla karşılaşırsan güncel karşılığını `src/` altında ara.

## Komutlar

```bash
npm run dev          # Vite gelistirme sunucusu -> http://localhost:4470
npm run build        # adapter-static -> build/
npm run preview      # SvelteKit'in kendi onizleme sunucusu
npm run check        # svelte-kit sync + svelte-check
npm test             # vitest run - Node >= 22.12 gerekir

npx vitest run src/lib/convert.test.ts     # tek dosya
npx vitest run -t "test adi"               # tek test
```

`package-lock.json` **depoda** ve hem Dockerfile hem CI `npm ci` kullanıyor. Kilidi
`.gitignore`'a geri alma, `npm install`'a geri dönme: kilitsiz build her çalışmada
registry'den sıfırdan çözer ve aynı commit bir gün yeşil ertesi gün kırmızı olur.
2026-09-12'de tam olarak bu oldu — 28 Ağustos'tan beri kayan 75 paketten biri npm 10'u
çökertti (`edgesOut` hatası), Node 22 CI'ı, Docker işi ve Dokploy build'i birlikte düştü.
Bağımlılık güncellemek istiyorsan `npm install <paket>` ile lock'u güncelleyip commit'le.

## Dönüştürme mimarisi

Tüm dönüşümler tarayıcıda çalışır. `src/lib/convert.ts` görseli çözer, JPG, PNG
ve WEBP çıktısını Canvas ile üretir ve tarayıcının döndürdüğü MIME türünü doğrular.
`canvas.toBlob` desteklenmeyen bir MIME istendiğinde sessizce PNG döndürebilir.

`src/lib/encodeImage.ts` GIF, çok boyutlu ICO ve PDF çıktılarını üretir. GIF
ve hareketli WebP karelerini `image-in-browser` çözer. GIF çıktısı için
`gifenc`, PDF için `jsPDF` kullanılır. Dosya başına 20 MB sınırı
`src/lib/formats.ts` içinde tanımlıdır.

## Yönlendirme ve i18n

- Rotalar `src/routes/[[lang=locale]]/` altında; eşleştirici `src/params/locale.ts`.
- Varsayılan dil **Türkçe** ve önek almaz: `/`, `/resizer/`. İngilizce `/en/` önekli.
- **Adres ile dil arasındaki tek dönüşüm noktası `src/lib/i18n/paths.ts`.** Kanonik
  adres, hreflang etiketleri ve dil seçici hep oradaki fonksiyonları kullanır.
- `src/lib/i18n/en.ts` sözlük **şemasını** tanımlar; `Dictionary` tipi ondan
  türetildiği için yeni bir anahtar `tr.ts` güncellenmeden derlenmez.
- Çeviri metinleri HTML olarak değil metin olarak basılıyor — `fill()` kaçışlama
  yapmaz, bu varsayımı bozma.
- Sayfalar önceden üretiliyor (`+layout.ts` içinde `prerender`). Dil sürümleri
  her rotanın `entries` fonksiyonunda listelenir.

Yönlendirme, kanonik adres ya da yol yapısını değiştirirken `paths.ts`,
`static/_redirects` ve `static/sitemap*.xml` arasındaki tutarlılığı koru.

## Dikkat edilecekler

**Pages yapılandırması.** Güvenlik başlıkları `static/_headers`, Türkçe dil
öneki yönlendirmeleri `static/_redirects` içindedir. Yerel önizleme için
`npm run preview` kullan. Pages kurallarını yayımlanan adreste doğrula.

**Tailwind yapılandırması `tailwind.app.config.js`, PostCSS zinciri
`vite.config.ts` içinden veriliyor.** Kökte bilerek `postcss.config.js` yok. JS
içinde dinamik atanan sınıflar `safelist`'e eklenmeli.

**Durum `*.svelte.ts` dosyalarında, rune'larla tutuluyor** (`src/lib/state/`). Dil
tercihi `localStorage`'da `convetta:lang`, tema `convetta:theme` anahtarıyla; ikisi
de `localStorage` erişimi hata verdiğinde (gizli sekme, kapalı site verisi) sessizce
varsayılana düşmeli.

**Saf mantık `src/lib/` altında ve testleri yanında** (`convert.test.ts`,
`resize.test.ts`, `filename.test.ts`, ...). Davranış değiştiren bir mantık
eklediğinde testini de aynı düzende yaz.

## Dil

Kod yorumları ve dokümantasyon Türkçe yazılıyor. Bazı eski yorumlarda ASCII
karşılıklar var (`donusum`, `gorsel`); yeni yazdığın yorumlarda düzgün Türkçe
karakter kullan, eski satırları sırf bunun için düzenleme. Commit mesajları da
Türkçe ve emir kipinde.
