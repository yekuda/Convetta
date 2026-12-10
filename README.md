<div align="center">

<img src="static/images/favicon.svg" alt="Convetta" width="88" height="88">

# Convetta

**Ücretsiz online görsel dönüştürücü ve boyutlandırıcı.**
Tüm dönüşümler ve boyutlandırma işlemleri tarayıcıda yapılır.

[![CI](https://github.com/YakupEmreYerli/Convetta/actions/workflows/ci.yml/badge.svg)](https://github.com/YakupEmreYerli/Convetta/actions/workflows/ci.yml)
[![Lisans: AGPL-3.0](https://img.shields.io/badge/lisans-AGPL--3.0-blue.svg)](LICENSE)
[![SvelteKit](https://img.shields.io/badge/SvelteKit-2-FF3E00?logo=svelte&logoColor=white)](https://kit.svelte.dev)
[![Node](https://img.shields.io/badge/Node-%E2%89%A522-5FA04E?logo=node.js&logoColor=white)](package.json)

[**www.convetta.com**](https://www.convetta.com) &nbsp;·&nbsp; [Boyutlandırıcı](https://www.convetta.com/resizer/) &nbsp;·&nbsp; [Gizlilik](https://www.convetta.com/privacy/) &nbsp;·&nbsp; [English](README.en.md)

<img src="docs/banner.tr.png" alt="Convetta: dönüştür, boyutlandır, basit ve güvenli; yanında dönüştürücü arayüzü" width="720">

</div>

---

## İçindekiler

- [Neden Convetta](#neden-convetta)
- [Nasıl çalışır](#nasıl-çalışır)
- [Hızlı başlangıç](#hızlı-başlangıç)
- [Komutlar](#komutlar)
- [Proje yapısı](#proje-yapısı)
- [Dağıtım](#dağıtım)
- [Güvenlik](#güvenlik)
- [Katkı](#katkı)
- [Lisans](#lisans)

## Neden Convetta

| | |
|---|---|
| 🔒 **Gizlilik varsayılan** | Görseller cihazda işlenir. |
| 📦 **Toplu iş** | Birden çok dosyayı aynı anda dönüştür, hepsini tek ZIP olarak indir. |
| 🖼️ **Boyutlandırıcı** | En-boy oranı kilidi, piksel ya da yüzde ile yeniden boyutlandırma. |
| 🌍 **İki dil** | Türkçe varsayılan (`/`), İngilizce `/en` önekiyle; her sayfanın kendi kanonik adresi ve hreflang etiketi var. |
| 🌓 **Koyu tema** | Sistem tercihini izler, seçim `localStorage`'da kalır, FOUC yok. |
| 🧩 **Hesap yok** | Kayıt yok, kota yok, izleme yok, reklam yok. |

Desteklenen hedef formatlar: **JPG · PNG · WEBP · GIF · ICO · PDF**
Kabul edilen girdiler: JPEG, PNG, WEBP, GIF, BMP, AVIF — dosya başına en fazla 20 MB.

## Nasıl çalışır

JPG, PNG ve WEBP çıktısını Canvas üretir. GIF için `gifenc`, PDF için
`jsPDF` kullanılır. ICO dosyası altı PNG boyutu içerir. Hareketli GIF ve WebP
girdileri GIF olarak hareketli kalır. PDF çıktısında her kare ayrı sayfaya gelir.

## Hızlı başlangıç

Gereksinim: **Node ≥ 22.12**.

```bash
git clone https://github.com/YakupEmreYerli/Convetta.git
cd Convetta
npm ci
npm run dev          # http://localhost:4470
```

Üretim çıktısını yerelde çalıştırmak için:

```bash
npm run build
npm run preview      # http://localhost:4470
```

## Komutlar

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Vite geliştirme sunucusu, sıcak yeniden yükleme |
| `npm run build` | `adapter-static` ile önceden üretilmiş sayfaları `build/` dizinine yazar |
| `npm run preview` | SvelteKit'in kendi önizleme sunucusu |
| `npm run check` | `svelte-kit sync` + `svelte-check` (tip kontrolü) |
| `npm test` | Vitest, `src/**/*.test.ts` |

Tek dosya çalıştırma: `npx vitest run src/lib/convert.test.ts` — tek test: `npx vitest run -t "test adı"`.

## Proje yapısı

```
src/
├─ routes/
│  ├─ [[lang=locale]]/          dönüştürücü, /resizer, /privacy — önceden üretilir
│  │  └─ ...                    Türkçe öneksiz (/), İngilizce /en önekiyle
│  └─ +layout.svelte            kabuk, tema, dil
├─ lib/
│  ├─ convert.ts resize.ts      saf dönüşüm mantığı — testlerin çekirdeği
│  ├─ formats.ts                çıktı biçimleri ve dosya sınırı
│  ├─ encodeImage.ts            GIF, ICO ve PDF kodlayıcıları
│  ├─ components/               Svelte 5 bileşenleri
│  ├─ i18n/                     en.ts şemayı tanımlar, tr.ts ondan türetilir
│  └─ state/                    `*.svelte.ts` — rune tabanlı durum
├─ hooks.server.ts              HTML dil etiketi ve geliştirme başlıkları
└─ params/locale.ts             `[[lang=locale]]` eşleştiricisi

static/                         font, ikon, robots.txt, sitemap
```

`src/lib/i18n/en.ts` sözlük şemasını da tanımlar: yeni bir anahtar eklendiğinde `tr.ts` derleme hatası verir, böylece çeviri unutulamaz.

## Dağıtım

`npm ci && npm run build` komutuyla üretilen `build/` dizinini Cloudflare Pages'e yükle.
Türkçe ve İngilizce sayfalar, site haritaları, `robots.txt` ve Pages kuralları bu dizinde bulunur.

## Güvenlik

- Pages, güvenlik başlıklarını ve CSP’yi `static/_headers` dosyasından uygular.
- Dönüşüm ve boyutlandırma tarayıcıda çalışır. Dosya boyutu sınırı 20 MB’dır.

Bir güvenlik açığı bulursan lütfen issue açma — [SECURITY.md](SECURITY.md) dosyasındaki adımları izle.

## Katkı

Katkılar memnuniyetle karşılanır. Başlamadan önce [CONTRIBUTING.md](CONTRIBUTING.md) dosyasına göz at; özet olarak:

```bash
npm run check && npm test
```

ikisi de yeşilse PR açabilirsin. Kod yorumları ve dokümantasyon Türkçe yazılıyor.

## Lisans

[GNU AGPL-3.0](LICENSE) © Yakup Emre Yerli

AGPL, bu kodu alıp kapalı kaynak bir hizmet olarak sunmayı engeller: değiştirilmiş bir sürümü ağ üzerinden yayınlıyorsan kaynağını da yayınlamalısın.
