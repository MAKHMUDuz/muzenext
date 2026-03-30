"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";

// ═══════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════
interface Artwork {
  id: number; x: number; y: number; room: string;
  title: string; artist: string; year: string;
  technique: string; size: string; location: string;
  desc: string; bio: string; image: string;
  displayType?: string;
}

interface Decoration {
  type: string; x: number; y: number;
  rotation?: number; style?: string; rope?: string | null;
}

interface NPC {
  x: number; y: number; dir: string; type: string;
  frame: number; moving: boolean; timer: number;
  speechText?: string; speechTimer?: number;
  targetX?: number; targetY?: number;
  currentArtwork?: number;
  state: 'idle' | 'wandering' | 'walking_to_artwork' | 'observing' | 'talking';
  stateTimer: number; speed: number;
  path?: {x: number; y: number}[];
  pathIndex?: number;
  idleSwayOffset: number;
  skinColor: string; hairColor: string;
  shirtColor: string; pantsColor: string;
}

interface Particle {
  x: number; y: number; speed: number; size: number; opacity: number;
}

// ═══════════════════════════════════════════════════════
// CONSTANTS — Tuned for Realism
// ═══════════════════════════════════════════════════════
const TILE_SIZE = 48;
const MAP_WIDTH = 50;
const MAP_HEIGHT = 36;

// Player physics
const MAX_WALK_SPEED = 1.8;
const MAX_RUN_SPEED = 3.2;
const PLAYER_ACCEL = 0.12;
const DECEL_DAMPING = 0.92;
const TURN_LERP = 0.15;
const INTERACTION_DISTANCE = 85;

// Camera
const CAM_LERP = 0.06;
const CAM_DEADZONE = 60;

// Room ambient colors
const ROOM_AMBIENTS: Record<string, { color: string; alpha: number }> = {
  'RÖNESANS SALONU': { color: '255, 230, 180', alpha: 0.04 },
  'BAROK GALERİSİ': { color: '240, 200, 140', alpha: 0.05 },
  'İZLENİMCİLİK SALONU': { color: '200, 220, 255', alpha: 0.04 },
  'HEYKEL SALONU': { color: '245, 245, 250', alpha: 0.03 },
  'ANTİK ESERLER (ANA HOL)': { color: '230, 210, 170', alpha: 0.04 },
  'TARİHİ SİLAHLAR': { color: '200, 190, 170', alpha: 0.05 },
  'DÖNEM KIYAFETLERİ': { color: '220, 200, 180', alpha: 0.04 },
  'MODERN SANAT GALERİSİ': { color: '240, 240, 245', alpha: 0.03 },
  'ÇAĞDAŞ SANAT GALERİSİ': { color: '230, 235, 250', alpha: 0.03 },
  'GİRİŞ HOLÜ': { color: '250, 245, 235', alpha: 0.03 },
};

const COLORS = {
  floorBase: '#f4f1ea', floorWood: '#e4d5b7',
  wall: '#f4f1ea', wallShadow: '#e0dacd',
  frame: '#1a1816', frameGold: '#d4af37',
  door: '#d4c4a8', bench: '#d4c4a8',
  plant: '#314a2f', statue: '#ffffff', statueShadow: '#e6e6e6',
};

const floorPatternCache = new Map<string, CanvasPattern>();

const NPCS_SPEECHES = [
  "Işık kullanımı çok dramatik.", "Rönesans'ın en iyi örneklerinden.",
  "Bu fırça darbeleri çok cesur!", "Kompozisyon harika.",
  "Renklerin uyumu büyüleyici.", "Detaylar inanılmaz...",
  "Eserde derin bir hüzün var.", "Sanatçının ruh halini yansıtıyor.",
  "Başyapıt kelimesinin tam karşılığı.", "Dokular çok gerçekçi hissettiriyor.",
  "Bu renk geçişleri muhteşem.", "Fırça darbeleri çok canlı.",
  "Işık-gölge oyunu harika.", "Perspektif kusursuz.",
  "Figürler çok ifade edici.", "Sanki canlanacak gibi...",
  "Bu eseri daha önce hiç görmemiştim!", "Gerçekten etkileyici bir çalışma.",
  "Sanatçının dehası her detayda belli.", "Bu tablo bana huzur veriyor."
];

const NPC_PLAYER_DIALOGUES = [
  "Merhaba! Bu eseri nasıl buldunuz?", "Sizce de harika değil mi?",
  "Bu tablo hakkında ne düşünüyorsunuz?", "Hangi eser daha çok ilginizi çekti?",
  "Müze çok güzel değil mi?", "Sanat sizi ne hissettiriyor?",
  "Bu eserin hikayesini biliyor musunuz?", "Sık sık buraya geliyor musunuz?"
];

// NPC appearance presets
const NPC_PRESETS = [
  { type: 'visitor', skin: '#f0c8a0', hair: '#4a3015', shirt: '#8b4530', pants: '#3d2817' },
  { type: 'guide', skin: '#d4b483', hair: '#1a0f00', shirt: '#1e3a5f', pants: '#0f2538' },
  { type: 'scholar', skin: '#e8c4a0', hair: '#2c1810', shirt: '#4a3a5c', pants: '#2a2040' },
  { type: 'visitor', skin: '#c8a888', hair: '#0a0800', shirt: '#5c3a2a', pants: '#2a1a10' },
  { type: 'photographer', skin: '#f0d0b0', hair: '#6a4020', shirt: '#3a3a3a', pants: '#1a1a1a' },
  { type: 'scholar', skin: '#e0b890', hair: '#1a1008', shirt: '#2c5a4a', pants: '#1a3a2a' },
  { type: 'visitor', skin: '#d8b898', hair: '#3a2010', shirt: '#6a3040', pants: '#3a1a20' },
  { type: 'photographer', skin: '#e8c8a8', hair: '#2a1a0a', shirt: '#2a2a2a', pants: '#1a1a1a' },
];

// ═══════════════════════════════════════════════════════
// FLOOR PATTERNS
// ═══════════════════════════════════════════════════════
const createFloorPattern = (ctx: CanvasRenderingContext2D, type: string): CanvasPattern | null => {
  if (floorPatternCache.has(type)) return floorPatternCache.get(type)!;
  const canvas = document.createElement('canvas');
  canvas.width = TILE_SIZE; canvas.height = TILE_SIZE;
  const c = canvas.getContext('2d');
  if (!c) return null;
  if (type === 'marble') {
    c.fillStyle = '#f5f0e6';
    c.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
    c.strokeStyle = 'rgba(180, 175, 165, 0.25)';
    c.lineWidth = 0.5;
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      const sx = Math.random() * TILE_SIZE, sy = Math.random() * TILE_SIZE;
      c.moveTo(sx, sy);
      for (let j = 0; j < 3; j++) c.lineTo(sx + (Math.random() - 0.5) * 30, sy + (Math.random() - 0.5) * 30);
      c.stroke();
    }
    // No grid border — seamless tiles
  }
  const pattern = c.createPattern(canvas, 'repeat');
  if (pattern) floorPatternCache.set(type, pattern);
  return pattern;
};

// ═══════════════════════════════════════════════════════
// AUDIO SYSTEM — Web Audio API
// ═══════════════════════════════════════════════════════
class MuseumAudioSystem {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientSource: AudioBufferSourceNode | null = null;
  private initialized = false;
  private footstepTimer = 0;

  init() {
    if (this.initialized) return;
    try {
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.3;
      this.masterGain.connect(this.ctx.destination);
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0;
      this.ambientGain.connect(this.masterGain);
      this.startAmbient();
      this.initialized = true;
      // Fade in ambient
      this.ambientGain.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 2);
    } catch { /* Audio not available */ }
  }

  private startAmbient() {
    if (!this.ctx || !this.ambientGain) return;
    const bufferSize = this.ctx.sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Brown noise — more natural room tone
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + (0.02 * white)) / 1.02;
      data[i] = lastOut * 3.5;
    }
    this.ambientSource = this.ctx.createBufferSource();
    this.ambientSource.buffer = buffer;
    this.ambientSource.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;
    filter.Q.value = 0.5;
    this.ambientSource.connect(filter);
    filter.connect(this.ambientGain);
    this.ambientSource.start();
  }

  playFootstep(speed: number) {
    if (!this.ctx || !this.masterGain || !this.initialized) return;
    const interval = Math.max(8, 30 - speed * 10);
    this.footstepTimer++;
    if (this.footstepTimer < interval) return;
    this.footstepTimer = 0;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 80 + Math.random() * 40;
    gain.gain.value = 0.04 + Math.random() * 0.02;
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  }

  playProximityChime() {
    if (!this.ctx || !this.masterGain || !this.initialized) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 800;
    osc.frequency.exponentialRampToValueAtTime(600, (this.ctx.currentTime || 0) + 0.3);
    gain.gain.value = 0.03;
    gain.gain.exponentialRampToValueAtTime(0.001, (this.ctx.currentTime || 0) + 0.4);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    osc.stop((this.ctx.currentTime || 0) + 0.4);
  }

  resetFootstepTimer() { this.footstepTimer = 0; }
}

// ═══════════════════════════════════════════════════════
// ASSET LOADING — Retry + Fallback
// ═══════════════════════════════════════════════════════
const loadImageWithRetry = (url: string, retries = 3, delay = 500): Promise<HTMLImageElement | null> => {
  return new Promise((resolve) => {
    const attempt = (remaining: number) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => {
        if (remaining > 0) {
          setTimeout(() => attempt(remaining - 1), delay * (4 - remaining));
        } else {
          resolve(null);
        }
      };
      img.src = url;
    };
    attempt(retries);
  });
};

