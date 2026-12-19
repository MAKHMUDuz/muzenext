import type { QuizQuestion, RouteStop } from "../types";

/** Observatory mini-question (Mission 3). */
export const observatoryQuestion: QuizQuestion = {
  id: "q-observatory",
  prompt: "Gözlemevi neden hiçbir zaman kullanılmadı?",
  options: [
    {
      id: "tools",
      label: "Gerekli araçlarla donatılmadığı için",
    },
    {
      id: "dome",
      label: "Kubbesi hiç tamamlanmadığı için",
    },
    {
      id: "floor",
      label: "Altıncı katın zemin döşemesi yapılmadığı için",
    },
    {
      id: "permit",
      label: "Bina yalnızca yatakhane olarak kullanıldığı için",
    },
  ],
  correctOptionId: "tools",
  explanation:
    "Resmî “Binamızın Tarihi” sayfasına göre gözlemevi, gerekli araçlarla donatılmadığı için hiçbir zaman kullanılmamıştır; kaynak günümüzde de kullanılmadığını belirtir.",
  wrongHint: "Cevap, gözlemevinin donanımıyla ilgili. Resmî metindeki cümleyi hatırla.",
};

/** 1937 route map stops (schematic coordinates in a 100 × 60 viewBox). */
export const routeStops: RouteStop[] = [
  {
    id: "ankara",
    label: "Ankara",
    sublabel: "Gazi Muallim Mektebi — eserlerin bulunduğu şehir",
    x: 50,
    y: 34,
  },
  {
    id: "istanbul",
    label: "İstanbul",
    sublabel: "Dolmabahçe Sarayı, Veliaht Dairesi",
    x: 25,
    y: 21,
  },
];

/** Order in which the visitor must click the cities to trace the 1937 route. */
export const routeCorrectStopOrder: string[] = ["ankara", "istanbul"];

/** 1937 quiz questions (Mission 5). */
export const routeQuestions: QuizQuestion[] = [
  {
    id: "q-levy",
    prompt: "1937'de eserlerin İstanbul'a götürülmesinde kim nezaret etti?",
    options: [
      { id: "levy", label: "Güzel Sanatlar Akademisi Müdürü Leopold Levy" },
      { id: "tonguc", label: "İsmail Hakkı Tonguç" },
      { id: "malik", label: "Malik Aksel" },
      { id: "telli", label: "Hidayet Telli" },
    ],
    correctOptionId: "levy",
    explanation:
      "Resmî müze tarihçesine göre eserler, Güzel Sanatlar Akademisi Müdürü Leopold Levy'nin nezaretinde Dolmabahçe Sarayı'na yerleştirildi.",
    wrongHint: "Adı, Güzel Sanatlar Akademisi Müdürü olarak resmî müze tarihçesinde geçiyor.",
  },
  {
    id: "q-veliaht",
    prompt: "Eserler Dolmabahçe Sarayı'nda nereye yerleştirildi?",
    options: [
      { id: "veliaht", label: "Veliaht Dairesi" },
      { id: "harem", label: "Harem Dairesi" },
      { id: "atolye", label: "Resim ve Heykel Atölyesi" },
      { id: "kutuphane", label: "Saray Kütüphanesi" },
    ],
    correctOptionId: "veliaht",
    explanation:
      "Eserler Dolmabahçe Sarayı'nın Veliaht Dairesi'ne yerleştirildi ve İstanbul Resim ve Heykel Müzesi'nin çekirdeğinin önemli bir kısmını oluşturdu.",
    wrongHint: "Cevap, 1937 belgesindeki daire adında saklı.",
  },
];

export const routeDocument = {
  title: "1937 · Resmî müze tarihçesinden belge",
  text: "Atatürk'ün İstanbul'da bir Resim ve Heykel Müzesi kurulmasına ilişkin talimatıyla değerli eserler 1937 yılında İstanbul'a götürüldü. Güzel Sanatlar Akademisi Müdürü Leopold Levy'nin nezaretinde Dolmabahçe Sarayı'nın Veliaht Dairesi'ne yerleştirilen eserler, İstanbul Resim ve Heykel Müzesi'nin çekirdeğinin önemli bir kısmını oluşturdu.",
  note:
    "Bu belge, Gazi Üniversitesi Resim ve Heykel Müzesi'nin resmî “Müze Hakkında” sayfasındaki 1937 tarihli bölümün aktarımıdır. Bugünkü müze koleksiyonunun tamamının 1937'de İstanbul'a götürüldüğü iddia edilmez.",
  sourceUrl: "https://resimheykelm.gazi.edu.tr/view/page/292552/muze-hakkinda",
  sourceTitle: "Müze Hakkında — Gazi Üniversitesi Resim ve Heykel Müzesi",
};
