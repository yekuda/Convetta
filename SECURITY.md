# Güvenlik Politikası

## Desteklenen sürüm

Yayındaki tek sürüm [www.convetta.com](https://www.convetta.com) üzerinde çalışan
`main` dalıdır. Güvenlik düzeltmeleri yalnızca `main` üzerine yapılır.

## Açık bildirimi

Bir güvenlik açığı bulduğunu düşünüyorsan **lütfen herkese açık bir issue açma.**

İki yol var:

1. **GitHub Security Advisory** (tercih edilen) —
   [Report a vulnerability](https://github.com/YakupEmreYerli/Convetta/security/advisories/new)
2. **E-posta** — destek@convetta.com

Bildirimde şunları paylaşırsan çok yardımcı olur:

- Açığın türü ve etkisi
- Etkilenen adres ya da dosya (`src/lib/convert.ts` gibi)
- Yeniden üretme adımları — mümkünse en küçük hâliyle
- Varsa bir kavram kanıtı

**Yanıt süresi:** Bu tek kişilik bir yan proje; ilk yanıt için 72 saat, doğrulanmış
bir açığın düzeltilmesi için 30 gün hedefliyorum. Bildirimi düzeltme yayına
girene kadar gizli tutmanı rica ederim.

## Kapsam

Aşağıdakiler kapsam **içindedir**:

- Güvenlik başlıkları ve CSP (`static/_headers`)
- Kanonikleştirme ve yönlendirme mantığı (`static/_redirects`)
- İstemci tarafı dönüşüm ve dosya işleme (`src/lib/`)

Kapsam **dışındadır**:

- Kullanıcı etkileşimi gerektirmeyen, etkisi olmayan başlık/yapılandırma önerileri
- Üçüncü taraf altyapıdaki (Cloudflare Pages, alan adı sağlayıcısı) sorunlar
- Otomatik tarayıcı çıktısının doğrulanmamış hâli

## Tasarım gereği alınan önlemler

Bildirim göndermeden önce şunların zaten yerinde olduğunu bilmen zaman kazandırabilir:

- Görseller tarayıcıda işlenir ve dosya başına 20 MB sınırı burada uygulanır.
- Pages güvenlik başlıklarını ve içerik güvenliği politikasını `static/_headers`
  dosyasından uygular.