// ═══════════════════════════════════════════════════════
// ARTWORKS DATA
// ═══════════════════════════════════════════════════════
const artworksData: Artwork[] = [
  { id: 1, x: 4, y: 4, room: 'RÖNESANS SALONU', title: 'Mona Lisa', artist: 'Leonardo da Vinci', year: '1503', technique: 'Yağlıboya', size: '77×53 cm', location: 'Louvre Müzesi', desc: 'Dünyanın en ünlü eseri. Gizemli gülümsemesiyle yüzyıllardır insanları büyüleyen bu portre, İtalyan Rönesansı\'nın zirvesini temsil eder.', bio: 'Leonardo da Vinci; ressam, heykeltıraş, mimar ve mucit olarak tarihin en yönlü dehalarından biridir.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg/400px-Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg' },
  { id: 2, x: 11, y: 4, room: 'RÖNESANS SALONU', title: "Adem'in Yaratılışı", artist: 'Michelangelo', year: '1512', technique: 'Fresk', size: '280×570 cm', location: 'Sistine Şapeli', desc: "Tanrı'nın Adem'e hayat verdiği bu dev fresk, insanlığın yaratılış anını olağanüstü bir güçle tasvir eder.", bio: 'Michelangelo; ressam, heykeltıraş ve şair olarak Rönesans döneminin en büyük sanatçılarından biridir.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Creation_of_Adam_%28cropped%29.jpg/400px-Creation_of_Adam_%28cropped%29.jpg' },
  { id: 3, x: 4, y: 9, room: 'RÖNESANS SALONU', title: 'Atina Okulu', artist: 'Raphael', year: '1511', technique: 'Fresk', size: '500×770 cm', location: 'Vatikan', desc: 'Platon ve Aristoteles başta olmak üzere antik Yunan filozoflarının bir araya geldiği bu eser, bilginin zaferini simgeler.', bio: "Raphael, kısa yaşamına rağmen Rönesans'ın en zarif ve armoni dolu eserlerini üretmiştir.", image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Sanzio_01.jpg/400px-Sanzio_01.jpg' },
  { id: 4, x: 18, y: 4, room: 'BAROK GALERİSİ', title: 'İnci Küpeli Kız', artist: 'Johannes Vermeer', year: '1665', technique: 'Yağlıboya', size: '44×39 cm', location: 'Mauritshuis', desc: "Gizemli bakışlı bu portre, 'Hollanda'nın Mona Lisa'sı' olarak anılır. Kızın kimliği hâlâ bilinmemektedir.", bio: 'Vermeer, günlük yaşamı ışık ve renkle ustaca harmanlayarak ölümsüz tablolar yaratan Barok dönemin ustasıdır.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/1665_Girl_with_a_Pearl_Earring.jpg/400px-1665_Girl_with_a_Pearl_Earring.jpg' },
  { id: 5, x: 25, y: 4, room: 'BAROK GALERİSİ', title: 'Gece Devriyesi', artist: 'Rembrandt', year: '1642', technique: 'Yağlıboya', size: '363×437 cm', location: 'Rijksmuseum', desc: 'Amsterdam milis grubunu gösteren bu dev tablo, dinamik kompozisyonu ve çarpıcı ışık kullanımıyla Barok sanatın zirvesidir.', bio: "Rembrandt, ışık ve gölge ustası olarak Hollanda'nın en önemli ressamı kabul edilir.", image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/The_Night_Watch_-_HD.jpg/400px-The_Night_Watch_-_HD.jpg' },
  { id: 6, x: 18, y: 9, room: 'BAROK GALERİSİ', title: 'Süt Döken Kadın', artist: 'Johannes Vermeer', year: '1658', technique: 'Yağlıboya', size: '45×41 cm', location: 'Rijksmuseum', desc: "Sıradan bir mutfak sahnesi; Vermeer'in elinde alçakgönüllülüğü yücelten bir şiire dönüşür.", bio: 'Vermeer, günlük yaşamın saklı güzelliğini yakalamadaki dehası ile tanınır.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/20/Johannes_Vermeer_-_Het_melkmeisje_-_Google_Art_Project.jpg/400px-Johannes_Vermeer_-_Het_melkmeisje_-_Google_Art_Project.jpg' },
  { id: 7, x: 32, y: 4, room: 'İZLENİMCİLİK SALONU', title: 'İzlenim, Gün Doğumu', artist: 'Claude Monet', year: '1872', technique: 'Yağlıboya', size: '48×63 cm', location: 'Musée Marmottan', desc: "Bir eleştirmenin bu tabloya 'sadece bir izlenim' demesi, yeni bir sanat akımının doğuşunu müjdeledi: İzlenimcilik.", bio: "Monet, ışığı fotoğraf gibi yakalamak yerine gözün algısını tuvale aktararak sanat tarihini değiştirdi.", image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Monet_-_Impression%2C_Sunrise.jpg/400px-Monet_-_Impression%2C_Sunrise.jpg' },
  { id: 8, x: 39, y: 4, room: 'İZLENİMCİLİK SALONU', title: 'Yıldızlı Gece', artist: 'Vincent van Gogh', year: '1889', technique: 'Yağlıboya', size: '73×92 cm', location: 'MoMA', desc: "Van Gogh'un Saint-Paul-de-Mausole akıl sağlığı tesisinden gördüğü gece manzarası, ruhun sonsuzlukla karşılaşmasını anlatır.", bio: "Van Gogh yaşadığında yalnızca bir tablo sattı; ölümünden sonra dünyanın en sevilen sanatçılarından biri oldu.", image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/400px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg' },
  { id: 15, x: 32, y: 18, room: 'HEYKEL SALONU', title: 'Davut', artist: 'Michelangelo', year: '1504', technique: 'Mermer', size: '517 cm', location: 'Floransa Güzel Sanatlar Akademisi', desc: "Golyat'a meydan okuyan Davut'un heykelsi; cesaret, güzellik ve insan idealinin mükemmel yansımasıdır.", bio: "Michelangelo bu heykeli 26 yaşında tamamladı; Floransa'nın simgesi oldu.", image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/Michelangelo_David_-_3.jpg/400px-Michelangelo_David_-_3.jpg' },
  { id: 16, x: 39, y: 18, room: 'HEYKEL SALONU', title: 'Düşünen Adam', artist: 'Auguste Rodin', year: '1902', technique: 'Bronz', size: '180 cm', location: 'Musée Rodin, Paris', desc: "Başlangıçta Dante'nin 'İlahi Komedya'sını tasarlayan Rodin, bu figürü tüm insanlığın düşüncesinin simgesi olarak sundu.", bio: "Rodin, akademik geleneği kıran cesur yorumlarıyla modern heykelin öncüsü sayılır.", image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/The_Thinker_Rodin.jpg/400px-The_Thinker_Rodin.jpg' },
  { id: 17, x: 10, y: 14, room: 'ANTİK ESERLER (ANA HOL)', title: 'Nefertiti Büstü', artist: 'Thutmose', year: 'MÖ 1345', technique: 'Kireçtaşı', size: '50 cm', location: 'Neues Museum, Berlin', desc: "MÖ 14. yüzyıla ait bu büst, 'Güzel Gelen' anlamındaki Nefertiti'nin çarpıcı yüz hatlarını ölümsüzleştirir.", bio: "3300 yıllık bu eser 1912'de Amarna'da keşfedildi; bugün dünyanın en tanınan antik sanat yapıtıdır.", image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Nofretete_Neues_Museum.jpg/400px-Nofretete_Neues_Museum.jpg', displayType: 'case' },
  { id: 18, x: 24, y: 14, room: 'ANTİK ESERLER (ANA HOL)', title: 'Tutankhamun Maskesi', artist: 'Antik Mısır Ustaları', year: 'MÖ 1323', technique: '11 kg Saf Altın', size: '54 cm', location: 'Kahire Müzesi', desc: "11 kg saf altından yapılan bu ölüm maskesi, genç firavun Tutankhamun'un ahirete geçişindeki yüzüydü.", bio: "Howard Carter 1922'de mezarı keşfettiğinde içinde 5000'den fazla hazine bulundu.", image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Tutankhamun_mask.jpg/400px-Tutankhamun_mask.jpg', displayType: 'case' },
  { id: 19, x: 38, y: 14, room: 'ANTİK ESERLER (ANA HOL)', title: 'Rosetta Taşı', artist: 'Antik Mısır', year: 'MÖ 196', technique: 'Granodiyorit', size: '112×76 cm', location: 'British Museum, Londra', desc: "Aynı kararname üç dilde yazılıydı: Hiyeroglif, Demotik ve Eski Yunanca. Bu taş, hiyerogliflerin çözümünü sağladı.", bio: "1799'da Napolyon'un Mısır seferi sırasında bulunan bu taş, tarihsel dil biliminin kaderini değiştirdi.", image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Rosetta_Stone.JPG/400px-Rosetta_Stone.JPG', displayType: 'case' },
  { id: 20, x: 5, y: 29, room: 'TARİHİ SİLAHLAR', title: 'Osmanlı Yatağan Kılıcı', artist: 'Bilinmeyen Demirci', year: '18. Yüzyıl', technique: 'Çelik, Altın Kakma', size: '75 cm', location: 'Topkapı Sarayı Müzesi', desc: 'İçe kıvrık eğri ağzı ve fildişi kabzasıyla yeniçerilerin el silahlarının başıydı; yakın dövüşte rakipsizdi.', bio: 'Osmanlı silah ustaları, kılıcın hem işlevsel hem de sanat eseri olmasına özen gösterirdi.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/Yatagan_met_36.25.1281.jpg/400px-Yatagan_met_36.25.1281.jpg', displayType: 'case' },
  { id: 21, x: 10, y: 29, room: 'TARİHİ SİLAHLAR', title: 'Roma Gladius Kılıcı', artist: 'Roma İmparatorluğu', year: 'MS 1. Yüzyıl', technique: 'Demir, Bronz', size: '60 cm', location: 'Museo Nazionale Romano', desc: "Roma lejyonunun ana savaş silahı olan Gladius, kısa ve çift kenarlı yapısıyla sıkışık savaş düzeninde ölümcüldü.", bio: 'Roma ordusu bu kılıçla üç kıtada 500 yıllık bir imparatorluk kurdu.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Roman_gladius_-_Museo_Nazionale_Romano_%28Rome%29.jpg/400px-Roman_gladius_-_Museo_Nazionale_Romano_%28Rome%29.jpg', displayType: 'case' },
  { id: 22, x: 7, y: 32, room: 'TARİHİ SİLAHLAR', title: 'Şövalye Milano Zırhı', artist: 'Milano Ustası', year: '15. Yüzyıl', technique: 'Çelik Plaka, Zımba', size: 'Bedene Göre', location: 'Metropolitan Müzesi, NYC', desc: 'Tüm vücudu kaplayan bu tam plaka zırh, 15. yy Milano ustalarının doruk noktasını simgeler; saatte 5 km hız sağlardı.', bio: 'Milano zırhı o dönem Avrupası için lüks teknolojinin zirvesiydi; bir seti bugünkü değeriyle milyonlara satılırdı.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/2010_0924_MetArms_0558.jpg/400px-2010_0924_MetArms_0558.jpg', displayType: 'case' },
  { id: 23, x: 33, y: 29, room: 'DÖNEM KIYAFETLERİ', title: 'Kraliçe Victoria Portresi', artist: 'İngiltere Saray Atölyesi', year: '1850', technique: 'İpek, Dantel, Kadife', size: 'Gerçek Boyut', location: 'Victoria & Albert Müzesi', desc: 'Viktorya dönemi (1837-1901) kadın modası; geniş etek, dar bel ve kadife korseyle tanımlanan sosyal statünün simgesiydi.', bio: 'Kraliçe Victoria 63 yıl tahtta kaldı; giyim tarzı tüm Avrupa aristokrasisini etkiledi.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Queen_victoria_1859.jpg/400px-Queen_victoria_1859.jpg', displayType: 'case' },
  { id: 24, x: 38, y: 29, room: 'DÖNEM KIYAFETLERİ', title: 'Kanuni Dönemi Kaftanı', artist: 'Topkapı Saray Terzileri', year: '16. Yüzyıl', technique: 'Kemha İpek, Altın Sırma', size: 'Gerçek Boyut', location: 'Topkapı Sarayı Müzesi', desc: 'Çift başlı kartal ve çiçek motifleriyle bezeli bu kemha kaftan, Kanuni Sultan Süleyman döneminin ihtişamını yansıtır.', bio: 'Her yaşayan padişaha 200-300 arasında kaftan dikilir; bunlar statü değil sanat eseriydi.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Kaftan_of_sultan_Suleiman_the_Magnificent.jpg/400px-Kaftan_of_sultan_Suleiman_the_Magnificent.jpg', displayType: 'case' },
  { id: 25, x: 35, y: 32, room: 'DÖNEM KIYAFETLERİ', title: 'Edo Dönemi Samuray Zırhı', artist: 'Japon Usta Zanaatçılar', year: 'Edo Dönemi (1603-1868)', technique: 'Deri, Demir Lameller, İpek', size: 'Gerçek Boyut', location: 'Tokyo Ulusal Müzesi', desc: "'Ō-yoroi' stili samuray zırhı, asırlık laka ve dokuma ustalığını birleştirerek savaşçıya hem koruma hem kimlik kazandırır.", bio: 'Bir zırhın yapımı yıllarca sürebilirdi; kuşaktan kuşağa aktarılan bu eserler aile mirasının simgesiydi.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/AmerikaMNG_Samurai_Armor.jpg/400px-AmerikaMNG_Samurai_Armor.jpg', displayType: 'case' },
  { id: 26, x: 6, y: 14, room: 'ANTİK ESERLER (ANA HOL)', title: 'Nessos Amforası', artist: 'Nessos Ressamı', year: 'MÖ 620', technique: 'Siyah Figür Seramik', size: '122 cm', location: 'Atina Ulusal Arkeoloji Müzesi', desc: "Bu dev boyun-amfora, Herakles'in Nessos'u öldürmesini betimler; Yunan mitolojisinin bilinen en eski görsel anlatılarından biridir.", bio: 'Siyah figür tekniği; kil yüzeye ayrıntılı çizgiler kazınarak yapılırdı ve kimlik tanımayı zorlaştırırdı.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/NAMA_Amphora_of_Nessus.jpg/400px-NAMA_Amphora_of_Nessus.jpg', displayType: 'case' },
  { id: 27, x: 42, y: 14, room: 'ANTİK ESERLER (ANA HOL)', title: 'Tutankhamun Ushabti', artist: 'Antik Mısır Ustaları', year: 'MÖ 1330', technique: 'Fayans, Altın Yaprak', size: '30 cm', location: 'Kahire Müzesi', desc: "Ölüler diyarında hizmet etmesi için firavunun mezarına konulan bu figürler, 'Ushabti' (cevap veren) adıyla bilinir.", bio: 'Tutankhamun mezarında 413 adet ushabti bulundu; her biri ahiretteki bir hizmetkâr figürünü temsil eder.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Tutankhamun_shabti.jpg/400px-Tutankhamun_shabti.jpg', displayType: 'case' }
];

// ═══════════════════════════════════════════════════════
// A* PATHFINDING
// ═══════════════════════════════════════════════════════
interface PathNode {
  x: number; y: number; g: number; h: number; f: number; parent: PathNode | null;
}

const findPath = (start: {x: number; y: number}, target: {x: number; y: number}, grid: number[][]) => {
  const openList: PathNode[] = [];
  const closedList: Set<string> = new Set();
  const startNode: PathNode = { x: start.x, y: start.y, g: 0, h: Math.abs(start.x - target.x) + Math.abs(start.y - target.y), f: 0, parent: null };
  startNode.f = startNode.g + startNode.h;
  openList.push(startNode);
  let iterations = 0;
  while (openList.length > 0 && iterations < 2000) {
    iterations++;
    openList.sort((a, b) => a.f - b.f);
    const current = openList.shift()!;
    if (current.x === target.x && current.y === target.y) {
      const path: {x: number; y: number}[] = [];
      let temp: PathNode | null = current;
      while (temp) { path.push({x: temp.x, y: temp.y}); temp = temp.parent; }
      return path.reverse();
    }
    closedList.add(`${current.x},${current.y}`);
    const neighbors = [
      {x: current.x, y: current.y - 1}, {x: current.x, y: current.y + 1},
      {x: current.x - 1, y: current.y}, {x: current.x + 1, y: current.y}
    ];
    for (const neighbor of neighbors) {
      if (neighbor.x < 0 || neighbor.x >= MAP_WIDTH || neighbor.y < 0 || neighbor.y >= MAP_HEIGHT) continue;
      if (grid[neighbor.y][neighbor.x] === 1 || closedList.has(`${neighbor.x},${neighbor.y}`)) continue;
      const gScore = current.g + 1;
      let neighborNode = openList.find(n => n.x === neighbor.x && n.y === neighbor.y);
      if (!neighborNode) {
        neighborNode = { x: neighbor.x, y: neighbor.y, g: gScore, h: Math.abs(neighbor.x - target.x) + Math.abs(neighbor.y - target.y), f: 0, parent: current };
        neighborNode.f = neighborNode.g + neighborNode.h;
        openList.push(neighborNode);
      } else if (gScore < neighborNode.g) {
        neighborNode.g = gScore;
        neighborNode.f = neighborNode.g + neighborNode.h;
        neighborNode.parent = current;
      }
    }
  }
  return null;
};

// ═══════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════
export default function MuseumPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const minimapRef = useRef<HTMLCanvasElement>(null);
  const minimapBgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const requestRef = useRef<number | null>(null);
  const loadedImagesRef = useRef<Record<number, HTMLImageElement | null>>({});
  const keysRef = useRef<Record<string, boolean>>({});
  const audioRef = useRef<MuseumAudioSystem>(new MuseumAudioSystem());
  const audioInitialized = useRef(false);
  const prevNearArtworkRef = useRef<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadingPercent, setLoadingPercent] = useState(0);
  const [gameState, setGameState] = useState<"charSelect" | "playing">("charSelect");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [viewedArtworks, setViewedArtworks] = useState<Set<number>>(new Set());
  const [activeArtwork, setActiveArtwork] = useState<Artwork | null>(null);
  const [isEncyclopediaOpen, setIsEncyclopediaOpen] = useState(false);
  const [isMapExpanded, setIsMapExpanded] = useState(false);
  const [roomName, setRoomName] = useState("GİRİŞ HOLÜ");
  const [timeSpent, setTimeSpent] = useState("00:00");
  const [nearArtwork, setNearArtwork] = useState<Artwork | null>(null);
  const [showControls, setShowControls] = useState(false);
  const [artworkPanelOpen, setArtworkPanelOpen] = useState(false);

  const playerRef = useRef({
    x: 22 * TILE_SIZE, y: 15 * TILE_SIZE,
    targetX: null as number | null, targetY: null as number | null,
    moving: false,
    direction: "down" as "up" | "down" | "left" | "right",
    targetDirection: "down" as "up" | "down" | "left" | "right",
    frame: 0, path: [] as {x: number; y: number}[],
    vx: 0, vy: 0,
    maxSpeed: MAX_WALK_SPEED,
  });

  const cameraRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, zoom: 1.0, targetZoom: 1.0 });
  const mapRef = useRef<number[][]>([]);
  const decorationsRef = useRef<Decoration[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const npcsRef = useRef<NPC[]>([]);
  const startTimeRef = useRef<number>(0);
  const artworkApproachRef = useRef(0); // 0-1 approach intensity
  const frameCountRef = useRef(0);

  // Initialize audio on first interaction
  const initAudio = useCallback(() => {
    if (!audioInitialized.current) {
      audioRef.current.init();
      audioInitialized.current = true;
    }
  }, []);

  useEffect(() => {
    initGameData();
    loadImages();
    const kd = (e: KeyboardEvent) => { keysRef.current[e.key.toLowerCase()] = true; initAudio(); if (e.key.toLowerCase() === "m") setIsMapExpanded(p => !p); };
    const ku = (e: KeyboardEvent) => { keysRef.current[e.key.toLowerCase()] = false; };
    const rs = () => { if (canvasRef.current) { canvasRef.current.width = window.innerWidth; canvasRef.current.height = window.innerHeight; } };
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    window.addEventListener("resize", rs);
    return () => { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); window.removeEventListener("resize", rs); if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, []);

  const initGameData = () => {
    const gameMap: number[][] = [];
    for (let y = 0; y < MAP_HEIGHT; y++) {
      const row = [];
      for (let x = 0; x < MAP_WIDTH; x++) {
        row.push((x === 0 || x === MAP_WIDTH - 1 || y === 0 || y === MAP_HEIGHT - 1) ? 1 : 0);
      }
      gameMap.push(row);
    }
    mapRef.current = gameMap;
    const decorations: Decoration[] = [];
    const createRoom = (x: number, y: number, w: number, h: number) => {
      for (let ry = y; ry < y + h; ry++) {
        for (let rx = x; rx < x + w; rx++) {
          gameMap[ry][rx] = (ry === y || ry === y + h - 1 || rx === x || rx === x + w - 1) ? 1 : 5;
        }
      }
      const midY = y + Math.floor(h / 2);
      const midX = x + Math.floor(w / 2);
      if (x + w < MAP_WIDTH - 2) { gameMap[midY][x + w - 1] = 5; gameMap[midY + 1][x + w - 1] = 5; decorations.push({ type: 'double_door', x: x + w - 1, y: midY, rotation: 1 }); }
      if (x > 2) { gameMap[midY][x] = 5; gameMap[midY + 1][x] = 5; decorations.push({ type: 'double_door', x: x, y: midY, rotation: 1 }); }
      if (y + h < MAP_HEIGHT - 2) { gameMap[y + h - 1][midX] = 5; gameMap[y + h - 1][midX + 1] = 5; decorations.push({ type: 'double_door', x: midX, y: y + h - 1, rotation: 0 }); }
      if (y > 2) { gameMap[y][midX] = 5; gameMap[y][midX + 1] = 5; decorations.push({ type: 'double_door', x: midX, y: y, rotation: 0 }); }
    };
    createRoom(2, 2, 13, 11); createRoom(16, 2, 13, 11); createRoom(30, 2, 13, 11);
    createRoom(2, 16, 13, 11); createRoom(16, 16, 13, 11); createRoom(30, 16, 13, 11);
    createRoom(2, 26, 13, 9); createRoom(30, 26, 13, 9);
    for (let y = 13; y <= 15; y++) for (let x = 2; x < 43; x++) if (gameMap[y][x] !== 1) gameMap[y][x] = 0;
    for (let y = 25; y <= 26; y++) for (let x = 2; x < 43; x++) if (gameMap[y][x] !== 1) gameMap[y][x] = 0;
    for (let y = 16; y < MAP_HEIGHT - 1; y++) for (let x = 20; x < 24; x++) if (gameMap[y][x] !== 1) gameMap[y][x] = 0;
    decorations.push({ type: 'bench', x: 8, y: 7 }, { type: 'bench', x: 22, y: 7 }, { type: 'bench', x: 36, y: 7 });
    decorations.push({ type: 'bench', x: 8, y: 21 }, { type: 'bench', x: 22, y: 21 }, { type: 'bench', x: 36, y: 21 });
    for (let i = 2; i < 42; i++) if (i < 20 || i > 23) { decorations.push({ type: 'stanchion', x: i, y: 13, rope: 'right' }, { type: 'stanchion', x: i, y: 15, rope: 'right' }); }
    decorations.push({ type: 'plant', x: 19, y: 17 }, { type: 'plant', x: 24, y: 17 });
    decorations.push({ type: 'statue', x: 7, y: 4, style: 'david' }, { type: 'statue', x: 35, y: 18, style: 'thinker' }, { type: 'statue', x: 21, y: 24, style: 'bust' });
    decorationsRef.current = decorations;
    artworksData.forEach(art => { if (art.displayType !== 'case') gameMap[art.y][art.x] = 2; });
    const particles: Particle[] = [];
    for (let i = 0; i < 60; i++) particles.push({ x: Math.random() * MAP_WIDTH * TILE_SIZE, y: Math.random() * MAP_HEIGHT * TILE_SIZE, speed: 0.03 + Math.random() * 0.06, size: 0.5 + Math.random() * 1, opacity: Math.random() * 0.08 });
    particlesRef.current = particles;

    // 8 NPCs with varied appearances
    const npcSpawns = [
      { x: 9, y: 6 }, { x: 21, y: 14 }, { x: 22, y: 20 }, { x: 35, y: 6 },
      { x: 8, y: 20 }, { x: 36, y: 20 }, { x: 7, y: 30 }, { x: 35, y: 30 }
    ];
    npcsRef.current = npcSpawns.map((sp, i) => {
      const preset = NPC_PRESETS[i % NPC_PRESETS.length];
      return {
        x: sp.x * TILE_SIZE, y: sp.y * TILE_SIZE, dir: 'down', type: preset.type,
        frame: 0, moving: false, timer: 0, state: 'idle' as const, stateTimer: Math.random() * 120,
        speed: 0.25 + Math.random() * 0.15, targetX: 0, targetY: 0,
        path: [], pathIndex: 0, idleSwayOffset: Math.random() * Math.PI * 2,
        skinColor: preset.skin, hairColor: preset.hair,
        shirtColor: preset.shirt, pantsColor: preset.pants,
      };
    });
  };

  // Asset loading with retry and fallback
  const loadImages = async () => {
    let loaded = 0;
    const total = artworksData.length;
    const promises = artworksData.map(async (art) => {
      const img = await loadImageWithRetry(art.image);
      loadedImagesRef.current[art.id] = img;
      loaded++;
      setLoadingPercent((loaded / total) * 100);
    });
    await Promise.all(promises);
    setLoading(false);
  };

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    initAudio();
    if (gameState !== "playing" || activeArtwork || isEncyclopediaOpen || isMapExpanded) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clickX = e.clientX - rect.left, clickY = e.clientY - rect.top;
    const cam = cameraRef.current;
    const worldX = clickX / cam.zoom + cam.x, worldY = clickY / cam.zoom + cam.y;
    const startTX = Math.floor(playerRef.current.x / TILE_SIZE), startTY = Math.floor(playerRef.current.y / TILE_SIZE);
    const targetTX = Math.floor(worldX / TILE_SIZE), targetTY = Math.floor(worldY / TILE_SIZE);
    if (targetTX < 0 || targetTX >= MAP_WIDTH || targetTY < 0 || targetTY >= MAP_HEIGHT) return;
    if (mapRef.current[targetTY]?.[targetTX] === 1) return;
    const path = findPath({x: startTX, y: startTY}, {x: targetTX, y: targetTY}, mapRef.current);
    if (path && path.length > 1) {
      playerRef.current.path = path.slice(1);
      playerRef.current.targetX = playerRef.current.path[0].x * TILE_SIZE + TILE_SIZE / 2;
      playerRef.current.targetY = playerRef.current.path[0].y * TILE_SIZE + TILE_SIZE / 2;
      playerRef.current.moving = true;
    }
  };

  const checkWall = (nx: number, ny: number) => {
    const hw = 4, fy = ny + 16;
    const corners = [[nx - hw, fy - 4], [nx + hw, fy - 4], [nx - hw, fy + 2], [nx + hw, fy + 2]];
    for (const [cx, cy] of corners) {
      const tx = Math.floor(cx / TILE_SIZE), ty = Math.floor(cy / TILE_SIZE);
      if (tx < 0 || tx >= MAP_WIDTH || ty < 0 || ty >= MAP_HEIGHT || mapRef.current[ty][tx] === 1) return true;
    }
    return false;
  };

  // ═══════════════════════════════════════════════════════
  // UPDATE — Physics-based movement, smooth camera, NPC FSM
  // ═══════════════════════════════════════════════════════
  const update = () => {
    if (gameState !== "playing" || activeArtwork || isEncyclopediaOpen || isMapExpanded) return;
    const p = playerRef.current;
    frameCountRef.current++;

    // --- PLAYER MOVEMENT (Physics-based) ---
    if (p.targetX !== null && p.targetY !== null) {
      p.maxSpeed = MAX_RUN_SPEED;
    } else {
      p.maxSpeed = MAX_WALK_SPEED;
    }

    let ax = 0, ay = 0;
    if (keysRef.current["w"] || keysRef.current["arrowup"]) { ay = -PLAYER_ACCEL; p.targetDirection = "up"; }
    else if (keysRef.current["s"] || keysRef.current["arrowdown"]) { ay = PLAYER_ACCEL; p.targetDirection = "down"; }
    if (keysRef.current["a"] || keysRef.current["arrowleft"]) { ax = -PLAYER_ACCEL; p.targetDirection = "left"; }
    else if (keysRef.current["d"] || keysRef.current["arrowright"]) { ax = PLAYER_ACCEL; p.targetDirection = "right"; }

    if (ax !== 0 || ay !== 0) {
      const len = Math.sqrt(ax * ax + ay * ay);
      ax = (ax / len) * PLAYER_ACCEL;
      ay = (ay / len) * PLAYER_ACCEL;
      p.targetX = null; p.targetY = null; p.path = [];
      p.vx += ax; p.vy += ay;
    }

    // Deceleration damping
    p.vx *= DECEL_DAMPING;
    p.vy *= DECEL_DAMPING;

    // Stop if very slow
    if (Math.abs(p.vx) < 0.01) p.vx = 0;
    if (Math.abs(p.vy) < 0.01) p.vy = 0;

    // Speed clamping
    const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
    if (speed > p.maxSpeed) {
      p.vx = (p.vx / speed) * p.maxSpeed;
      p.vy = (p.vy / speed) * p.maxSpeed;
    }

    // Mouse pathfinding movement
    if (p.targetX !== null && p.targetY !== null) {
      const dX = p.targetX - p.x, dY = p.targetY - p.y, dist = Math.sqrt(dX * dX + dY * dY);
      if (dist < 3) {
        p.x = p.targetX; p.y = p.targetY;
        if (p.path.length > 1) {
          p.path.shift();
          p.targetX = p.path[0].x * TILE_SIZE + TILE_SIZE / 2;
          p.targetY = p.path[0].y * TILE_SIZE + TILE_SIZE / 2;
        } else {
          p.targetX = null; p.targetY = null; p.path = []; p.moving = false;
          p.vx = 0; p.vy = 0;
        }
      } else {
        const moveX = (dX / dist) * p.maxSpeed;
        const moveY = (dY / dist) * p.maxSpeed;
        p.vx = moveX; p.vy = moveY;
        p.moving = true;
        p.targetDirection = Math.abs(moveX) > Math.abs(moveY) ? (moveX > 0 ? "right" : "left") : (moveY > 0 ? "down" : "up");
      }
    }

    p.moving = (Math.abs(p.vx) > 0.08 || Math.abs(p.vy) > 0.08);

    // Directional weight — lerp toward target direction
    if (p.moving && p.direction !== p.targetDirection) {
      // Simple direction lerp via timer
      if (frameCountRef.current % 3 === 0) {
        p.direction = p.targetDirection;
      }
    }

    // Wall collision
    if (!checkWall(p.x + p.vx, p.y)) p.x += p.vx; else p.vx = 0;
    if (!checkWall(p.x, p.y + p.vy)) p.y += p.vy; else p.vy = 0;

    // Animation frame synced with speed
    const currentSpeed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
    p.frame = p.moving ? (p.frame + 0.08 + currentSpeed * 0.08) % 4 : 0;

    // Footstep audio
    if (p.moving) {
      audioRef.current.playFootstep(currentSpeed);
    } else {
      audioRef.current.resetFootstepTimer();
    }

    // --- ARTWORK PROXIMITY ---
    let near: Artwork | null = null;
    for (const art of artworksData) {
      const dist = Math.sqrt((p.x - (art.x * TILE_SIZE + TILE_SIZE / 2)) ** 2 + (p.y - (art.y * TILE_SIZE + TILE_SIZE / 2)) ** 2);
      if (dist < INTERACTION_DISTANCE) { near = art; break; }
    }
    setNearArtwork(near);

    // Approach intensity (0 → 1)
    if (near) {
      artworkApproachRef.current = Math.min(1, artworkApproachRef.current + 0.03);
      // Proximity chime on first approach
      if (prevNearArtworkRef.current !== near.id) {
        audioRef.current.playProximityChime();
        prevNearArtworkRef.current = near.id;
      }
    } else {
      artworkApproachRef.current = Math.max(0, artworkApproachRef.current - 0.02);
      if (artworkApproachRef.current < 0.01) prevNearArtworkRef.current = null;
    }

    // E key interaction
    if (keysRef.current["e"]) {
      if (activeArtwork) { setActiveArtwork(null); setArtworkPanelOpen(false); }
      else if (near) { setActiveArtwork(near); setArtworkPanelOpen(true); setViewedArtworks(prev => new Set(prev).add(near!.id)); }
      keysRef.current["e"] = false;
    }

    // Particles
    particlesRef.current.forEach(pt => { pt.y -= pt.speed; pt.x += Math.sin(Date.now() / 1000 + pt.y) * 0.1; if (pt.y < 0) { pt.y = MAP_HEIGHT * TILE_SIZE; pt.x = Math.random() * MAP_WIDTH * TILE_SIZE; } });

    // --- NPC AI (FSM with A*) ---
    npcsRef.current.forEach((npc, npcIndex) => {
      npc.stateTimer++;
      if (npc.speechTimer && npc.speechTimer > 0) npc.speechTimer--;

      // Player proximity check
      const distToPlayer = Math.sqrt((npc.x - p.x) ** 2 + (npc.y - p.y) ** 2);
      if (distToPlayer < 60 && npc.state !== 'talking' && Math.random() < 0.008) {
        npc.state = 'talking';
        npc.stateTimer = 0;
        npc.speechText = NPC_PLAYER_DIALOGUES[Math.floor(Math.random() * NPC_PLAYER_DIALOGUES.length)];
        npc.speechTimer = 300;
        npc.dir = p.x < npc.x ? 'left' : 'right';
      }

      // NPC collision avoidance
      const avoidOtherNPCs = (newX: number, newY: number): boolean => {
        for (let j = 0; j < npcsRef.current.length; j++) {
          if (j === npcIndex) continue;
          const other = npcsRef.current[j];
          const d = Math.sqrt((newX - other.x) ** 2 + (newY - other.y) ** 2);
          if (d < 25) return true;
        }
        return false;
      };

      if (npc.state === 'idle') {
        npc.moving = false;
        npc.frame = 0;
        // Subtle body sway
        if (npc.stateTimer > 100 && Math.random() < 0.03) {
          npc.dir = ['up', 'down', 'left', 'right'][Math.floor(Math.random() * 4)];
          npc.stateTimer = 60;
        }
        if (npc.stateTimer > 150 + Math.random() * 100) {
          npc.state = Math.random() < 0.6 ? 'walking_to_artwork' : 'wandering';
          npc.stateTimer = 0;
          npc.path = [];
        }
      }
      else if (npc.state === 'wandering') {
        if (!npc.path || npc.path.length === 0) {
          const randX = 3 + Math.floor(Math.random() * (MAP_WIDTH - 6));
          const randY = 3 + Math.floor(Math.random() * (MAP_HEIGHT - 6));
          if (mapRef.current[randY]?.[randX] !== 1) {
            const startTx = Math.floor(npc.x / TILE_SIZE), startTy = Math.floor(npc.y / TILE_SIZE);
            npc.path = findPath({ x: startTx, y: startTy }, { x: randX, y: randY }, mapRef.current) || [];
            if (npc.path.length > 1) npc.path = npc.path.slice(1);
            npc.pathIndex = 0;
          }
        }
        if (npc.path && npc.path.length > 0 && npc.pathIndex !== undefined && npc.pathIndex < npc.path.length) {
          const target = npc.path[npc.pathIndex];
          const tx = target.x * TILE_SIZE + TILE_SIZE / 2, ty = target.y * TILE_SIZE + TILE_SIZE / 2;
          const dx = tx - npc.x, dy = ty - npc.y, dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 4) {
            npc.pathIndex++;
            if (npc.pathIndex >= npc.path.length) {
              npc.state = 'idle'; npc.stateTimer = 0; npc.moving = false; npc.path = [];
            }
          } else {
            const mx = (dx / dist) * npc.speed, my = (dy / dist) * npc.speed;
            const nx2 = npc.x + mx, ny2 = npc.y + my;
            if (!checkWall(nx2, ny2) && !avoidOtherNPCs(nx2, ny2)) { npc.x = nx2; npc.y = ny2; }
            else { npc.path = []; npc.state = 'idle'; npc.stateTimer = 0; }
            npc.moving = true;
            npc.dir = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 'right' : 'left') : (my > 0 ? 'down' : 'up');
            npc.frame = (npc.frame + 0.1) % 4;
          }
        } else {
          npc.state = 'idle'; npc.stateTimer = 0; npc.path = [];
        }
        if (npc.stateTimer > 500) { npc.state = 'idle'; npc.stateTimer = 0; npc.moving = false; npc.path = []; }
      }
      else if (npc.state === 'walking_to_artwork') {
        if (!npc.path || npc.path.length === 0) {
          const art = artworksData[Math.floor(Math.random() * artworksData.length)];
          npc.currentArtwork = art.id;
          const startTx = Math.floor(npc.x / TILE_SIZE), startTy = Math.floor(npc.y / TILE_SIZE);
          const artTx = Math.min(MAP_WIDTH - 2, Math.max(1, art.x + (art.y < 14 ? 0 : 0)));
          const artTy = Math.min(MAP_HEIGHT - 2, Math.max(1, art.y + 1));
          npc.path = findPath({ x: startTx, y: startTy }, { x: artTx, y: artTy }, mapRef.current) || [];
          if (npc.path.length > 1) npc.path = npc.path.slice(1);
          npc.pathIndex = 0;
        }
        if (npc.path && npc.path.length > 0 && npc.pathIndex !== undefined && npc.pathIndex < npc.path.length) {
          const target = npc.path[npc.pathIndex];
          const tx = target.x * TILE_SIZE + TILE_SIZE / 2, ty = target.y * TILE_SIZE + TILE_SIZE / 2;
          const dx = tx - npc.x, dy = ty - npc.y, dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 4) {
            npc.pathIndex++;
            if (npc.pathIndex >= npc.path.length) {
              npc.state = 'observing'; npc.stateTimer = 0; npc.moving = false;
              // Face the artwork
              const art = artworksData.find(a => a.id === npc.currentArtwork);
              if (art) { npc.dir = art.y < Math.floor(npc.y / TILE_SIZE) ? 'up' : 'down'; }
            }
          } else {
            const mx = (dx / dist) * npc.speed, my = (dy / dist) * npc.speed;
            const nx2 = npc.x + mx, ny2 = npc.y + my;
            if (!checkWall(nx2, ny2) && !avoidOtherNPCs(nx2, ny2)) { npc.x = nx2; npc.y = ny2; }
            else { npc.path = []; npc.state = 'idle'; npc.stateTimer = 0; }
            npc.moving = true;
            npc.dir = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 'right' : 'left') : (my > 0 ? 'down' : 'up');
            npc.frame = (npc.frame + 0.1) % 4;
          }
        } else {
          npc.state = 'idle'; npc.stateTimer = 0; npc.path = [];
        }
        if (npc.stateTimer > 600) { npc.state = 'idle'; npc.stateTimer = 0; npc.moving = false; npc.path = []; }
      }
      else if (npc.state === 'observing') {
        npc.moving = false; npc.frame = 0;
        // Comment while observing
        if (npc.stateTimer === 120 && Math.random() < 0.6) {
          npc.speechText = NPCS_SPEECHES[Math.floor(Math.random() * NPCS_SPEECHES.length)];
          npc.speechTimer = 240;
        }
        if (npc.stateTimer > 180 + Math.random() * 420) {
          if (npc.currentArtwork) {
            const art = artworksData.find(a => a.id === npc.currentArtwork);
            if (art && Math.random() < 0.5) {
              npc.speechText = `"${art.title}" gerçekten muhteşem!`;
              npc.speechTimer = 240;
            }
          }
          npc.state = 'idle'; npc.stateTimer = 0; npc.path = [];
        }
      }
      else if (npc.state === 'talking') {
        npc.moving = false; npc.frame = 0;
        if (npc.stateTimer > 180 + Math.random() * 120) { npc.state = 'idle'; npc.stateTimer = 0; }
      }
    });

    // --- SMOOTH CAMERA (dead-zone with lerp) ---
    if (canvasRef.current) {
      const cw = canvasRef.current.width, ch = canvasRef.current.height;
      const cam = cameraRef.current;

      // Target camera center on player
      cam.targetX = p.x - cw / (2 * cam.zoom);
      cam.targetY = p.y - ch / (2 * cam.zoom);

      // Clamp
      cam.targetX = Math.max(0, Math.min(MAP_WIDTH * TILE_SIZE - cw / cam.zoom, cam.targetX));
      cam.targetY = Math.max(0, Math.min(MAP_HEIGHT * TILE_SIZE - ch / cam.zoom, cam.targetY));

      // Dead zone: only move camera if delta exceeds threshold
      const dx = cam.targetX - cam.x, dy = cam.targetY - cam.y;
      const deadDist = Math.sqrt(dx * dx + dy * dy);
      if (deadDist > CAM_DEADZONE / cam.zoom) {
        cam.x += dx * CAM_LERP;
        cam.y += dy * CAM_LERP;
      } else if (deadDist > 1) {
        cam.x += dx * 0.03;
        cam.y += dy * 0.03;
      }

      // Speed-based subtle zoom
      cam.targetZoom = 1.0 - currentSpeed * 0.01;
      if (artworkApproachRef.current > 0.1) {
        cam.targetZoom = 1.0 + artworkApproachRef.current * 0.08;
      }
      cam.targetZoom = Math.max(0.96, Math.min(1.1, cam.targetZoom));
      cam.zoom += (cam.targetZoom - cam.zoom) * 0.03;
    }

    // Room detection
    const tx = Math.floor(p.x / TILE_SIZE), ty = Math.floor(p.y / TILE_SIZE);
    let rN = "GİRİŞ HOLÜ";
    if (tx >= 2 && tx <= 13 && ty >= 2 && ty <= 11) rN = 'RÖNESANS SALONU';
    else if (tx >= 16 && tx <= 27 && ty >= 2 && ty <= 11) rN = 'BAROK GALERİSİ';
    else if (tx >= 30 && tx <= 41 && ty >= 2 && ty <= 11) rN = 'İZLENİMCİLİK SALONU';
    else if (tx >= 2 && tx <= 14 && ty >= 16 && ty <= 25) rN = 'MODERN SANAT GALERİSİ';
    else if (tx >= 16 && tx <= 27 && ty >= 16 && ty <= 25) rN = 'ÇAĞDAŞ SANAT GALERİSİ';
    else if (tx >= 30 && tx <= 41 && ty >= 16 && ty <= 25) rN = 'HEYKEL SALONU';
    else if (tx >= 2 && tx <= 14 && ty >= 26 && ty <= 34) rN = 'TARİHİ SİLAHLAR';
    else if (tx >= 30 && tx <= 42 && ty >= 26 && ty <= 34) rN = 'DÖNEM KIYAFETLERİ';
    setRoomName(rN);
    const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
    setTimeSpent(`${Math.floor(elapsed / 60).toString().padStart(2, "0")}:${(elapsed % 60).toString().padStart(2, "0")}`);
  };

  // ═══════════════════════════════════════════════════════
  // DRAW — Enhanced rendering with lighting & spotlights
  // ═══════════════════════════════════════════════════════
  const draw = () => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx || !canvasRef.current) return;
    const cw = canvasRef.current.width, ch = canvasRef.current.height;
    const cam = cameraRef.current;

    ctx.fillStyle = "#161412";
    ctx.fillRect(0, 0, cw, ch);

    ctx.save();
    // Apply zoom
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    const startCol = Math.floor(cam.x / TILE_SIZE) - 1;
    const endCol = startCol + Math.ceil(cw / (TILE_SIZE * cam.zoom)) + 3;
    const startRow = Math.floor(cam.y / TILE_SIZE) - 1;
    const endRow = startRow + Math.ceil(ch / (TILE_SIZE * cam.zoom)) + 3;

    const floorPattern = createFloorPattern(ctx, 'marble');

    // Floor & Walls
    for (let y = Math.max(0, startRow); y < Math.min(MAP_HEIGHT, endRow); y++) {
      for (let x = Math.max(0, startCol); x < Math.min(MAP_WIDTH, endCol); x++) {
        const tile = mapRef.current[y][x], px = x * TILE_SIZE, py = y * TILE_SIZE;
        if (tile === 0 || tile === 5) {
          if (floorPattern) { ctx.fillStyle = floorPattern; } else { ctx.fillStyle = COLORS.floorBase; }
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          // NO grid lines — seamless floor
        } else if (tile === 1) {
          // Wall with thickness
          const grad = ctx.createLinearGradient(px, py, px, py + TILE_SIZE);
          grad.addColorStop(0, "#ffffff");
          grad.addColorStop(0.7, COLORS.wall);
          grad.addColorStop(1, "#ddd8cc");
          ctx.fillStyle = grad;
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          // Wall base shadow
          ctx.fillStyle = "rgba(0,0,0,0.08)";
          ctx.fillRect(px, py + TILE_SIZE - 5, TILE_SIZE, 5);
          // Inner edge darkening
          ctx.fillStyle = "rgba(0,0,0,0.03)";
          ctx.fillRect(px, py, TILE_SIZE, 3);
          ctx.fillRect(px, py, 3, TILE_SIZE);
        }
      }
    }

    // Per-room ambient lighting overlay
    const roomBounds: [string, number, number, number, number][] = [
      ['RÖNESANS SALONU', 2, 2, 13, 11], ['BAROK GALERİSİ', 16, 2, 13, 11],
      ['İZLENİMCİLİK SALONU', 30, 2, 13, 11], ['MODERN SANAT GALERİSİ', 2, 16, 13, 11],
      ['ÇAĞDAŞ SANAT GALERİSİ', 16, 16, 13, 11], ['HEYKEL SALONU', 30, 16, 13, 11],
      ['TARİHİ SİLAHLAR', 2, 26, 13, 9], ['DÖNEM KIYAFETLERİ', 30, 26, 13, 9],
    ];
    roomBounds.forEach(([name, rx, ry, rw, rh]) => {
      const ambient = ROOM_AMBIENTS[name];
      if (!ambient) return;
      const rpx = rx * TILE_SIZE, rpy = ry * TILE_SIZE;
      ctx.fillStyle = `rgba(${ambient.color}, ${ambient.alpha})`;
      ctx.fillRect(rpx, rpy, rw * TILE_SIZE, rh * TILE_SIZE);
    });

    // Artwork spotlights (rendered before objects for under-glow effect)
    artworksData.forEach(art => {
      const apx = art.x * TILE_SIZE + TILE_SIZE / 2;
      const apy = art.y * TILE_SIZE;
      const spotGrad = ctx.createRadialGradient(apx, apy, 0, apx, apy + 20, TILE_SIZE * 1.2);
      spotGrad.addColorStop(0, 'rgba(255, 248, 230, 0.12)');
      spotGrad.addColorStop(0.5, 'rgba(255, 248, 230, 0.04)');
      spotGrad.addColorStop(1, 'rgba(255, 248, 230, 0)');
      ctx.fillStyle = spotGrad;
      ctx.fillRect(apx - TILE_SIZE * 1.2, apy - TILE_SIZE * 0.5, TILE_SIZE * 2.4, TILE_SIZE * 2);
    });

    // Depth-of-field / approach darkening
    if (artworkApproachRef.current > 0.05) {
      ctx.fillStyle = `rgba(0, 0, 0, ${artworkApproachRef.current * 0.12})`;
      ctx.fillRect(cam.x, cam.y, cw / cam.zoom, ch / cam.zoom);
    }

    // Render sorted objects
    const renderables: {type: string; obj?: any; y: number}[] = [];
    decorationsRef.current.forEach(dec => renderables.push({ type: "dec", obj: dec, y: dec.y * TILE_SIZE + TILE_SIZE }));
    artworksData.forEach(art => renderables.push({ type: "art", obj: art, y: art.y * TILE_SIZE + TILE_SIZE }));
    npcsRef.current.forEach(npc => renderables.push({ type: "npc", obj: npc, y: npc.y + 16 }));
    renderables.push({ type: "player", y: playerRef.current.y + 16 });
    renderables.sort((a, b) => a.y - b.y).forEach(item => {
      if (item.type === "dec") drawDecoration(ctx, item.obj);
      else if (item.type === "art") drawArtwork(ctx, item.obj);
      else if (item.type === "npc") drawNPC(ctx, item.obj);
      else if (item.type === "player") drawPlayer(ctx);
    });

    // Dust particles
    ctx.globalAlpha = 0.4;
    particlesRef.current.forEach(pt => {
      ctx.fillStyle = `rgba(255, 250, 240, ${pt.opacity})`;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    ctx.restore();
    updateMinimap();
  };

  const drawDecoration = (ctx: CanvasRenderingContext2D, dec: Decoration) => {
    const px = dec.x * TILE_SIZE, py = dec.y * TILE_SIZE, cx = px + TILE_SIZE / 2;
    if (dec.type === "bench") {
      ctx.fillStyle = COLORS.bench;
      ctx.fillRect(px + 4, py + 16, TILE_SIZE - 8, 12);
      ctx.fillStyle = "#666";
      ctx.fillRect(px + 6, py + 18, 2, 10); ctx.fillRect(px + TILE_SIZE - 8, py + 18, 2, 10);
    } else if (dec.type === "stanchion") {
      ctx.fillStyle = "#dcdcdc";
      ctx.fillRect(px + 15, py + 16, 2, 16);
      ctx.fillStyle = "#999";
      ctx.beginPath(); ctx.ellipse(cx, py + 32, 5, 2, 0, 0, Math.PI * 2); ctx.fill();
      if (dec.rope === "right") {
        ctx.strokeStyle = "#444"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(px + 16, py + 18); ctx.quadraticCurveTo(px + 16 + TILE_SIZE / 2, py + 26, px + 16 + TILE_SIZE, py + 18); ctx.stroke();
      }
    } else if (dec.type === "plant") {
      ctx.fillStyle = "#1c1a17"; ctx.fillRect(px + 12, py + 28, 8, 16);
      ctx.fillStyle = COLORS.plant; ctx.beginPath(); ctx.arc(px + 16, py + 20, 10, 0, Math.PI * 2); ctx.fill();
    } else if (dec.type === "double_door") {
      ctx.fillStyle = COLORS.door;
      if (dec.rotation === 1) { ctx.fillRect(px, py - 4, TILE_SIZE, 6); ctx.fillRect(px, py + TILE_SIZE * 2 - 2, TILE_SIZE, 6); }
      else { ctx.fillRect(px - 4, py, 6, TILE_SIZE); ctx.fillRect(px + TILE_SIZE * 2 - 2, py, 6, TILE_SIZE); }
    }
  };

  const drawArtwork = (ctx: CanvasRenderingContext2D, art: Artwork) => {
    const px = art.x * TILE_SIZE, py = art.y * TILE_SIZE;
    const isNear = nearArtwork?.id === art.id;
    const isViewed = viewedArtworks.has(art.id);
    const img = loadedImagesRef.current[art.id];
    const glowIntensity = isNear ? artworkApproachRef.current : 0;

    if (art.displayType === "case") {
      // Display case
      ctx.save();
      if (glowIntensity > 0) {
        ctx.shadowColor = 'rgba(201, 169, 98, 0.4)';
        ctx.shadowBlur = 10 * glowIntensity;
      }
      ctx.fillStyle = "#1e1c1a";
      ctx.fillRect(px + 4, py + 20, TILE_SIZE - 8, TILE_SIZE - 12);
      ctx.restore();
      if (img) {
        ctx.drawImage(img, px + 12, py + 2, TILE_SIZE - 24, TILE_SIZE - 10);
      } else {
        // Fallback placeholder
        ctx.fillStyle = '#2a2520'; ctx.fillRect(px + 12, py + 2, TILE_SIZE - 24, TILE_SIZE - 10);
        ctx.fillStyle = '#8b7355'; ctx.font = '8px serif'; ctx.textAlign = 'center';
        ctx.fillText(art.title.substring(0, 8), px + TILE_SIZE / 2, py + TILE_SIZE / 2 - 4);
      }
      ctx.fillStyle = "rgba(180, 210, 255, 0.08)"; ctx.fillRect(px + 6, py + 2, TILE_SIZE - 12, TILE_SIZE - 4);
      if (isNear) { ctx.strokeStyle = `rgba(212, 175, 55, ${0.3 + glowIntensity * 0.5})`; ctx.lineWidth = 2; ctx.strokeRect(px + 2, py + 4, TILE_SIZE - 4, TILE_SIZE - 4); }
    } else {
      // Painting with frame shadow
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = isNear ? `rgba(212, 175, 55, ${0.7 + glowIntensity * 0.3})` : COLORS.frame;
      ctx.fillRect(px, py - 10, TILE_SIZE, TILE_SIZE);
      ctx.restore();
      // Inner gold border
      ctx.fillStyle = "#c9a962";
      ctx.fillRect(px + 3, py - 7, TILE_SIZE - 6, TILE_SIZE - 6);
      // Image or fallback
      if (img) {
        ctx.drawImage(img, px + 6, py - 4, TILE_SIZE - 12, TILE_SIZE - 12);
      } else {
        ctx.fillStyle = '#3a3530'; ctx.fillRect(px + 6, py - 4, TILE_SIZE - 12, TILE_SIZE - 12);
        ctx.fillStyle = '#8b7355'; ctx.font = '7px serif'; ctx.textAlign = 'center';
        ctx.fillText(art.title.substring(0, 10), px + TILE_SIZE / 2, py + TILE_SIZE / 2 - 8);
      }
      // Approach glow
      if (glowIntensity > 0.1) {
        ctx.strokeStyle = `rgba(212, 175, 55, ${glowIntensity * 0.6})`;
        ctx.lineWidth = 2;
        ctx.strokeRect(px - 2, py - 12, TILE_SIZE + 4, TILE_SIZE + 4);
      }
    }
    // Viewed badge
    if (isViewed) {
      ctx.fillStyle = "#4a7c59";
      ctx.beginPath(); ctx.arc(px + TILE_SIZE - 8, py - 2, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "bold 6px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("✓", px + TILE_SIZE - 8, py);
    }
  };

  const drawPlayer = (ctx: CanvasRenderingContext2D) => {
    const p = playerRef.current, x = p.x, y = p.y;
    const isFemale = gender === "female";
    const skinColor = isFemale ? "#f0c9a0" : "#d4a574";
    const hairColor = isFemale ? "#2c1810" : "#1a1008";
    const shirtColor = isFemale ? "#8b4a6b" : "#2c4a7c";
    const pantsColor = isFemale ? "#4a2840" : "#1a2a3a";
    const bounce = p.moving ? Math.sin(p.frame * Math.PI) * 1.5 : 0;
    const legSwing = p.moving ? Math.sin(p.frame * Math.PI) * 5 : 0;
    const armSwing = p.moving ? Math.sin(p.frame * Math.PI) * 4 : 0;
    ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath(); ctx.ellipse(x, y + 18, 10, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(0, bounce);
    ctx.fillStyle = pantsColor;
    ctx.beginPath(); ctx.roundRect(x - 6, y + 2, 5, 12 + legSwing, 2); ctx.fill();
    ctx.beginPath(); ctx.roundRect(x + 1, y + 2, 5, 12 - legSwing, 2); ctx.fill();
    ctx.fillStyle = "#1a1010";
    ctx.beginPath(); ctx.roundRect(x - 7, y + 13 + legSwing, 6, 4, 1); ctx.fill();
    ctx.beginPath(); ctx.roundRect(x + 1, y + 13 - legSwing, 6, 4, 1); ctx.fill();
    ctx.fillStyle = shirtColor;
    ctx.beginPath(); ctx.roundRect(x - 9, y - 20, 18, 23, [3, 3, 5, 5]); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.beginPath(); ctx.roundRect(x - 3, y - 20, 6, 7, 2); ctx.fill();
    ctx.save(); ctx.translate(x - 9, y - 17); ctx.rotate(armSwing * 0.04);
    ctx.fillStyle = shirtColor; ctx.beginPath(); ctx.roundRect(-3, 0, 6, 14, 3); ctx.fill();
    ctx.fillStyle = skinColor; ctx.beginPath(); ctx.roundRect(-2, 12, 5, 5, 2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(x + 9, y - 17); ctx.rotate(-armSwing * 0.04);
    ctx.fillStyle = shirtColor; ctx.beginPath(); ctx.roundRect(-3, 0, 6, 14, 3); ctx.fill();
    ctx.fillStyle = skinColor; ctx.beginPath(); ctx.roundRect(-2, 12, 5, 5, 2); ctx.fill(); ctx.restore();
    ctx.fillStyle = skinColor; ctx.beginPath(); ctx.roundRect(x - 2, y - 22, 5, 5, 1); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y - 30, 9, 10, 0, 0, Math.PI * 2); ctx.fill();
    if (p.direction !== "up") {
      if (p.direction === "left" || p.direction === "right") {
        const earSide = p.direction === "left" ? -1 : 1;
        ctx.fillStyle = skinColor; ctx.beginPath(); ctx.ellipse(x + earSide * 9, y - 30, 2.5, 4, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = skinColor;
        ctx.beginPath(); ctx.ellipse(x - 9, y - 30, 2.5, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x + 9, y - 30, 2.5, 4, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = hairColor;
    ctx.beginPath(); ctx.ellipse(x, y - 32, 9, 9, 0, Math.PI, 2 * Math.PI); ctx.fill();
    if (isFemale) {
      ctx.beginPath(); ctx.roundRect(x - 11, y - 38, 5, 20, 2); ctx.fill();
      ctx.beginPath(); ctx.roundRect(x + 6, y - 38, 5, 20, 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, y - 38, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.roundRect(x - 10, y - 39, 4, 9, [2,0,0,2]); ctx.fill();
      ctx.beginPath(); ctx.roundRect(x + 6, y - 39, 4, 9, [0,2,2,0]); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, y - 38, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (p.direction !== "up") {
      const faceX = p.direction === "left" ? -2 : (p.direction === "right" ? 2 : 0);
      if (p.direction === "left" || p.direction === "right") {
        ctx.fillStyle = "#fff"; const ex = p.direction === "right" ? x + 4 : x - 4;
        ctx.beginPath(); ctx.ellipse(ex, y - 31, 2.5, 2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#1a1a2e"; ctx.beginPath(); ctx.arc(ex + (p.direction === "right" ? 0.5 : -0.5), y - 31, 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,0.2)"; ctx.lineWidth = 1;
        const noseX = p.direction === "right" ? x + 8 : x - 8;
        ctx.beginPath(); ctx.moveTo(noseX, y - 28); ctx.lineTo(noseX + (p.direction === "right" ? 2 : -2), y - 26); ctx.stroke();
      } else {
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.ellipse(x - 4 + faceX, y - 31, 2.5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x + 4 + faceX, y - 31, 2.5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#1a1a2e";
        ctx.beginPath(); ctx.arc(x - 4 + faceX, y - 31, 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 4 + faceX, y - 31, 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(x - 3.5 + faceX, y - 31.5, 0.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 4.5 + faceX, y - 31.5, 0.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(0,0,0,0.12)"; ctx.beginPath(); ctx.ellipse(x + faceX, y - 27, 1.5, 1, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,0.2)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x + faceX, y - 23, 3, 0, Math.PI); ctx.stroke();
      }
    }
    if (p.direction === "down") {
      ctx.fillStyle = hairColor;
      ctx.beginPath(); ctx.roundRect(x - 5, y - 35, 4, 1.5, 1); ctx.fill();
      ctx.beginPath(); ctx.roundRect(x + 1, y - 35, 4, 1.5, 1); ctx.fill();
    }
    ctx.restore();
  };

  const drawNPC = (ctx: CanvasRenderingContext2D, npc: NPC) => {
    const x = npc.x, y = npc.y;
    const isGuide = npc.type === "guide";
    const sway = !npc.moving ? Math.sin(Date.now() * 0.002 + npc.idleSwayOffset) * 0.5 : 0;
    const walkCycle = npc.moving ? Math.sin(npc.frame * Math.PI) : 0;
    const legSwing = walkCycle * 5; const armSwing = -walkCycle * 4;
    const bodyBob = Math.abs(walkCycle) * 1.2;
    ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath(); ctx.ellipse(x, y + 19, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(sway, bodyBob);
    // Legs
    ctx.save(); ctx.translate(x - 5, y + 2); ctx.rotate((legSwing * Math.PI) / 180);
    ctx.fillStyle = npc.pantsColor; ctx.beginPath(); ctx.roundRect(-2.75, 0, 5.5, 13, 2); ctx.fill();
    ctx.fillStyle = "#1a1210"; ctx.beginPath(); ctx.roundRect(-3.75, 11, 7.5, 4, 1); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(x + 5, y + 2); ctx.rotate((-legSwing * Math.PI) / 180);
    ctx.fillStyle = npc.pantsColor; ctx.beginPath(); ctx.roundRect(-2.75, 0, 5.5, 13, 2); ctx.fill();
    ctx.fillStyle = "#1a1210"; ctx.beginPath(); ctx.roundRect(-3.75, 11, 7.5, 4, 1); ctx.fill(); ctx.restore();
    // Body
    ctx.fillStyle = npc.shirtColor; ctx.beginPath(); ctx.roundRect(x - 9, y - 20, 18, 20, [4, 4, 6, 6]); ctx.fill();
    if (isGuide) {
      ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.beginPath(); ctx.roundRect(x - 6, y - 18, 12, 14, 2); ctx.fill();
      ctx.fillStyle = "#c9a962"; ctx.beginPath(); ctx.roundRect(x + 2, y - 15, 5, 6, 1); ctx.fill();
    } else {
      ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.beginPath(); ctx.roundRect(x - 4, y - 19, 8, 6, 2); ctx.fill();
    }
    // Arms
    ctx.save(); ctx.translate(x - 11, y - 16); ctx.rotate((armSwing * Math.PI) / 180);
    ctx.fillStyle = npc.shirtColor; ctx.beginPath(); ctx.roundRect(-2.25, 0, 4.5, 12, 2); ctx.fill();
    ctx.fillStyle = npc.skinColor; ctx.beginPath(); ctx.roundRect(-2.25, 10, 4.5, 4, 2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(x + 11, y - 16); ctx.rotate((-armSwing * Math.PI) / 180);
    ctx.fillStyle = npc.shirtColor; ctx.beginPath(); ctx.roundRect(-2.25, 0, 4.5, 12, 2); ctx.fill();
    ctx.fillStyle = npc.skinColor; ctx.beginPath(); ctx.roundRect(-2.25, 10, 4.5, 4, 2); ctx.fill(); ctx.restore();
    // Head
    ctx.fillStyle = npc.skinColor;
    ctx.beginPath(); ctx.roundRect(x - 3, y - 25, 6, 6, 1); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y - 36.5, 8, 8.5, 0, 0, Math.PI * 2); ctx.fill();
    // Face
    if (npc.dir === "down") {
      const eyeY = y - 38.5;
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.ellipse(x - 5, eyeY, 3, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 5, eyeY, 3, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2a1810";
      ctx.beginPath(); ctx.arc(x - 5, eyeY, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 5, eyeY, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(x - 4.2, eyeY - 0.8, 0.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 5.8, eyeY - 0.8, 0.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.2)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, eyeY + 9, 3.5, 0.2, Math.PI - 0.2); ctx.stroke();
    } else if (npc.dir === "left" || npc.dir === "right") {
      const sideOff = npc.dir === "left" ? -1 : 1;
      const eyeX = x + sideOff * 4, eyeY = y - 38.5;
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(eyeX, eyeY, 3.5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2a1810"; ctx.beginPath(); ctx.arc(eyeX + sideOff * 0.5, eyeY, 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(eyeX + sideOff * 1, eyeY - 0.8, 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = npc.skinColor; ctx.beginPath(); ctx.ellipse(x - sideOff * 7, eyeY + 2, 3, 4, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Hair
    ctx.fillStyle = npc.hairColor;
    ctx.beginPath(); ctx.ellipse(x, y - 40, 8.5, 6, 0, Math.PI, 2 * Math.PI); ctx.fill();
    if (isGuide) {
      ctx.fillStyle = "#c9a962"; ctx.beginPath(); ctx.roundRect(x - 10, y - 44, 20, 5, 2); ctx.fill();
      ctx.fillStyle = npc.hairColor; ctx.beginPath(); ctx.ellipse(x, y - 40, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.roundRect(x - 10, y - 43, 5, 10, [3, 0, 0, 3]); ctx.fill();
      ctx.beginPath(); ctx.roundRect(x + 5, y - 43, 5, 10, [0, 3, 3, 0]); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, y - 44, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    // Speech bubble with fade
    if (npc.speechTimer !== undefined && npc.speechTimer > 0 && npc.speechText) {
      const fadeAlpha = Math.min(1, npc.speechTimer / 60);
      const bubbleY = y - 55 + bodyBob;
      ctx.font = "10px serif"; const tw = ctx.measureText(npc.speechText).width;
      ctx.globalAlpha = fadeAlpha;
      ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
      ctx.beginPath(); ctx.roundRect(x - tw/2 - 8, bubbleY - 12, tw + 16, 22, 6); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 4, bubbleY + 10); ctx.lineTo(x, bubbleY + 16); ctx.lineTo(x + 4, bubbleY + 10); ctx.fill();
      ctx.fillStyle = "#1a1816"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(npc.speechText, x, bubbleY - 2);
      ctx.globalAlpha = 1;
    }
  };

  const updateMinimap = () => {
    const ctx = minimapRef.current?.getContext("2d");
    if (!ctx || !minimapRef.current) return;
    if (!minimapBgCanvasRef.current) {
      const bg = document.createElement("canvas"); bg.width = 220; bg.height = 158;
      const bgCtx = bg.getContext("2d");
      if (bgCtx) {
        bgCtx.fillStyle = "#121110"; bgCtx.fillRect(0, 0, 220, 158);
        const sc = 220 / (MAP_WIDTH * TILE_SIZE);
        for (let y = 0; y < MAP_HEIGHT; y++) for (let x = 0; x < MAP_WIDTH; x++) {
          if (mapRef.current[y][x] === 1) { bgCtx.fillStyle = "#3a352d"; bgCtx.fillRect(x * TILE_SIZE * sc, y * TILE_SIZE * sc, TILE_SIZE * sc, TILE_SIZE * sc); }
          else if (mapRef.current[y][x] === 0 || mapRef.current[y][x] === 5) { bgCtx.fillStyle = "#2a2722"; bgCtx.fillRect(x * TILE_SIZE * sc, y * TILE_SIZE * sc, TILE_SIZE * sc, TILE_SIZE * sc); }
        }
      }
      minimapBgCanvasRef.current = bg;
    }
    ctx.drawImage(minimapBgCanvasRef.current, 0, 0);
    const sc = 220 / (MAP_WIDTH * TILE_SIZE);
    artworksData.forEach(art => {
      ctx.fillStyle = viewedArtworks.has(art.id) ? "#4a7c59" : "#a83c3c";
      ctx.beginPath(); ctx.arc(art.x * TILE_SIZE * sc, art.y * TILE_SIZE * sc, 2.5, 0, Math.PI * 2); ctx.fill();
    });
    npcsRef.current.forEach(npc => {
      ctx.fillStyle = "#6688aa"; ctx.beginPath(); ctx.arc(npc.x * sc, npc.y * sc, 2, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = "#00e5ff";
    ctx.beginPath(); ctx.arc(playerRef.current.x * sc, playerRef.current.y * sc, 4, 0, Math.PI * 2); ctx.fill();
  };

  useEffect(() => {
    if (gameState === "playing") {
      startTimeRef.current = Date.now();
      const loop = () => { update(); draw(); requestRef.current = requestAnimationFrame(loop); };
      requestRef.current = requestAnimationFrame(loop);
    }
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [gameState]);


  // ═══════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════
  if (loading) return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#0f0e0d] via-[#1a1816] to-[#0f0e0d] z-[2000]">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-20 w-64 h-64 bg-[#c9a962] rounded-full blur-[120px]" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-[#8b7355] rounded-full blur-[150px]" />
      </div>
      <div className="relative z-10 mb-12">
        <div className="text-6xl mb-4">🏛️</div>
        <h1 className="museum-font text-5xl text-[#c9a962] tracking-[8px]">MUZENEXT</h1>
      </div>
      <div className="relative z-10 w-96 h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
        <div className="h-full bg-gradient-to-r from-[#8b7355] via-[#c9a962] to-[#d4af37] transition-all duration-500 ease-out" style={{ width: `${loadingPercent}%` }} />
      </div>
      <div className="relative z-10 mt-8 text-center">
        <p className="text-[#b4a58c] text-sm museum-font uppercase tracking-[4px]">Eserler yükleniyor</p>
        <p className="text-white/30 text-xs mt-2 mono-font tracking-[2px]">%{Math.round(loadingPercent)}</p>
      </div>
    </div>
  );

  return (
    <div className="relative w-screen h-screen bg-[#0f0e0d] overflow-hidden">
      <div className="museum-lighting" />

      {gameState === "charSelect" && (
        <div className="fixed inset-0 bg-gradient-to-br from-black via-[#0f0e0d] to-black z-[1500] flex flex-col items-center justify-center">
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-10 left-10 w-96 h-96 bg-[#c9a962] rounded-full blur-[200px]" />
            <div className="absolute bottom-10 right-10 w-96 h-96 bg-[#8b7355] rounded-full blur-[200px]" />
          </div>
          <h2 className="museum-font text-[#c9a962] text-5xl mb-3 tracking-[8px]">MÜZEYE HOŞGELDİNİZ</h2>
          <p className="text-white/40 text-sm mb-16 tracking-[4px] uppercase serif-font">Karakterinizi Seçin</p>
          <div className="flex gap-16 relative z-10">
            <div className="char-card group" onClick={() => setGameState("playing")}>
              <div className="text-7xl mb-6 transform group-hover:scale-110 transition-transform duration-500">👨🏻‍🎨</div>
              <div className="museum-font text-white text-2xl tracking-[3px]">Sanatçı</div>
              <div className="text-white/30 text-xs mt-2 tracking-[2px] serif-font">Erkek Küratör</div>
            </div>
            <div className="char-card group" onClick={() => { setGender("female"); setGameState("playing"); }}>
              <div className="text-7xl mb-6 transform group-hover:scale-110 transition-transform duration-500">👩🏻‍🎨</div>
              <div className="museum-font text-white text-2xl tracking-[3px]">Küratör</div>
              <div className="text-white/30 text-xs mt-2 tracking-[2px] serif-font">Kadın Küratör</div>
            </div>
          </div>
          <div className="mt-12 text-white/20 text-xs tracking-[3px] serif-font">Bir karakter seçerek başlayın</div>
        </div>
      )}

      <canvas ref={canvasRef} onMouseDown={handleCanvasMouseDown} className="absolute inset-0 cursor-crosshair" width={typeof window !== "undefined" ? window.innerWidth : 800} height={typeof window !== "undefined" ? window.innerHeight : 600} />

      {gameState === "playing" && (
        <>
          {/* Interaction prompt */}
          <div className={`interaction-prompt ${nearArtwork ? "!block" : ""}`}>
            <span className="flex items-center gap-2">
              Eseri İncele
              <span className="key-badge">E</span>
            </span>
          </div>

          {/* Bottom gradient */}
          <div className="fixed bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/60 via-black/30 to-transparent pointer-events-none z-[100]" />

          {/* Status bar */}
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 w-[90%] max-w-5xl z-[150]">
            <div className="ui-panel flex items-center h-20 px-1 py-1">
              <div className="h-full px-6 flex flex-col justify-center border-r border-white/10 min-w-[220px] rounded-l-xl">
                <p className="text-[9px] text-[#b4a58c] uppercase tracking-[2px] mb-1 serif-font">Mevcut Salon</p>
                <h2 className="museum-font text-lg text-white truncate">{roomName}</h2>
              </div>
              <div className="flex-1 px-8 flex items-center gap-8">
                <div className="flex-1">
                  <div className="flex justify-between items-end mb-2">
                    <p className="text-[9px] text-[#8b7355] uppercase tracking-[2px] serif-font">Keşif İlerlemesi</p>
                    <p className="text-xs text-[#b4a58c] mono-font">%{Math.round((viewedArtworks.size / artworksData.length) * 100)}</p>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#8b7355] via-[#c9a962] to-[#8b7355] transition-all duration-1000 ease-out" style={{ width: `${(viewedArtworks.size / artworksData.length) * 100}%` }} />
                  </div>
                </div>
                <div className="flex gap-8 shrink-0">
                  <div className="text-center px-4 border-r border-white/10">
                    <p className="text-[8px] text-[#8b7355] uppercase tracking-[2px] mb-1 serif-font">Eserler</p>
                    <p className="museum-font text-xl text-white">{viewedArtworks.size}<span className="text-[#8b7355] text-xs ml-1">/ {artworksData.length}</span></p>
                  </div>
                  <div className="text-center px-4">
                    <p className="text-[8px] text-[#8b7355] uppercase tracking-[2px] mb-1 serif-font">Süre</p>
                    <p className="museum-font text-xl text-white mono-font">{timeSpent}</p>
                  </div>
                </div>
              </div>
              <button className="h-full px-8 bg-white/5 hover:bg-white/10 transition-all duration-300 text-[#b4a58c] hover:text-[#c9a962] uppercase tracking-[2px] text-xs pointer-events-auto rounded-r-xl serif-font border-l border-white/10" onClick={() => setIsEncyclopediaOpen(true)}>
                Koleksiyon
              </button>
            </div>
          </div>

          {/* Minimap */}
          <div className="fixed top-5 right-5 z-[150]">
            <div id="minimap-container" className="w-52 bg-[#141210]/95 border border-white/15 rounded-xl overflow-hidden pointer-events-auto cursor-pointer" onClick={() => setIsMapExpanded(p => !p)}>
              <div className="px-3 py-2 border-b border-white/10 flex items-center justify-between">
                <span className="text-[9px] text-[#b4a58c] uppercase tracking-[2px] serif-font">Harita</span>
                <span className="text-[9px] text-white/30 mono-font bg-white/5 px-2 py-0.5 rounded text-[8px]">M</span>
              </div>
              <canvas ref={minimapRef} className="w-full" style={{height: '130px'}} width={220} height={158} />
            </div>
          </div>

          {/* Help */}
          <div className="fixed bottom-5 left-5 z-[150] flex flex-col items-start gap-3">
            {showControls && (
              <div className="ui-panel p-6 rounded-xl text-xs text-white/70 space-y-3 min-w-[240px]">
                <p className="text-[#b4a58c] text-xs uppercase tracking-[2px] mb-3 border-b border-white/10 pb-2 museum-font">Kontroller</p>
                <div className="flex justify-between items-center"><span className="serif-font">Hareket</span><div className="flex gap-1"><span className="key-badge !m-0 !text-xs">W</span><span className="key-badge !m-0 !text-xs">A</span><span className="key-badge !m-0 !text-xs">S</span><span className="key-badge !m-0 !text-xs">D</span></div></div>
                <div className="flex justify-between items-center"><span className="serif-font">İncele / Kapat</span><span className="key-badge !m-0 !text-xs">E</span></div>
                <div className="flex justify-between items-center"><span className="serif-font">Harita</span><span className="key-badge !m-0 !text-xs">M</span></div>
                <div className="flex justify-between items-center"><span className="serif-font">Gezinme</span><span className="key-badge !m-0 !text-xs !px-2">MOUSE</span></div>
              </div>
            )}
            <button className="help-btn" onMouseEnter={() => setShowControls(true)} onMouseLeave={() => setShowControls(false)}>?</button>
          </div>
        </>
      )}

      {/* Artwork Detail — Slide-in Panel */}
      <div className={`artwork-overlay ${artworkPanelOpen ? 'open' : ''}`} onClick={() => { setActiveArtwork(null); setArtworkPanelOpen(false); }} />
      <div className={`artwork-panel ${artworkPanelOpen ? 'open' : ''}`}>
        {activeArtwork && (
          <div className="h-full bg-gradient-to-b from-[#141210] to-[#0f0e0d] p-10 border-l border-white/10">
            <button className="panel-child text-3xl text-white/40 hover:text-[#c9a962] transition-colors duration-300 mb-8 block" onClick={() => { setActiveArtwork(null); setArtworkPanelOpen(false); }}>←</button>
            <div className="panel-child relative mb-8 rounded-xl overflow-hidden border border-white/10 bg-[#1a1816]">
              <img src={activeArtwork.image} alt={activeArtwork.title} className="w-full max-h-[35vh] object-contain" />
            </div>
            <div className="panel-child">
              <span className="category-tag">{activeArtwork.room}</span>
            </div>
            <h1 className="panel-child museum-font text-3xl text-white mt-4 mb-2 leading-tight">{activeArtwork.title}</h1>
            <p className="panel-child text-lg text-[#c9a962] serif-font italic">{activeArtwork.artist}, {activeArtwork.year}</p>
            <div className="panel-child space-y-6 border-t border-white/10 pt-6 mt-6">
              <div>
                <p className="text-[9px] text-[#8b7355] uppercase tracking-[2px] mb-2 serif-font">Eser Hikayesi</p>
                <p className="text-sm text-white/60 leading-relaxed serif-font">{activeArtwork.desc}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="info-card">
                  <p className="text-[8px] text-[#8b7355] uppercase tracking-[2px] mb-1">Teknik</p>
                  <p className="text-white text-sm">{activeArtwork.technique}</p>
                </div>
                <div className="info-card">
                  <p className="text-[8px] text-[#8b7355] uppercase tracking-[2px] mb-1">Boyutlar</p>
                  <p className="text-white text-sm">{activeArtwork.size}</p>
                </div>
              </div>
              <div className="p-5 bg-white/[0.03] rounded-lg border border-white/10">
                <p className="text-[9px] text-[#8b7355] uppercase tracking-[2px] mb-2">Sanatçı Notu</p>
                <p className="text-sm text-white/50 leading-relaxed italic serif-font">{activeArtwork.bio}</p>
              </div>
              <button className="museum-btn w-full mt-4" onClick={() => { setActiveArtwork(null); setArtworkPanelOpen(false); }}>← Galeriye Dön</button>
            </div>
          </div>
        )}
      </div>

      {/* Map Expanded */}
      {isMapExpanded && gameState === "playing" && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/85 backdrop-blur-sm" onClick={() => setIsMapExpanded(false)}>
          <div className="w-[80vw] max-w-[900px] border border-white/15 rounded-2xl overflow-hidden bg-[#141210]" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 flex items-center justify-between border-b border-white/10">
              <span className="text-[#b4a58c] text-xs uppercase tracking-[3px] museum-font">Müze Haritası</span>
              <button onClick={() => setIsMapExpanded(false)} className="text-white/40 hover:text-[#c9a962] text-2xl transition-colors">×</button>
            </div>
            <div className="p-6">
              <canvas ref={minimapRef} className="w-full rounded-lg" width={220} height={158} />
            </div>
          </div>
        </div>
      )}

      {/* Encyclopedia */}
      {isEncyclopediaOpen && (
        <div className="fixed inset-0 bg-[#0f0e0d]/98 z-[1000] flex flex-col items-center p-12 backdrop-blur-xl">
          <div className="w-full max-w-5xl flex justify-between items-center border-b border-white/10 pb-6 mb-10">
            <div>
              <h2 className="museum-font text-[#c9a962] text-4xl tracking-[6px]">MÜZE ARŞİVİ</h2>
              <p className="text-white/30 text-xs mt-1 tracking-[2px] serif-font">Keşfedilen Eserler</p>
            </div>
            <button className="text-4xl text-white/30 hover:text-[#c9a962] transition-colors duration-300" onClick={() => setIsEncyclopediaOpen(false)}>×</button>
          </div>
          <div className="w-full max-w-5xl mb-6 flex items-center gap-4">
            <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[#8b7355] via-[#c9a962] to-[#8b7355]" style={{ width: `${(viewedArtworks.size / artworksData.length) * 100}%` }} />
            </div>
            <p className="text-[#b4a58c] mono-font text-sm">{viewedArtworks.size} / {artworksData.length}</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 w-full max-w-5xl overflow-y-auto pr-4 pb-6">
            {artworksData.filter(a => viewedArtworks.has(a.id)).map(art => (
              <div key={art.id} className="encyclopedia-item cursor-pointer group" onClick={() => { setIsEncyclopediaOpen(false); setActiveArtwork(art); setArtworkPanelOpen(true); }}>
                <div className="relative aspect-square overflow-hidden rounded-lg mb-3 border border-white/5 group-hover:border-[#c9a962]/40 transition-colors duration-300">
                  <img src={art.image} alt={art.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500" />
                </div>
                <h4 className="museum-font text-white text-sm truncate mb-1">{art.title}</h4>
                <p className="text-[#8b7355] text-[10px] truncate uppercase tracking-[1px]">{art.artist}</p>
              </div>
            ))}
            {viewedArtworks.size === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center text-center py-24">
                <div className="text-6xl mb-4 opacity-20">🖼️</div>
                <p className="text-white/20 text-xl serif-font italic">Henüz keşfedilmiş eser bulunmuyor...</p>
                <p className="text-white/10 text-sm mt-1 serif-font">Müzeyi gezmeye başla ve ilk eserini keşfet</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
