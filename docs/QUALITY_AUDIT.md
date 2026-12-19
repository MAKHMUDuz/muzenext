# QUALITY AUDIT — Gazi Üniversitesi: Taşların Hafızası (`/`)

**Tarih:** 19 Aralık 2026  
**Kapsam:** Yalnızca `/` rotasındaki Gazi müzesi deneyimi (`src/features/gazi-museum/`). `/dedektif` ve `/klasik` rotaları ile `src/features/museum/` bu denetimin dışındadır.  
**Yöntem:** Kaynak kodu okuma, `git status`, `npm run verify-assets`, dosya sistemi ve JPEG başlık doğrulaması. Bu belge denetim (Faz 0) bulgularını ve uygulanacak düzeltme planını kaydeder; uygulama sonuçları son bölümde güncellenir.

---

## 1. Özet

Önceki 7 bölümlik yapı ve 30 kanıt hedefi, yeni teslim hedefiyle (tek Bölüm I: **Bir Kurumun Doğuşu: 1926–1932**, 4 kanıt durağı) uyuşmuyordu. Ayrıca ışıklandırma sahneyi yıkanmış beyaza yaklaştırıyor, sanat eseri yükleme katmanı hataları sessizce yutuyor, bakış kontrolü `PointerLockControls` yerine özel sürükleme mantığı kullanıyor, panel kapanışı tek merkezden yönetilmiyor ve `?debugAssets=1` paneli motora bağlı olmayan sahte değerler üretiyordu.

Asset durumu: `public/collection/` içinde **21 JPEG** vardır — manifestteki **20 eser görselinin tamamı** ve `tarihi-bina-fotografi.jpg`. Her 20 görselin gerçek çözünürlük oranı manifestteki `aspect` değeriyle ±0,001 içinde uyuşur (JPEG SOF başlıkları okunarak doğrulandı). Buna karşın `npm run verify-assets` yanlışlıkla 20 görselin tamamını "MISSING" bildiriyordu; hata veri dosyalarında değil doğrulama betiğindeydi.

---

## 2. Tespit Edilen Hatalar ve Kök Nedenleri

