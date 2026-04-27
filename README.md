# Muzenext - Müze Keşif Oyunu

2D izometrik tarzı bir müze keşif oyunu. Oyuncular ünlü sanat eserlerini keşfeder, NPC'lerle sohbet eder ve galerileri gezer.

## Özellikler

- **Özgür Keşif**: 2D izometrik grafiklerle büyük bir müze haritası
- **40+ Sanat Eseri**: Dünya çapında ünlü ressamların (Leonardo, Michelangelo, Van Gogh, Monet, Picasso vb.) eserleri
- **8 Galeri Odası**: Farklı dönemlere ait temalı salonlar
- **NPC Sistemi**: Müzeye yerleştirilmiş, gezinen ve sohbet edilebilen karakterler
- **Ansiklopedi**: Görülen eserlerin kaydedildiği arşiv sistemi (arama özellikli)
- **Minimap & Genişletilmiş Harita**: navigasyon için
- **Ses Sistemi**: Adım sesleri, yaklaşma çanları, ortam sesleri
- **FPS & Süre Takibi**: Performans ve oyun süresi göstergeleri
- **Karakter Seçimi**: Erkek/Kadın karakter seçimi

## Kontroller

| Tuş | Action |
|-----|-------|
| **W/A/S/D** | Karakteri hareket ettir |
| **Mouse Sol Tık** | Tıklanan yere git (A* pathfinding) |
| **Arrow Keys** | Kamerayı kaydır (pan), karakteri hareket ettirmeden |
| **E** | Yakındaki eseri görüntüle / NPC ile konuş |
| **F3** | FPS göster/gizle |
| **F11** | Tam ekran modu |
| **M** | Haritayı genişlet |
| **ESC** | Panelleri kapat |

## Galeri Odaları

1. **Rönesans Salonu** - Leonardo, Michelangelo, Raphael
2. **Barok Galerisi** - Caravaggio, Rubens, Vermeer
3. **İzlenimcilik Salonu** - Monet, Renoir, Sisley
4. **Modern Sanat Galerisi** - Picasso, Dalí, Kandinsky
5. **Çağdaş Sanat Galerisi** - Warhol, Lichtenstein
6. **Heykel Salonu** - Rodin, Bernini
7. **Tarihi Silahlar** - Antik silah koleksiyonu
8. **Dönem Kıyafetleri** - Tarihi kıyafetler

## Teknik Mimari

