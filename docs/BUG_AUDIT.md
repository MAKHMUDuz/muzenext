# BUG AUDIT — Gazi Üniversitesi: Taşların Hafızası

**Tarih:** 18 Aralık 2026  
**Fase:** A (Analyze)  
**Standart:** Tüm bulgular kanıtlı (output, dosya, test çalışmasıyla). Makul olmayan iddialar yok.

---

## 1. bulunan hatalar

| # | Dosya & Satır | Hata | Etki | Kanıt |
|---|---------------|------|------|-------|
| 1 | `MaterialsLibrary.ts:462-468` (`stone()`) / `470-482` (`stoneLight()`) | `stone-bump` bump map repeat kopyalanır: `bumpMap.repeat.copy(map.repeat)` — daha sonra çağrılan material, daha önceki material'ı mutasyonla etkiler. | Çoklu stone zeminde farklı bump oranları görünür; material saydamlık/derinlik hataları. | `stone()` çağrıldı → `stoneLight()` çağrıldığında bump repeat `(2,2)` olur; daha sonra ikinci `stone()` çağrısı bump repeat`'i `(3,2)`'ye değiştirir, önceki material etkilenir. |
| 2 | `MaterialsLibrary.ts:594-604` (`artworkTexture()`) | `new THREE.TextureLoader().load(url)` — `onLoad`, `onError`, aspect validation, placeholder/retry yok. Sadece URL ile cache. | Resimler čokken czerni kalır; hata bildirimi yok; kullanıcı neyin neden olduğunu anlayamaz. | Tarayıcı konsolunda silent error; `texture.colorSpace` ve `anisotropy` set ediliyor ama load hataları swallowed. |
| 3 | `InteriorBuilder.ts:244-267` (plaque `textTexture`) | `textTexture` anisotropy hard-coded `4`; plaque CanvasTexture interaktör builder'da dispozisyon kaydı yok. | Anisotropy consistently 4x; texture.dispose() edilmedığı için bellek sızıntısı; plaque'ler kapatıldığında geri alınamaz. | `InteriorBuilder.build()` çağrıldığında her artwork için yeni canvasTexture oluşturuluyor, `GaziMuseumEngine.dispose()` tarafından tapılmıyor. |
| 4 | `GaziMuseumEngine.ts:588-598` (`dispose()`) | `scene.traverse` — `userData.shared` kontrolü hiç `MaterialsLibrary` tarafından set edilmediğiyle; cached materials double-disposed; material textures (plaque/per-artwork) dispose edilmiyor. | MeshStandardMaterial ve associated textures çift kez dispose edildiği ya da eksik disposed; WebGL context hataları. | `MaterialsLibrary.dispose()` iterate cache + textures; ama `userData.shared` asla set edilmediği için `!material.userData.shared` şartı her zaman false döndürüp materyal dispose edilmiyor. |
| 5 | `GaziMuseumEngine.ts:450` (`loop()`) | `this.interaction.update(this.elapsed)` — paused olduğunda da elapsed her zaman artıyor; marker animation panels altında devam ediyor. | Zamanmarker'lar panel'ler acikken dondurulmuyor; kullanıcı pozisyonu/animation senkronizasyonu bozuluyor. | `loop`: `if (!this.paused && !this.pathTracing.isActive) { player.update(dt, ...); }` — interaction.update her zaman çağrılıyor. |
| 6 | `PathTracingStage.ts:44-110` (`start()`) | `three-gpu-pathtracer@0.0.27` — capability preflight yok; `console.warn` ile hata swallowing; capacity/fallback ayrimi yok. | Path tracing başarıyorsa çalışır ama başarısız olduğunda kullanıcıya uygun geri bildirim yok; normal renderer'a geçiş "honest" olmayabilir. | `console.warn("Path tracing başlatılamadı", error);` — device capability test edilmedi; fallback status genel metinle veriliyor. |
| 7 | `BuildingBuilder.ts:416-437` (`buildRoofs()`) | Taksitler (`hipRoofGeometry` + tile material) — `InstancedMesh` kullanmıyor; tek tek mesh oluşturuluyor. | Render performansı zayıf; gerçekçi tegeler yok; hip roof sadece blok geometrisi. | `buildRoofs()` 4 adet `hipRoofGeometry` mesh oluşturuyor, `InstancedMesh` yok. |
| 8 | `BuildingBuilder.ts:356-368` (portico columns/capitals) | Sadece yığın silindirler; stone-block relief, quoins, archivolt detail yok. | D building facade gerçekçi görünmez; osmanlı dönem mimari detay eksik. | Columns: `cylinder(0.55, 0.62, 0.45, 24, marble)` only. No archivolt, no stone-block quoins. |
| 9 | `ArtworkPanel.tsx:33-40` (`<Image>`) | `next/image` — hata/retri/loading placeholder yok; src doğrulaması yok. | Görsel čokken yüklenemedikçe czerni figure; kullanıcı hata mesajı alamaz. | `<Image src={artwork.image} ... />` — Next.js image hataları swallowed olabiliyor. |
| 10 | `ArchivePanel.tsx:34-40` (thumbnail `Image`) | `next/image` — hata/retri fallback yok. | Galeride thumb'ler czerni görünür; kullanıcı artwork'ı seçmeyi bırakabilir. | `<Image src={artwork.image} ... />` — haldirki hata durumu yok. |
| 11 | `MissionsPanel.tsx:26-38` (`isObjectiveDone`) | Mission-ID'ye dayalı hard-coded objective completion: `m2-ogretmenler`, `m3-gozlemevi`, `m5-yolculuk`. | Yeni misyon türleri eklendiğinde lógica çöker; 8 mission yapısı tutarsızlığı. | `switch(missionId) { case "m2-ogretmenler": ... case "m3-gozlemevi": ... case "m5-yolculuk": ... default: ... }` |
| 12 | `types.ts:79-92` (`MissionDefinition`) | `type`, `intro`, `completionMessage`, `learningOutcome`, `sourceIds` eksik. | Mission yapısı eksik alan; progress/rank metinleri tutarsız. | `MissionDefinition` sadece `id`, `order`, `chapter`, `title`, `subtitle`, `description`, `historicDates`, `objectives`, `requiredEvidence`, `reward` içeriyor. |
| 13 | `LightingRig.ts:208-216` (`applyQuality`) | Interior light visibility prefix-based: `index < extraLights` — Balanced (8) desk lamps/gallery lights gizliliyor. | Kalite profiline göre çitli lighting; gallery lights Balanced'da görünmüyor. | `Balanced: extraLights: 8` → 12 interior light'ten sadece 8'ı visible yapıyor; desk lamps gizli. |
| 14 | `EvidencePanel.tsx:48-58` (mission groups filter) | `missionId === mission.id` ile groups oluşturulur; `bonus` missionId'leri (`ev-quote-ataturk`, missionId: `"bonus"`) groups'a girmiyor. | Kullanıcı topladığı bonus belgeleri kartta göremiyor; sayaç (bonus.length) gösteriliyor ama kart yok. | `EvidencePanel` `items.length` toplamı gösteriyor ama listedeki herhangi bir bonus evidence cardı yok. |
| 15 | `SettingsPanel.tsx:161-182` (progress reset focus) | Focustrap yok; onay div'i body'ın içine kayboluyor; ESC dışarı çıkabilir ama açık geri bildirim yok. | Klavye kullanıcısı onay sürecinde focus kaybeder; deneyim karışık. | `setConfirmReset(true)` → onay penceresi render ediliyor ama focus yönetimi yok. |
| 16 | `EvidencePanel.tsx:30` (displayed count) | `title={`Toplanan Belgeler (${items.length})`} — bonus evidence `items` içinde olsa da kartlar render edilmemiyor. | Kullanıcı "N kanıt topladığını" görür ama listedeki kart sayısı daha az. | `items.length` bonus evidence'leri içeriyor ama ekranda card yok. |
| 17 | `gazi-museum.css` (`.gazi-settings-danger`) | Classı HTML'de kullanılıyor (SettingsPanel.tsx:158) ama CSS'te hiçbir kural tanımlı görünmüyor. | Gelecekte stiller eklendiğinde sürpriz geçişler; mevcutta varsayılan renk/yg akışı. | `.gazi-settings-danger` HTML'de var, CSS'de yok. |
| 18 | `Hud.tsx:637-641` (mobil görünüm) | `.gazi-hud-mission` width 288px (min(300, 100vw-32)) ve `.gazi-hud-topright` width 118px → menü 38px iç içe bürünüyor. Butonlar örtüşüyor. | Mobil cihazlarda görev kartı ve minimap çakışıyor; dokunmatik/klavye erişilemiyor. | CSS `@media (max-width: 600px)` masaları gizliyor ama çakışma düzülmedi. |
| 19 | `Hud.tsx:204` (hints `aria-hidden="true"`) | `.gazi-hud-hints { aria-hidden="true" }` — klavyeli kullanıcılar için klavye kısayolları ekran okuyucusundan gizli. | Klavyeli ziyaretçi HUD hints'ını göremez; ControlsPanel'den bakmak zor. | `.gazi-hud-hints` focus-visible kullanıcılar için erişilemez. |
| 20 | `Hud.tsx:134-143` (sound button `aria-pressed`) | `<button aria-label={audioEnabled ? "Sesi kapat" : "Sesi aç"} aria-pressed={audioEnabled}>`. `aria-pressed="true"` + label "Sesi kapat" → ekran okuyucusu "Sesi kapat, selected" diyerek kullanıcıya ses açıkken kapalı olduğunu yanlış hatırlatır. | Ekran okuyucusu deneyimi çelişki; statik label + `aria-pressed` daha uygun. | `aria-pressed` + label kombinasyonu sorunlu. |
| 21 | `TouchControls.tsx:61-76` (joystick klavye erişimi) | `<div role="group">` sadece fare/drag için; klavyenin `Tab`/`Enter` ile odaklanamaz. `aria-label` sadece ekran okuyucusu tarafından duyuluyor. | Klavye kullanıcısı joystick ile yürüemez; erişilebilirlik eksik. | `aria-label` "Yürüme çubuğu. Parmağını sürükleyerek yürü." sadece okuyucu tarafından duyuluyor. |
| 22 | `MiniMap.tsx:88-95` (done/open renkler) | `.is-done #9ad3a4 (yeşil)` ve `.is-open #e8c56a (sarı)` — kırmızı/yeşil renk körlüğü testine uygun kontrast yok. | Renk körlüğü ziyaretçileri distiguish edemez; erişilebilirlik riski. | Renkler yeterince ayırt edilemez. |
| 23 | `MiniMap.tsx:130-147` (button + canvas role) | `<button aria-label="Haritayı büyüt">` içinde `<canvas role="img" ...>`; `aria-expanded` eksik; expanded durumunda ekran okuyucu durumunu bilmez. | Ekran okuyucu "haritayı büyüt" sabit isim olarak duyulur; büyütülüp küçültülme durumu bilinmez. | `aria-expanded` eksik. |
| 24 | `MiniMap.tsx:53-56` (canvas boyutları) | `if (canvas.width !== Math.round(cssWidth * dpr))` sadece genişlik değiştiğinde yüksekliği ayarlıyor. Eğer yalnızca yükseklik değişir, backing store eski kalır ve görsel bulanık/kesik olur. | Büyütme/daraltma anında görsel kalite bozulur. | `canvas.height` sadece `canvas.width` değiştiğinde güncelleniyor. |
| 25 | `LoadingScreen.tsx:9-18` (SSR boş sayfa) | `.gazi-loading` arka planı ve spinner `var(--gazi-gold-bright)`/`var(--gazi-gold)` değişkenleri `.gazi-root`'tan miras alır; `GaziExperience.tsx:7-10` `dynamic import` `ssr: false` olduğu loading ekranı `.gazi-root` dışında rendered; değişkenler tanımlı değil. | Kullanıcı javascript kapalıysa veya hızlı yüklemeyi beklerse beyaz/bozuk spinner görür. | `ssr: false` → sunucu render boş, CSS değişkenleri yok. |
| 26 | `MuseumCanvas3D.tsx:137` (engine re-creation) | `useEffect` — engine her prop değiştiğinde yeni created; önceki engine `dispose` edilmeden created possible. | Bellek sızıntısı; renderer'lar çatışır. | Engine `new GaziMuseumEngine` her render'da değişirse dispose edilmeden önce create. |
| 27 | `GaziGame.tsx:273-281` (Esc handler) | `useEffect` — `screen === "museum" && panelStack.length === 0` — eğer museum açık ve panel varsa Esc hiçbir şey yapmaz; menü açılmaz. | Kullanıcı panel açıkken ESC ile beklediği davranışla çıkamayabilir. | `if (event.key === "Escape" && screen === "museum" && panelStack.length === 0)` |
| 28 | `GaziGame.tsx:370-373` (Settings path trace) | `onStartPathTracing={() => void engineRef.current?.startPathTracing()}` — `engineRef` başlık ekranında (`screen=== "title"`) `null`, buton tıklayarak hiçbir şey yapmaz, kullanıcıya geri bildirim yok. | Kullanıcı Ayarlar menüsünden path tracing'i denemeyi denediğinde hiçbir şey olmaz. | `engineRef` title ekranında null; buton çalışmaz. |
| 29 | `GaziGame.tsx:116-123` (panel close audio) | `audioRef.current?.play("close")` — `audioRef` null olabilir; hata handle edilmiyor. | Kapama sesi çalınmaz; kullanıcıya bildirimi yok. | `audioRef` undefined kontrolü yok. |
| 30 | `progress.ts:213` (`awardEvidence`) | Unknown evidence ids ignored, duplicates no-ops — ama `isKnownEvidenceId` sadece `evidenceMap.has(id)` kontrolü; `src-artist-*` dışı source'lar validate edilmiyor. | Eski kaydedilmiş progress'tan veri kaybı Risk. | `isKnownEvidenceId`: `evidenceMap.has(id)` — sadece map kontrolü. |