| # | Alan | Dosya / Konum | Kök neden | Etki |
|---|---|---|---|---|
| 1 | Doğrulama betiği | `scripts/verify-collection-assets.mjs` | `public/collection/` yerine `public/` kökü listeleniyor; manifest satırlarındaki `image:` alanı `collection.ts` içindeki gerçek biçimle eşleşmeyen regex ile aranıyor; `aspect` regex'i tırnaklı anahtar beklediği için dağılım boş dönüyor | `npm run verify-assets` hatalı olarak `Public collection files: 1` ve 20 sahte `MISSING` üretip çıkış kodu 1 veriyor |
| 2 | Işık / görünüm | `GaziMuseumEngine.ts:132-155`, `LightingRig.ts:23-69`, `QualityProfiles.ts` | `toneMappingExposure = 1.05`; gündüz `hemi 1.15 + ambient 0.35 + sun 2.8`; `environmentIntensity = 0.45`; 14 iç mekân point light'ı `5.5–9` yoğunlukla; bloom tüm profillerde `strength 0.18–0.32` | Açık renkli sıvalı duvarlar ve mermer patlıyor, doku detayı kayboluyor, bloom parlak yüzeylerde ışıma yapıyor |
| 3 | Işık / performans | `LightingRig.ts:208-216` | `extraLights` profili ışıkları dizin sırasına göre kesiyor; hangi mekânın karanlık kalacağı garanti değil | Dengeli profilde galeri sonu / lobi ışıkları keyfî biçimde kapanabiliyor |
| 4 | Eser dokusu | `MaterialsLibrary.ts:638-709`, `InteriorBuilder.ts:194-294` | `artworkTexture` çıplak `new THREE.Texture()` + `Image`; hata durumunda kullanıcıya görünen placeholder kart yok, retry yok, panel esere özel yükleme/hata durumu bildirmiyor; `InteriorBuilder` içindeki yerel `textTexture` tüm plakları `plaque-${width}-${height}` anahtarına yazıyor | Görsel yüklenemezse eser çerçevesi boş/koyu kalıyor; plak dokuları önbellekte çakışıyor; hata izlenemiyor |
| 5 | Kontroller | `PlayerController.ts:92-115`, `GaziMuseumEngine.ts:340-408` | Özel yaw/pitch + sürükleme; `PointerLockControls` kullanılmıyor; hassasiyet ayarı yok; kilit durumu `setPaused` dışında yönetilmiyor | Brief'te istenen "tıkla → kilitlen → fareyle bak" standardı yok; panel açılınca kilit açık kalma riski var |
| 6 | Panel / Esc yönetimi | `GaziGame.tsx:272-281`, `Modal.tsx:56-62` | Esc hem `Modal` içinde (capture) hem `GaziGame` içinde dinleniyor; panel açıkken Esc hiçbir şey yapmıyor (koşul `panelStack.length === 0`); panel durumu dağınık `panelStack` + `activeHotspotId` + `activeArtworkId` üçlüsüne bölünmüş | Esc ile kapatma güvenilmez; birden fazla modal olduğunda çift kapanma veya hiç kapanmama |
| 7 | Hikâye / veri | `data/missions.ts`, `data/evidence.ts`, `data/hotspots.ts`, `types.ts` | 7 bölüm + final + 10 sabit hotspot + 30 kanıt; `HistoricalFact` brief'teki `year / shortDescription / fullDescription / confidence` alanlarını içermiyor; Episode 1 için tek bölüm ve 4 duraklık rota yok | Oyun yeni brief'in anlatısını sunmuyor |
| 8 | Giriş ekranı | `TitleScreen.tsx` | Animasyonsuz başlık menüsü; `[ KEŞFE BAŞLA ]` butonu ve 1926 kuruluş metni yok; GSAP kullanılmıyor | Brief'teki sinematik giriş yok |
| 9 | HUD / yönlendirme | `Hud.tsx`, `MiniMap.tsx`, `GaziMuseumEngine.ts` | Aktif hedef yok; sahne içi yön oku / zemin izi yok; mini harita yalnızca noktaları gösteriyor, sıradaki hedefi vurgulamıyor; `aria-hidden` ipuçları ve `aria-pressed` + değişken etiket çelişkisi | Oyuncu nereye gideceğini bilmiyor |
| 10 | Debug paneli | `DebugAssetsPanel.tsx` | Motordan bağımsız yeni bir `MaterialsLibrary` örneği yaratıyor; FPS `setInterval` ile uyduruluyor; `window.THREE` hiç yok; `GaziGame` içinde hiç mount edilmiyor | `?debugAssets=1` gerçek veri göstermiyor |
| 11 | Mimari / yaşam döngüsü | `GaziGame.tsx`, `InteriorBuilder.ts`, `InteractionSystem.ts` | Sahne motoru ile UI arasında tek yönlü `engineRef` var ama debug/pointer-lock durumu paylaşılmıyor; `InteractionSystem.dispose` marker materyallerini özel koşulla atlıyor; plaka materyalleri ortak havuzda değil | Kalite ayarı, hata ayıklama ve bellek temizliği kırılgan |
| 12 | Görsel gerçeklik | `BuildingBuilder.ts`, `InteriorBuilder.ts` | İç mekân `plaster` dokusu neredeyse beyaz (`#efead6`), eser çerçeveleri tek düze; dış cephede derz/gölge kontrastı düşük | Düz, oyuncak benzeri görünüm; taş dokusu okunmuyor |

---

## 3. Korunacak ve Yeniden Kullanılacak Sağlam Parçalar

- `data/collection.ts`: 20 eserin resmî künyesi, `image`, `aspect`, `slot`, `artistPageUrl` alanları doğrulandı; görsellerin tamamı mevcut.
- `data/sources.ts`: 5 resmî kaynak URL'si (Tarihçe, Binamızın Tarihi, Müze Hakkında, Müze Koleksiyonu, 2023 Katalog) brief ile birebir aynı.
- `data/world.ts`: kordinator/çarpışma sınırları, kapı ve galeri yerleşimi tutarlı; hotspot koordinatları korunacak.
- `engine/GeometryHelpers.ts`, `CollisionSolver.ts`, `AudioSystem.ts`, `PathTracingStage.ts`: çalışır durumda, sözleşmeleri korunarak kullanılacak.
- `public/collection/` görselleri ve `gazilogo.png`: değiştirilmeyecek.

---

## 4. Uygulama Planı

