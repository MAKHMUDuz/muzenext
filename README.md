<div align="center">

# Gazi Üniversitesi · Taşların Hafızası

### Bir okulun hikâyesi. Bir üniversitenin mirası.

**1926'dan 2026'ya uzanan Cumhuriyet mirasını, tarayıcıda oynanabilen 3B bir dijital müzede keşfet.**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149eca?logo=react)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?logo=threedotjs)](https://threejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)](https://www.typescriptlang.org/)

[Özellikler](#deneyim) · [Kurulum](#kurulum) · [Kontroller](#kontroller) · [Proje yapısı](#proje-yapısı) · [Kaynaklar ve telif](#kaynaklar-ve-telif)

</div>

---

## Proje hakkında

**Taşların Hafızası**, Gazi Üniversitesi'nin tarihî Rektörlük binasını ve Resim ve Heykel Müzesi koleksiyonunu anlatan, görev tabanlı bir dijital müze deneyimidir. Ziyaretçiler tarihî avluyu ve temsilî sergi alanını birinci şahıs bakış açısıyla gezer; eserleri inceler, belgeleri toplar ve üniversitenin yüz yıllık hikâyesini arşiv defterinde bir araya getirir.

Oyundaki tarihî bilgiler kaynaklarıyla birlikte sunulur. Bina, Three.js ile hazırlanmış **prosedürel bir dijital rekonstrüksiyondur**; ölçülü mimari rölöve değildir. İç mekân ise temsili sergi alanı olarak tasarlanmıştır.

<div align="center">

| Açılış ekranı | Keşiften bir an |
|:---:|:---:|
| [![Taşların Hafızası açılış ekranı](docs/screenshots/title-desktop.png)](docs/screenshots/title-desktop.png) | [![Müzeye giriş ekranı](docs/screenshots/prologue-mobile.png)](docs/screenshots/prologue-mobile.png) |

</div>

## Deneyim

- **3B keşif:** Klavye, fare ve dokunmatik kontrollerle avluda ve sergi alanında dolaş.
- **Yedi bölüm ve final:** Tarihî durakları tamamla; zaman çizelgesi, gözlemevi ve koleksiyon görevlerinde ilerle.
- **Gerçek koleksiyon:** Gazi Üniversitesi Resim ve Heykel Müzesi koleksiyonundan eserleri sanatçı ve eser bilgileriyle incele.
- **Kanıtlar ve arşiv:** Belgeleri topla, rozetleri aç ve ilerlemeni tarayıcıda sakla.
- **Uyarlanabilir grafik:** Beş kalite profili, adaptif çözünürlük, gölgeler ve isteğe bağlı deneysel ışın izleme.
- **Erişilebilirlik ve mobil destek:** Dokunmatik kontroller, görünür odak, azaltılmış hareket tercihi, ses ayarı ve WebGL desteklenmediğinde alternatif müzeye yönlendirme.
- **Prosedürel ses:** Ortam, adım ve etkileşim sesleri Web Audio ile oluşturulur; ses ayarlanabilir veya kapatılabilir.

## Proje içindeki diğer rotalar

| Rota | Deneyim |
|---|---|
| `/` | **Taşların Hafızası** — yeni 3B Gazi deneyimi |
| `/dedektif` | Sanat Tarihi Dedektifleri — eski 3B oyun |
| `/klasik` | Klasik 2B sanal müze |

## Kurulum

Gereksinimler: Node.js ve npm.

```bash
git clone https://github.com/MAKHMUDuz/muzenext.git
cd muzenext
npm install
npm run dev
```

Geliştirme sunucusu [`http://localhost:3000`](http://localhost:3000) adresinde açılır.

### Kullanılabilir komutlar

```bash
npm run dev            # Geliştirme sunucusu
npm run build          # Üretim derlemesi
npm start              # Üretim sunucusu
npm run lint           # ESLint
npm test               # Vitest testleri
npm run verify-assets  # Koleksiyon görsellerini doğrula
```

## Kontroller

| Eylem | Bilgisayar | Dokunmatik |
|---|---|---|
| Yürü | `W A S D` veya ok tuşları | Sol alttaki sanal çubuk |
| Koş | `Shift` | — |
| Etrafına bak | Sahneye tıkla ve fareyi hareket ettir; gerekirse sürükle | Ekranda sürükle |
| Nesneyle etkileş | `E` veya nesneye tıkla | İncele düğmesi |
| Zemine tıklayarak yürü | Zemine sol tıkla | — |
| Menü / paneli kapat | `Esc` | Menü düğmesi |

## Proje yapısı

```text
src/
├── app/                         # Next.js sayfaları ve rotalar
└── features/
    ├── gazi-museum/             # Taşların Hafızası: 3B motor, görevler ve arayüz
    │   ├── data/                # Tarih, koleksiyon, görev ve dünya verileri
    │   ├── engine/              # Three.js sahnesi, oyuncu, ışık ve ses
    │   ├── missions/            # İlerleme mantığı ve testler
    │   └── components/          # HUD, paneller ve mini oyunlar
    ├── detective/               # Sanat Tarihi Dedektifleri
    └── museum/                  # Klasik 2B müze
docs/
├── HISTORICAL_RESEARCH.md       # Tarihî kaynaklar ve doğrulama notları
└── screenshots/                # README ekran görüntüleri
```

## Kaynaklar ve telif

Tarihî bilgiler Gazi Üniversitesi'nin resmî tarihçe ve bina sayfalarına, Resim ve Heykel Müzesi'nin koleksiyon bilgilerine ve 2023 koleksiyon kataloğuna dayanır. Kaynak listesi, doğrulama durumu ve rekonstrüksiyon varsayımları için [`docs/HISTORICAL_RESEARCH.md`](docs/HISTORICAL_RESEARCH.md) dosyasına bakın.

> Koleksiyondaki eser görselleri Gazi Üniversitesi Resim ve Heykel Müzesi'nin resmî sanatçı sayfalarından alınmıştır. Eserler ve görseller Gazi Üniversitesi'ne aittir; projeyi yayımlamadan önce kullanım izni alınmalıdır.

---

<div align="center">

**Gazi Üniversitesi'nin yüz yıllık mirasını keşfet.**

</div>