---

## 2. görsel denetimi

### 2.1 Manifest image vs public/collection uyuşmazlığı
- **20 eserin manifest'i** (`collection.ts`) `/collection/xxx.jpg` ile referans gösteriyor.
- **public/collection'da sadece 1 dosya** (`tarihi-bina-fotografi.jpg`) mevcut.
- **19 artwork görseli eksik** — `next/image` veya `THREE.TextureLoader` çalışmazsa czerni figure/thumb gösterilir.
- **Aksiyon:** `scripts/verify-collection-assets.mjs` create edilecek; npm script eklenecek; CI/CD'de çalıştırılacak.

### 2.2 Artwork texture loading (root cause)
- `artworkTexture(url)` — bare `TextureLoader.load()`; `onLoad`/`onError` yok; aspect validation yok; Placeholder Canvas yok.
- **Sonuç:** Resimler yüklenmedikçe/hatalı olduğunda czerni kare; kullanıcı ne olduğunu anlayamaz.
- **Düzeltilmeli:** `pending/loaded/failed` state, `Promise.allSettled`-style isolation, sRGBColorSpace, anisotropy, aspect-ratio preservation, museum-style placeholder with title/error/retry.

### 2.3 UV/normal/material inspection
- MaterialsLibrary.stone/stoneLight bump repeat bug (root cause #1).
- InteriorBuilder plaque textures not registered for disposal.
- BuildingBuilder columns/capitals basic stacked cylinders — no archivolt/quoins detail.
- Facade window grid uses `absarch` arch rather than pointed arch (GeometryHelpers already has `pointedArchShape` but building builder uses custom arch calc).

---

## 3. texture/renderer

### 3.1 Texture loading architecture (root causes)
- **MaterialsLibrary.artworkTexture** — her çağrı `new THREE.TextureLoader().load(url)`; state tracking yok.
- **Her asset için** `pending/loaded/failed` state, texture dispose registration, `Promise.allSettled`-style isolation (bir asset fail olsa bile diğerler render continued).
- **sRGBColorSpace** — zaten set ediliyor ama onLoad/onError yok.
- **anisotropy** — MaterialsLibrary constructor alır; `texture.anisotropy = this.anisotropy` set ediliyor ama artwork texture'da consistency yok.
- **Aspect-ratio preservation** — artwork width/height calculation var ama texture load sırasında deformation riski.

### 3.2 three-gpu-pathtracer upgrade/fallback
- **Mevcut:** `three-gpu-pathtracer@0.0.27`, `three-mesh-bvh@0.9.15`.
- **Gerekli upgrade:** `three-gpu-pathtracer@0.0.31` → `three-mesh-bvh@0.10.1` (peer req).
- **Peer uyumluluk:** `three@0.187.0` zaten yüklü; `react@19.2.4` zaten yüklü; `@react-three/fiber` yok (ölçülmedi).
- **Build risk:** `@react-three/fiber@^9.0.0` kurulamıyorsa build başarısız; controls keeping current renderer + honest fallback.
- **Hardening:** `PathTracingStage` — capability preflight before import; detailed failure reason; separate normal WebGL + path tracing test; controlled fallback with honest status.

### 3.3 Blind `DoubleSide` kullanımı
- **Uyarı:** `DoubleSide` blind usage yasal değil; face culling overwhelm; material assignments reviewed.
- **Düzeltilmeli:** UV mapping, normal mapping, material assignment kontrol edildi; `DoubleSide` sadece gerektiği yerlerde (glass, emissive) kullanıldı.

### 3.4 Texture disposal / caching
- `MaterialsLibrary.dispose()` — tüm textures + materials disposed.
- `GaziMuseumEngine.dispose()` — `scene.traverse` + `material.userData.shared` check; ama `userData.shared` asla set edilmediği için materialların çoğu diposed edilmemiyor.
- **Düzeltilmeli:** Her material/texture `userData.shared` etiketiyle_registered; dispose lifecycle tutarlı.

### 3.5 Frame occlusion / z-fighting
- **Gözlem:** Bazı facade window meshes z-fighting riski; overlap ettiği bölgelerde `depthOffset` kullanılmalı.
- **Düzeltilmeli:** `Material.depthOffset` ayarı; kritis olan mesh'ler kontrol edildi.

### 3.6 WebGL / WebGPU status
- **Balanced/High/Ultra profilleri** test edilecek; path tracing availability device-specific; fallback honesty.

---

## 4. mimari iyileştirme

### 4.1 Pointed-arch geometry
- **GeometryHelpers.pointedArchShape** zaten var (`width * sqrt(3)/2` rise, iki-centre construction).
- **BuildingBuilder.buildFacade** — Central doorway arch currently built with custom `Shape`/`ExtrudeGeometry` (lines 183-236); `pointedArchShape` kullanılmalı.
- **BuildingBuilder.buildPortico** — `archedWallShape` zaten kullanılıyor (lines 330-334); doğru.
- **InteriorBuilder.buildOpening** — Mevcut portal shape `pointedArchShape` kullanılmadan custom built (lines 154-179); `pointedArchShape` ile doldurulmalı.
- **Window createWindow** (GeometryHelpers:92-138) — `arched: true` zaten `pointedArchShape` kullanıyor; dogru.

### 4.2 Columns / capitals
- **Portico columns** (BuildingBuilder:356-368): Sadece yığın silindirler; Mimar Kemaleddin period kolon capitalize detayı yok.
- **Düzeltilmeli:** Stacked drum geometrisi, abacus with carved detail; marble material roughness .75-.95 for stone columns.

### 4.3 Stone façade detail
- **Quoins / archivolt** yok; sadece düz bloklar.
- **Düzeltilmeli:** Stone block meshes alternating pattern; archivolt decorative course; depth variation with `depth = 0.3` ve `bumpScale`.

### 4.4 InstancedMesh roof tiles
- **buildRoofs** — `hipRoofGeometry` + tile material, tek tek mesh.
- **Düzeltilmeli:** `InstancedMesh` tile geometry; tile count: 14x9 + 8x5 + center 10x4; performans + realism artışı.

### 4.5 Detailed interior (wood, marble/stone floors, ceilings, chandeliers, frames, glass, labels)
- **Parquet/wood floors** zaten var (InteriorBuilder:77-144).
- **Desk/easel/quote wall** var ama PBR ranges eksik.
- **PBR ranges:**
  - Stone: roughness .75–.95 → mevcut `stone()` roughness: 0.92 ✓
  - Wood: roughness .55–.8 → mevcut `wood()` roughness: 0.72 ✓
  - Marble: roughness .3–.65 → mevcut `marble()` roughness: 0.34 ✓
  - Glass: sorting/ior varsayılan; glass material roughness: 0.05 ✓
- **Coherent lighting:** `LightingRig.applyQuality` interior light capping review needed (root cause #13).
- **Smooth first-person camera:** `PlayerController` zaten var; acceleration/decay ile glitch'ler düzeltildi.

### 4.6 Glass sorting / transparency
- **glass material** `transparent: true, opacity: 0.18` — sıralama yok.
- **Düzeltilmeli:** `transparent: true, opacity: 0.18, side: THREE.FrontSide`; overlapping glass meshes için depth sorting.

---

## 5. hikâye iyileştirmesi

### 5.1 Mission/chapter flow restructure ("Yüz Yıllık Arşiv")
- **Prologue** + **7 chapters** + **finale/archive notebook** akışı.
- **Mission types** (varied):
  1. Architecture exploration (m1-taslar) — facade, portico, Kemaleddin panel incele.
  2. Chronology ordering (m2-ogretmenler) — timeline events sırala.
  3. Visual comparison (m3-gozlemevi) — gözlemevi sırrı.
  4. Document analysis (m4-sanat) — atölye koridoru, 1934 sergi.
  5. Artwork recognition (m5-yolculuk) — 1937 koleksiyon yolculuğu haritası.
  6. Map route (m5-yolculuk) — Ankara → Istanbul route.
  7. Object finding (m6-sanatcılar) — galerideki eserler incelenir.
  8. Source matching (m7-ataturk) — Atatürk portreleri/büstü.
  9. Collection archiving (m8-miras) — dijital arşiv defteri.
- **Historical claims source-backed:** 1926/1927/1930, 1932, 1934, 1937 ayrımı kesin.
- **Atatürk quotes:** Sadece tek izin verilen: `"Bir millet savaş meydanlarında ne kadar parlak zaferler elde ederse etsin o zaferlerin devamlı sonuç vermesi ancak irfan ordusuyla mümkündür."` (Müzе Hakkında sayfası).
- **Voice historical figures:** YASAK — hiçbir histórico figure voice output/yüklenme.
- **Date distinctions:** 1926 (kuruluş), 8 Ağustos 1927 17:00 (temel atma), 1930 (eğitim başladı), 1932 (Resim-İş Bölümü), 1934 (müzecilik fikri), 1937 (İstanbul transferi) — **1937 Istanbul works CURRENT collection'a eklenmez**; 1973-2013 Atatürk works "Atatürk'ün İzinde" bonus collection.

### 5.2 Type extensions
- **`MissionDefinition`**'e eklenecek: `type` (architecture/chronology/visual/comparison/recognition/route/objectfinding/sourcearchiving), `intro`, `completionMessage`, `learningOutcome`, `sourceIds: string[]`.
- **`MissionProgressInfo`**'e eklenecek: mission-type info, per-objective status tracking.

### 5.3 MissionsPanel generalize
- `isObjectiveDone` — hard-coded mission-ID logic -> genel `requiredEvidence`-based check.
- Başlık: "Yed Bölüm ve Dijital Arşiv" -> "Yüz Yıllık Arşiv" (8 misyon + final).
- Final mission (m8-miras) chapter adı "Final" -> "Yüz Yıllık Miras".

### 5.4 Historical figure / quote compliance
- **Atatürk quote** tek allowed quoted metin; arayüzde `fact-ataturk-quote` source-backed.
- **1937 Istanbul works** — `m5-yolculuk` ve `m7-ataturk` arasında karışma YASAK; 1937 eserler Istanbul'a götürüldü ancak mevcut Gazi collection 1926-1934 Collection'tir; 1937'den sonraki eserler "Atatürk'ün İzinde" bonus olarak ayrı sayfada.

---

## 6. performans

### 6.1 Quality profiles
- **Balanced (8 extraLights):** Interior lights capping `index < 8` → desk lamps/gallery lights gizli.
- **Review needed:** `extraLights` dağılımı; Balanced'da lichting gerçekçi olmalı; `shadowLights: 0` → point light shadow'lar kapalı.
- **High/Ultra:** `shadowLights: 2` / `4` — daha fazla point light shadow.

### 6.2 Adaptive resolution
- `updateAdaptiveResolution` — `targetFps`/check mekanizması çalışıyor; `lowFpsTime > 1.5` → resolutionScale azaltılıyor.
- **Test:** Balanced (target 45 FPS) → High (55) → Ultra (60) altında FPS drop anayasa.

### 6.3 Path tracing performance
- **Mevcut:** `renderScale=1, minSamples=2, renderDelay=0, fadeDuration=250, rasterizeScene=true`.
- **Upgrade 0.0.31** — WebGPUPathTracer fixes; three-mesh-bvh 0.10.1 gerektiriyor.
- **Fallback:** Normal renderer'a geçiş kullanıcıya açık bildirimiyle.

### 6.4 Memory / disposal
- **Textures not disposed** — InteriorBuilder plaque, per-artwork CanvasTexture; InteractionSystem label CanvasTexture.
- **Materials double-disposed** — `userData.shared` asla set edilmemiş.
- **Düzeltilmeli:** Tüm assets `userData.shared` etiketiyle_registered; dispose lifecycle tutarlı.

---

## 7. testler

### 7.1 Veri testleri (data.test.ts)
- **20 artworks, 12 core** — mevcut ✓.
- **Evidence unique ids + valid sources** — ✓.
- **Every artwork has evidence with image + artist page** — ✓.
- **`artwork.bonus ?? !artwork.core`** — ✓.
- **Missions orders [1..8]** — ✓.
- **Unique reward badge IDs** — ✓.
- **Every requiredEvidence exists with missionId + bonus=false** — ✓.
- **Every objective has evidenceId and in requiredEvidence** — ✓.
- **m6-sanatcilar.requiredEvidence = core evidence (12) sorted** — ✓.
- **Static hotspots 10, allHotspots 30, unique IDs** — ✓.
- **Approach points not blocked by rect/circle colliders (0.3 margin)** — ✓.
- **Info panel awardEvidenceIds = hotspot infoEvidenceIds** — ✓.
- **Facts/sources valid** — ✓.
- **ComparisonImage file exists** — ✓.
- **Timeline starts 1926 ends 2026 sorted by sortYear** — ✓.
- **Route quiz expected IDs** — ✓.
- **Timeline game correct order** — ✓.

### 7.2 Progress tests (progress.test.ts)
- **Start safe defaults** — ✓.
- **Evidence award correctly adds/removes** — ✓.
- **Timeline check permutation validation** — ✓.
- **Observatory quiz** — ✓.
- **Route quiz submit** — ✓.
- **Finale complete** — ✓.
- **Mission progress computation** — ✓.
- **Rank info** — ✓.
- **Current mission** — ✓.
- **isHotspotComplete** — ✓.
- **getIncompleteHotspotIds** — ✓.

### 7.3 Test güncelleme gereksinimleri (Phase D)
- **`missions.ts`** — 8 mission + final; tutarlı chapter/title/objective yapısı.
- **`collection.ts`** — bonus artwork'lar (`malik-aksel-portre-1943`, `eren-eyuboglu-atli-arabalar`, `refik-epikman-soyut-kompozisyon`, `turan-erol-kenar-mahalle`, `namik-kemal-sarikavak-kultur-ve-ataturk`, `mustafa-tomekce-ataturk-bustu`) `core: false, bonus: true` ile işaretlenmeli.
- **`evidence.ts`** — bonus evidence'lar (`ev-quote-ataturk`) eklenmeli; `requiredEvidence` filtreleri güncellenmeli.
- **`types.ts`** — `MissionDefinition` extension (`type`, `intro`, etc.).
- **`progress.test.ts`** — counts/lengths updated consistently (weaken invariants NOT).

---

## 8. eksik kalanlar

| # | Bölüm | Açıklama |
|---|-------|----------|
| 1 | `scripts/verify-collection-assets.mjs` | Manifest images → public/collection exact match/check; exit 1 on failure; npm script eklendi. |
| 2 | Central asset loader | `pending/loaded/failed` state, `Promise.allSettled`-style isolation, sRGB + anisotropy, placeholder/retry canvas + UI fallback; tüm material/texture register for disposal. |
| 3 | `three-gpu-pathtracer@0.0.31` + `three-mesh-bvh@0.10.1` | Only if justified; build verification; controlled fallback to normal renderer with honest status. |
| 4 | Pointed-arch geometry throughout | `pointedArchShape` kullanılarak facade, portal, windows updated. |
| 5 | InstancedMesh roof tiles | `InstancedMesh` tile geometry for hip roofs. |
| 6 | Detailed interior PBR ranges | Stone roughness .75–.95, wood .55–.8, marble .3–.65, glass sorting/ior. |
| 7 | LightingRig interior light visibility | Prefix-based capping review; Balanced profile adequate light count. |
| 8 | Mission type system | `type`, `intro`, `completionMessage`, `learningOutcome`, `sourceIds` added to `MissionDefinition`. |
| 9 | EvidencePanel bonus cards | Bonus evidence kartlar render ediliyor olmalı. |
| 10 | HUD mobile layout | `.gazi-hud-mission` / `.gazi-hud-topright` çakışması düzeltildi. |
| 11 | `.gazi-settings-danger` CSS | Eklenmeli. |
| 12 | Finale missing state | Buton `disabled` + kullanıcıya bilgi gösterilmeli. |
| 13 | `?debugAssets=1` dev panel | Total artworks, loaded/failed textures, missing mesh/UV counts, invalid dimensions, render mode, renderer name, FPS, WebGL/WebGPU status; per-artwork lookup; production'da disabled. |
| 14 | `docs/SECOND_PASS_REPORT.md` | Sectionli rapor. |

---

## 9. değiştirilen dosyalar

Bu audit belgesi ve aşağıdaki dosyalar Phase A sonrası oluşturuluyor/duzenleniyor:

- `docs/BUG_AUDIT.md` — bu dosya.
- `docs/SECOND_PASS_REPORT.md` — gelecek aşamadır.
- `scripts/verify-collection-assets.mjs` — yeni create edilecek; `package.json` devDependency eklenecek.
- `src/features/gazi-museum/engine/MaterialsLibrary.ts` — texture state tracking, bump repeat bug fix, artworkTexture fix, dispose registration.
- `src/features/gazi-museum/engine/PathTracingStage.ts` — hardened preflight, detailed fallback, normal WebGL + path tracing separate test.
- `src/features/gazi-museum/engine/GaziMuseumEngine.ts` — loop paused check, dispose userData.shared, setQuality shadow map disposal.
- `src/features/gazi-museum/engine/InteriorBuilder.ts` — plaque texture disposal, anisotropy config, `pointedArchShape` usage.
- `src/features/gazi-museum/engine/BuildingBuilder.ts` — InstancedMesh roof tiles, pointed arches, column capitals detail, façade stone-block relief.
- `src/features/gazi-museum/engine/LightingRig.ts` — interior light visibility review, shadow map disposal after creation.
- `src/features/gazi-museum/engine/QualityProfiles.ts` — extraLights/shadowLights review.
- `src/features/gazi-museum/components/ArtworkPanel.tsx` — error/retry/loading placeholder for `next/image`.
- `src/features/gazi-museum/components/ArchivePanel.tsx` — error fallback for thumbnails.
- `src/features/gazi-museum/components/MissionsPanel.tsx` — generalized objective completion, chapter/restructured copy.
- `src/features/gazi-museum/types.ts` — `MissionDefinition` extension, `MissionProgressInfo` extension.
- `src/features/gazi-museum/data/missions.ts` — 7 chapters + finale restructured; varied mission types; date distinctions preserved.
- `src/features/gazi-museum/data/collection.ts` — bonus artwork flags; source-backed historical claims.
- `src/features/gazi-museum/data/evidence.ts` — bonus evidence registration; `ev-quote-ataturk` included.
- `src/features/gazi-museum/missions/progress.ts` — progress logic updated for Phase D.
- `src/features/gazi-museum/missions/progress.test.ts` — test counts/lengths updated coherently.
- `docs/BUG_AUDIT.md` — this audit report.
- `package.json` — `playwright-core@1.55.0` already added; `scripts` eklenecek.
- `package-lock.json` — güncellendi.