### 4.1 Veri ve tarihî doğruluk
- `HistoricalFact` arayüzü brief'e göre yeniden tanımlanacak: `id, year, title, shortDescription, fullDescription, sourceTitle, sourceUrl, confidence`.
- Kaynaklar yalnızca 5 resmî `gazi.edu.tr` URL'sinden seçilecek; her olgu kaynağına bağlanacak.
- 1926 Konya'da açılış, 1927–1928 Ankara'ya geçiş hazırlığı, 8 Ağustos 1927 temel atma (Mimar Kemaleddin'in son eseri), 1930'da yeni binada eğitim ve 1932 Resim-İş Bölümü ayrı olgular olarak yazılacak; 1982 üniversite statüsü 1926 kuruluşundan ayrı tutulacak.
- Atatürk'ün talimatı ile Mustafa Necati'nin rolüne dair resmî sayfa ifadeleri arasındaki fark `confidence: "needs-review"` olarak not edilecek; kimse "kurucu" ilan edilmeyecek, kurgusal söz/kişi eklenmeyecek.
- Tek bölüm: `Bir Kurumun Doğuşu: 1926–1932`, 4 zorunlu kanıt durağı; 20 eser galeri arşivi/bonus olarak korunacak.

### 4.2 Işıklandırma, malzeme ve eser yükleme
- `ACESFilmicToneMapping`, poz `0.85`; gündüz ışıkları dengelenecek (hemi ~0.5, ambient ~0.1, güneş ~2.2, env ~0.3); iç mekân ışıkları ısı/nokta yoğunluğu düşürülüp mesafeye göre sınırlandırılacak.
- Bloom ilk aşamada kapatılacak; yalnızca yüksek/sinematik profillerde çok düşük şiddetle (`≤ 0.06`, eşik `≥ 0.92`) açık tutulacak.
- Sıva/taş/mermer dokuları ve malzeme renk çarpanları düşürülerek yıkanmış beyaz görünüm giderilecek; PBR roughness/metalness değerleri gözden geçirilecek.
- `MaterialsLibrary` içinde merkezî asset kaydı: `pending / loaded / failed` durumu, sRGB, anizotropi, gerçek aspect doğrulaması, açıklayıcı placeholder tuval kartı, `retryArtwork(url)`; `InteriorBuilder` plak anahtarları eser bazlı benzersiz olacak.
- `ArtworkPanel` / `ArchivePanel` görselleri yükleniyor-hata-yeniden dene durumlarıyla gösterecek.

### 4.3 Kontrol ve modal durumu
- `PointerLockControls` tabanlı birinci şahıs bakış: tuvale tıkla → kilitle; Esc → kilidi bırak; WASD + Shift + E; `deltaTime` ile hareket; çapraz normalize; ayarlarda fare hassasiyeti; mobil joystick ayrı kalacak.
- Tek `ActivePanel` durumu (`{ type, payload }` veya yığın) ve tek Esc dinleyicisi: Esc yalnızca en üstteki paneli kapatır; panel açıkken motor duraklar, tuşlar temizlenir, pointer lock bırakılır.
- Panel düğmeleri canvas'a tıklama iletmez; `Modal` yalnızca odak tuzağı ve arka plan tıklamasını yönetir.

### 4.4 Arayüz ve anlatı
- Tam ekran animasyonlu giriş (GSAP, `reducedMotion` desteği): başlık **TAŞLARIN HAFIZASI**, alt başlık **1926'dan 2026'ya uzanan bir Cumhuriyet mirası.**, 1926 kuruluş metni, **[ KEŞFE BAŞLA ]**.
- HUD: sol üstte yeniden tasarlanmış görev kartı (bölüm, başlık, 0/4 kanıt, sıradaki hedef), işlevsel mini harita (oyuncu yönü + sıradaki hedef + duraklar).
- Sahne içi rehberlik: sıradaki durağa doğru zemin izi + yön oku; hedefe varınca yumuşakça kaybolur.
- 4 durak için kaynaklı inceleme paneli; galeri eserleri için eser paneli; bölüm sonu arşiv defteri (zaman çizelgesi + **GAZİ'NİN KÖKLERİ — BÖLÜM TAMAMLANDI**).

### 4.5 Hata ayıklama ve test
- `?debugAssets=1` yalnızca geliştirmede: gerçek renderer adı, FPS, aktif görev, pointer lock durumu, toplam/yüklü/hatalı eser sayıları ve başarısız her eser için id, yol, hata, materyal, görünürlük.
- Yeni veri ve ilerleme testleri (`data.test.ts`, `progress.test.ts`), `npm run verify-assets`, `typecheck`, `lint`, `test`, `build`; ardından Playwright + Brave ile 6 zorunlu ekran görüntüsü.

---

## 5. Uygulama Sonrası Durum (doldurulacak)

- [x] `npm run verify-assets` — 20 manifest artworks, 21 collection files, 0 eksik/hata
- [x] `npm run typecheck` — 0 hata, 2 uyarı (bilinen, öncesi değişmedi)
- [x] `npm run lint` — 0 hata, 2 uyarı (bilinen, değişmedi)
- [x] `npm test` — 51/51 test geçti
- [x] `npm run build` — başarılı, Next.js Turbopack derleme tamamlandı
- [ ] Playwright (Brave) senaryoları ve 6 ekran görüntüsü
- [ ] Bilinen kalan sorunlar
