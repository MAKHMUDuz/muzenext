# Gazi Üniversitesi — Taşların Hafızası

**1926'dan 2026'ya uzanan bir Cumhuriyet mirası.**

Gazi Üniversitesi'nin tarihî Rektörlük binasını ve Resim ve Heykel Müzesi'nin
gerçek koleksiyonunu keşfettiren, görev tabanlı, tarayıcıda oynanabilir eğitsel
3B dijital müze deneyimi. Ankara'daki tarihî binanın Birinci Ulusal Mimarlık
Dönemi'ne ait cephesini, avlusunu ve temsilî sergi salonunu birinci şahıs
olarak gez; belgeleri topla, eserleri incele ve yüz yıllık mirası dijital arşiv
defterinde birleştir.

## Rotalar

| Rota | İçerik |
| --- | --- |
| `/` | **Taşların Hafızası** (bu proje, 3B Gazi deneyimi) |
| `/dedektif` | Eski “Sanat Tarihi Dedektifleri” 3B oyunu (korunur) |
| `/klasik` | Klasik 2B sanal müze (korunur) |

## Özellikler

- **Birinci şahıs keşif**: WASD/ok tuşları, Shift, E, fare ile bakış (tıkla-sürükle
  veya işaretçi kilidi), zemine tıklayarak yürüme; mobilde sanal joystick, dokunmatik
  kamera ve etkileşim düğmesi.
- **Çarpışma sistemi**: duvar, sütun, ağaç ve mobilya için AABB + daire çözücü.
- **Prosedürel 3B rekonstrüksiyon**: simetrik taş cephe, beş sivri kemerli mermer
  revak, kapalı balkon, kubbeli gözlemevi, kiremit çatı, avlu; gerçek koleksiyon
  eserleriyle dolu temsilî sergi salonu.
- **7 bölüm + final**: Taşların Hafızası, Cumhuriyet'in Öğretmenleri (tarih
  sıralama), Gözlemevinin Sırrı (kamera yukarı bakış + soru), Sanatın Doğuşu,
  1937 Koleksiyonunun Yolculuğu (harita izleme + belge), Gazi'nin Sanatçıları ve
  Yüz Yıllık Miras (dijital arşiv defteri).
- **Kanıt / rozet / ilerleme**: `localStorage` (`gazi-taslarin-hafizasi:v1`),
  eski kayıtları kaybetmeden temizleyen bir şema doğrulayıcı.
- **Tarihî doğruluk**: her bilgi kaynak URL'siyle kayıtlıdır; kurgusal diyalog,
  uydurulmuş Atatürk sözü veya doğrulanmamış iç mekân iddiası yoktur.
- **Grafik**: WebGL2, ACES tone mapping, gölgeler, PMREM ortam ışığı, seçmeli
  bloom, 5 kalite profili, adaptif çözünürlük ve gerçek FPS ölçümü.
- **Opsiyonel sinematik ışın izleme**: `three-gpu-pathtracer` ile deneysel
  dur-fotoğraf modu; cihaz desteklemezse dürüst bir mesajla gerçek zamanlı
  profilde kalır.
- **Ses**: tamamen prosedürel WebAudio (ortam, adım, belge, görev, menü); ilk
  kullanıcı tıklamasından önce çalmaz; kapatılabilir ve seviyesi ayarlanabilir.
- **Erişilebilirlik**: görünür odak, odak tuzağı olan modaller, `Esc`,
  reduced-motion, ses kapatma, kontrast, yükleme ekranı ve WebGL yoksa hata
  ekranı + 2B müzeye bağlantı.

## Çalıştırma

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # üretim derlemesi
npm start          # üretim sunucusu
npm run lint
npm run typecheck
npm test           # Vitest (veri doğrulama + ilerleme mantığı + eski testler)
```

## Proje Yapısı

```
src/features/gazi-museum/
├── data/        # kaynaklar, olgular, zaman çizelgesi, koleksiyon, görevler, dünya
├── engine/      # Three.js motoru: bina, iç mekân, ışık, oyuncu, etkileşim, ses, post
├── missions/    # saf ilerleme mantığı + testler
├── components/  # React arayüzü (HUD, paneller, mini oyunlar, dokunmatik)
├── hooks/       # localStorage ilerlemesi, reduced-motion
└── gazi-museum.css
docs/HISTORICAL_RESEARCH.md   # kaynaklar, doğrulama, rekonstrüksiyon varsayımları
public/collection/           # resmî müze sayfalarından alınan eser görselleri
```

## Tarihî Kaynaklar ve Telif

Tarihî bilgiler Gazi Üniversitesi'nin resmî Tarihçe, Binamızın Tarihi, Müze
Hakkında ve Müze Koleksiyonu sayfaları ile 2023 koleksiyon kataloğuna dayanır.
Ayrıntılı kaynak listesi ve çelişki notları için
[`docs/HISTORICAL_RESEARCH.md`](docs/HISTORICAL_RESEARCH.md) dosyasına bakın.

Eser görselleri Gazi Üniversitesi Resim ve Heykel Müzesi'nin resmî sanatçı
sayfalarından alınmıştır ve eserler Gazi Üniversitesi'ne aittir; **yayın öncesi
kullanım izni alınmalıdır**. 3B bina prosedürel bir dijital rekonstrüksiyondur,
ölçülü rölöve değildir.