```
src/features/museum/
├── MuseumGame.tsx           # Ana oyun bileşeni (game state yönetimi)
├── audio/
│   └── MuseumAudioSystem.ts  # Web Audio API ses yönetimi
├── canvas/               # Canvas 2D çizim sistemi
│   ├── drawScene.ts       # Ana sahne (tile'lar, duvarlar)
│   ├── drawPlayer.ts     # Oyuncu karakteri (sprite tabanlı animasyon)
│   ├── drawNPC.ts        # NPC karakterleri (AI + animasyon)
│   ├── drawArtwork.ts    # Sanat eseri çerçeveleri + etkileşim
│   ├── drawMinimap.ts   # Sağ alt köşe minimap
│   ├── drawExpandedMap.ts # Tam sayfa harita modal
│   ├── drawDecoration.ts # Kapılar, dekor objeler
│   ├── lighting.dart    # Işıklandırma efektleri (parlaklık, gölge)
│   └── floorPatterns.ts  # Zemin desenleri (taş, ahşap, mozaik)
├── components/           # React UI bileşenleri (HTML overlay)
│   ├── GameCanvas.tsx    # Canvas wrapper (1920×1080)
│   ├── Hud.tsx          # Üst bilgi çubuğu (oda, süre, sayaç)
│   ├── ArtworkPanel.tsx  # Eser detay paneli (modal)
│   ├── EncyclopediaPanel.tsx # Ansiklopedi (arşiv, arama)
│   ├── MiniMap.tsx      # Minimap canvas
│   ├── ExpandedMapModal.tsx # Harita modal
│   ├── VolumeControl.tsx # Ses slider + mute
│   ├── LoadingScreen.tsx # Yükleniyor barı
│   ├── CharacterSelect.tsx # Başlangıç ekranı
│   ├── RoomTransition.tsx # Oda geçiş animasyonu
│   ├── FpsCounter.tsx    # FPS display
│   └── InteractionPrompt.tsx # "E" prompt
├── constants/
│   ├── game.ts       # TILE_SIZE=48, MAP=50×36, hız değerleri
│   ├── colors.ts    # ANSI renk paleti
│   ├── map.dart     # Tile type sabitleri (WALL, FLOOR, ARTWORK)
│   └── ui.ts        # UI metinleri, zaman değerleri
├── data/
│   ├── artworks.ts    # 40+ eser (konum, başlık, sanatçı, yıl, açıklama)
│   ├── rooms.ts       # 8 oda konfigürasyonu (konum, boyut)
│   ├── decorations.ts # Dekor listesi (kapı pozisyonları)
│   ├── npcs.ts       # NPC spawn pozisyonları + renkler
│   └── dialogues.ts  # NPC konuşma metinleri
├── engine/              # Oyun mantığı
│   ├── mapBuilder.ts     # Harita oluşturma (room carving, duvar çizme)
│   ├── updatePlayer.ts  # Fizik, hız, ivme, çarpışma, yön
│   ├── updateCamera.ts # Takip, pan, zoom, sınırlama
│   ├── updateNPCs.ts  # NPC AI (dolaşım, duraklama, yol bulma)
│   ├── pathfinding.ts # A* algoritması
│   ├── collision.ts  # Duvar çarpışma kontrolü
│   └── roomDetection.ts # Oda algılama (konum bazlı)
├── hooks/
│   ├── useMuseumGame.ts   # Ana useState'ler + game loop
│   ├── useGameLoop.ts   # requestAnimationFrame döngüsü
│   ├── useKeyboardControls.ts # Tuş dinleyicileri
│   ├── useAudio.ts     # AudioContext yönetimi
│   ├── useAssetLoader.ts # Görsel yükleme
│   └── useCanvasResize.ts # Viewport boyutlandırma
├── types/              # TypeScript arayüzleri
│   ├── player.ts    # x, y, vx, vy, direction, frame, path
│   ├── camera.ts   # x, y, zoom, panOffsetX/Y
│   ├── artwork.ts # id, x, y, room, title, artist, vb.
│   ├── npc.ts    # x, y, state, skinColor, hairColor, vb.
│   └── game.ts    # RoomDefinition, Particle, Decoration
└── utils/
    ├── canvas.ts   # resizeCanvasToViewport, getWorldCoordinates
    ├── math.ts    # magnitude, clamp, formatTime
    ├── imageLoader.ts # Image yükleme cache
    └── clamp.ts   # Değer sınırlama
```

## Çalıştırma

```bash
npm install
npm run dev
```

Tarayıcıda http://localhost:3000 aç.

## Canvas Çözünürlük

- **Dahili**: 1920×1080 (Full HD sabit)
- **CSS**: `object-fit: contain` ile ekran oranını korur (16:9)
- Haritanın boyutu: 50×36 tile × 48px = 2400×1728 pixel

## Kamera Sistemi

Takip modu:
- Karakteri merkeze alır
- Lerp ile yumuşak geçiş (CAM_LERP = 0.06)
- Deadzone ile stabil tutma (60px)

Pan modu (Arrow keys):
- Karakteri hareket ettirmeden kaydırır
- Bırakınca yumuşak geri dönüş (lerp 0.08)

Zoom:
- Hızla ters orantılı küçültme
- Eser yaklaşınca büyütme

## Yol Bulma

- Mouse tıklamasında A* algoritması
- Duvar Ignore edilerek yol hesaplama
- Path üzerinden adım adım ilerleme
- Maksimum hız: 3.2, normal: 1.8

## Harita Yapısı

- 50×36 tile (her tile 48×48 pixel)
- Duvarlar çevrede, odalar iç kısımda
- Çift kapılar (2 tile) odalar arası geçiş
- Giriş holü merkezde (13-15 y)

## Lisans

MIT