import type { ExhibitDefinition, ExhibitId } from "../types";

export const CASE_TITLE = "Kayıp Künyeler Vakası";
export const CASE_NUMBER = "DOSYA NO: 100-01";

export const exhibitIds: ExhibitId[] = [
  "nefertiti",
  "mona-lisa",
  "impression-sunrise",
];

export const caseExhibits: ExhibitDefinition[] = [
  {
    id: "nefertiti",
    order: 1,
    caseNumber: "DELİL 01",
    title: "Nefertiti Büstü",
    artist: "Thutmose",
    year: "MÖ 1345",
    technique: "Kireçtaşı",
    location: "Neues Museum, Berlin",
    eraLabel: "Antik Mısır",
    eraYears: "MÖ 14. yüzyıl · Yeni Krallık",
    image: "/artworks/art_17.jpg",
    imageAlt: "Mavi taçlı Nefertiti büstü, kireçtaşı heykel",
    aspect: 500 / 732,
    frameHeight: 2.9,
    station: { x: -10, interactZ: -6.1 },
    caseSummary:
      "Mavi başlığı ve dimdik duruşuyla bu büst, 3300 yıllık bir saray atölyesinden çıkmış olabilir. Künyesi silinen eserin dönemini kanıtlarla belirle.",
    observations: [
      {
        id: "obs-nefertiti-1",
        text: "Başlıktaki mavi taç ve boyun hattındaki zarif çizgiler, kraliyet atölyesinin işçiliğini gösteriyor.",
      },
      {
        id: "obs-nefertiti-2",
        text: "Kireçtaşı yüzeydeki alçı katmanı ve boya izleri, eserin yaklaşık 3300 yıllık bir geçmişe sahip olduğunu düşündürüyor.",
      },
      {
        id: "obs-nefertiti-3",
        text: "Dimdik duruş ve simetrik yüz hatları, eski Mısır sanatında kraliyet gücünü ve düzeni simgeleyen kalıplaşmış bir anlayışı yansıtıyor.",
      },
    ],
    clue: {
      id: "clue-nefertiti",
      title: "Kraliyet Atölyesinin İzi",
      summary:
        "Kraliçeye ait taç, kireçtaşı işçiliği ve simetrik duruş; eseri Antik Mısır'ın saray atölyesine bağlıyor.",
      notebookNote:
        "Antik Mısır'da heykel yalnızca bir portre değil, kraliyet gücünün ve düzenin görsel ifadesidir.",
    },
    question: {
      id: "question-nefertiti",
      prompt:
        "Bu büstün hangi uygarlık ve döneme ait olduğunu kanıtlarla nasıl açıklarsın?",
      options: [
        {
          id: "a",
          label:
            "Antik Yunan'ın Klasik dönemine (MÖ 5. yy): mermer oyma ve ideal vücut oranları öne çıkar.",
        },
        {
          id: "b",
          label:
            "Antik Mısır'ın Yeni Krallık dönemine (MÖ 14. yy): kraliyet simgeleri ve kireçtaşı işçiliği öne çıkar.",
        },
        {
          id: "c",
          label:
            "Roma İmparatorluğu'nun erken dönemine (MS 1. yy): bronz döküm ve gerçekçi portre geleneği görülür.",
        },
      ],
      correctOptionId: "b",
      explanation:
        "Mavi taç, kireçtaşı üzerine alçı ve boya işçiliği ile simetrik kraliyet duruşu, eseri Antik Mısır'ın Yeni Krallık dönemine bağlar. Heykel, firavun ailesinin saray atölyesinde biçimlendirilmiştir.",
      wrongHint:
        "Gözlemlerine geri dön: malzeme kireçtaşı, başlık ise taç. Mermer ya da bronz döküm bu eserde yok.",
    },
    badge: {
      id: "badge-nefertiti",
      name: "Amarna Mührü",
      description: "Antik Mısır'ın kraliyet atölyesinden gelen ipucunu çözdün.",
    },
    accent: "#4fb3c8",
  },
  {
    id: "mona-lisa",
    order: 2,
    caseNumber: "DELİL 02",
    title: "Mona Lisa",
    artist: "Leonardo da Vinci",
    year: "1503",
    technique: "Yağlıboya",
    location: "Louvre Müzesi, Paris",
    eraLabel: "Rönesans",
    eraYears: "14.–17. yüzyıl · İtalya",
    image: "/artworks/art_1.jpg",
    imageAlt: "Mona Lisa portresi, Leonardo da Vinci",
    aspect: 500 / 745,
    frameHeight: 3.1,
    station: { x: 0, interactZ: -6.1 },
    caseSummary:
      "Gizemli gülümsemesi yüzyıllardır konuşuluyor. Bu portredeki ışık, derinlik ve denge, eserin çağını ele veriyor.",
    observations: [
      {
        id: "obs-mona-1",
        text: "Arka plandaki uzak manzara, havadaki tozun renkleri yumuşatmasıyla katman katman eriyor: bu teknik sfumato olarak bilinir.",
      },
      {
        id: "obs-mona-2",
        text: "Gülümsemede keskin bir kontur yok; yüzeydeki yumuşak gölge geçişleri, bakış açısına göre değişen bir ifade yaratıyor.",
      },
      {
        id: "obs-mona-3",
        text: "Figürün oturuşu, elleri ve piramidal kompozisyonu klasik denge anlayışını yansıtıyor; insan, evrenin merkezine yerleştirilmiş.",
      },
    ],
    clue: {
      id: "clue-mona-lisa",
      title: "Sfumato'nun Gizemi",
      summary:
        "Yumuşak ışık geçişleri, derinlikli manzara ve dengeli insan kompozisyonu, eseri yeni bir çağın sanat anlayışına bağlıyor.",
      notebookNote:
        "Rönesans sanatçıları doğayı gözlemleyip insanı ve mekânı matematiksel bir dengeyle resmetti.",
    },
    question: {
      id: "question-mona-lisa",
      prompt:
        "Hangi seçenek Mona Lisa'yı Rönesans resmiyle ilişkilendiren en güçlü kanıttır?",
      options: [
        {
          id: "a",
          label:
            "Altın yaprak ve mozaik süslemeler, Bizans kilise geleneğini sürdürür.",
        },
        {
          id: "b",
          label:
            "Sfumato ile yumuşatılan ışık, derinlikli manzara ve dengeli insan kompozisyonu.",
        },
        {
          id: "c",
          label:
            "Güçlü ışık-gölge karşıtlığı ve hareketli kalabalık sahneler Barok anlayışını yansıtır.",
        },
      ],
      correctOptionId: "b",
      explanation:
        "Sfumato, hava perspektifi ve insanı merkeze alan dengeli kompozisyon Rönesans'ın temel araştırmalarıdır. Leonardo da Vinci, ışığı ve atmosferi yumuşak geçişlerle resmederek figüre o gizemli canlılığı kazandırmıştır.",
      wrongHint:
        "Altın zemin ya da mozaik burada yok; Barok'un sert ışık-gölge karşıtlığı da değil. Yumuşak geçişlere ve manzaraya odaklan.",
    },
    badge: {
      id: "badge-mona-lisa",
      name: "Rönesans Gözü",
      description: "Işık, derinlik ve dengeyi tek bir bakışta okudun.",
    },
    accent: "#d4b872",
  },
  {
    id: "impression-sunrise",
    order: 3,
    caseNumber: "DELİL 03",
    title: "İzlenim, Gün Doğumu",
    artist: "Claude Monet",
    year: "1872",
    technique: "Yağlıboya",
    location: "Musée Marmottan, Paris",
    eraLabel: "İzlenimcilik",
    eraYears: "19. yüzyıl sonu · Fransa",
    image: "/artworks/art_7.jpg",
    imageAlt: "Monet'nin İzlenim, Gün Doğumu tablosu",
    aspect: 500 / 388,
    frameHeight: 2.75,
    station: { x: 10, interactZ: -6.1 },
    caseSummary:
      "Liman sisinde yükselen turuncu bir güneş... Adı bile yeni bir akımın doğuşuna tanıklık ediyor. Fırça izleri ne anlatıyor?",
    observations: [
      {
        id: "obs-impression-1",
        text: "Limanın silueti ve tekneler net çizgilerle değil, kısa ve hızlı fırça darbeleriyle betimlenmiş.",
      },
      {
        id: "obs-impression-2",
        text: "Turuncu güneş ile mavi-mor gökyüzü arasındaki karşıtlık, sabahın anlık ışık değişimini yakalıyor.",
      },
      {
        id: "obs-impression-3",
        text: "Eserin adı ve kısa fırça tekniği, bir eleştirmenin 'izlenim' sözcüğünü yeni akımın adına dönüştürmesine yol açtı.",
      },
    ],
    clue: {
      id: "clue-impression-sunrise",
      title: "Anlık Işığın Kaydı",
      summary:
        "Kısa fırça darbeleri ve renk karşıtlıkları, sabah ışığını tek bir anda yakalama çabasının izleridir.",
      notebookNote:
        "İzlenimciler anlık ışığı ve atmosferi yakalamak için ayrıntı yerine renk ve fırça izine güvendi.",
    },
    question: {
      id: "question-impression-sunrise",
      prompt:
        "Bu eseri diğer iki dönemin anlayışından ayıran en belirgin özellik hangisidir?",
      options: [
        {
          id: "a",
          label:
            "Çizgi ve ayrıntıyı bırakıp anlık ışığı kısa fırça darbeleriyle yakalaması.",
        },
        {
          id: "b",
          label:
            "Figürleri ideal oranlarla ve sfumato tekniğiyle resmetmesi.",
        },
        {
          id: "c",
          label:
            "Sahneleri altın zemin üzerine dinsel simgelerle yerleştirmesi.",
        },
      ],
      correctOptionId: "a",
      explanation:
        "Monet, limanın atmosferini ve doğan güneşin anlık etkisini hızlı fırça darbeleriyle kaydetmiştir. Bu yaklaşım, sanatçının gördüğü 'izlenim'i öne çıkararak İzlenimcilik akımına adını verdi.",
      wrongHint:
        "İdeal oranlar ve sfumato Rönesans'a, altın zemin ise Orta Çağ'a aittir. Burada belirleyici olan fırça darbeleri ve anlık ışık.",
    },
    badge: {
      id: "badge-impression-sunrise",
      name: "Işık Avcısı",
      description: "Anlık ışığın ve rengin dilini çözdün.",
    },
    accent: "#e08a4f",
  },
];

export function getExhibit(id: ExhibitId): ExhibitDefinition {
  const exhibit = caseExhibits.find((item) => item.id === id);
  if (!exhibit) {
    throw new Error(`Unknown exhibit: ${id}`);
  }
  return exhibit;
}

export function getExhibitByClueId(clueId: string): ExhibitDefinition | null {
  return caseExhibits.find((item) => item.clue.id === clueId) ?? null;
}

export const totalExhibits = caseExhibits.length;
