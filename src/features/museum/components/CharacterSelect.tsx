import Image from "next/image";

interface CharacterSelectProps {
  artworkCount: number;
  onEnter: () => void;
}

export function CharacterSelect({
  artworkCount,
  onEnter,
}: CharacterSelectProps) {
  return (
    <div
      className="fixed inset-0 z-[1500] flex flex-col items-center justify-center overflow-hidden"
      style={{ background: "#060d1a" }}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 120% 80% at 50% 45%, #0c1a2e 0%, #080f1e 50%, #040810 100%)",
        }}
      />
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="absolute top-[15%] left-[10%] h-[600px] w-[600px] rounded-full blur-[200px]"
          style={{ background: "rgba(20, 60, 120, 0.12)" }}
        />
        <div
          className="absolute right-[5%] bottom-[5%] h-[500px] w-[500px] rounded-full blur-[180px]"
          style={{ background: "rgba(25, 80, 150, 0.08)" }}
        />
        <div
          className="absolute top-[50%] left-[50%] h-[400px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[200px]"
          style={{ background: "rgba(15, 45, 95, 0.15)" }}
        />
      </div>
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent 15%, rgba(60, 130, 200, 0.3) 50%, transparent 85%)",
        }}
      />
      <div className="relative z-10 flex flex-col items-center px-8 text-center">
        <div className="mb-10 flex items-center gap-10">
          <div className="relative">
            <div
              className="absolute -inset-4 rounded-full blur-[40px]"
              style={{ background: "rgba(30, 87, 153, 0.15)" }}
            />
            <Image
              src="/gazilogo.png"
              alt="Gazi Üniversitesi Logosu"
              width={128}
              height={128}
              priority
              className="relative h-32 w-32 object-contain"
              style={{ filter: "drop-shadow(0 4px 30px rgba(30, 100, 180, 0.25))" }}
            />
          </div>
          <div
            className="h-24 w-px"
            style={{
              background:
                "linear-gradient(180deg, transparent, rgba(100, 160, 220, 0.3), transparent)",
            }}
          />
          <div className="text-left">
            <div
              className="leading-none"
              style={{ fontFamily: "var(--font-cinzel), Georgia, serif" }}
            >
              <span
                style={{
                  fontSize: "96px",
                  fontWeight: 700,
                  color: "#5ba3d9",
                  letterSpacing: "-3px",
                  textShadow: "0 0 50px rgba(60, 140, 210, 0.2)",
                }}
              >
                100
              </span>
              <span
                style={{
                  fontSize: "48px",
                  fontWeight: 400,
                  color: "#6db3e8",
                  position: "relative",
                  top: "-12px",
                  marginLeft: "2px",
                }}
              >
                .
              </span>
            </div>
            <div
              className="-mt-1 pl-1 text-[20px] uppercase tracking-[12px]"
              style={{ color: "#6db3e8", fontFamily: "var(--font-cinzel), serif" }}
            >
              Yıl
            </div>
          </div>
        </div>
        <p
          className="serif-font mb-3 text-[15px] font-medium uppercase tracking-[6px]"
          style={{ color: "rgba(160, 190, 220, 0.7)" }}
        >
          Gazi Üniversitesi
        </p>
        <p
          className="serif-font mb-1 text-[17px] font-medium uppercase tracking-[5px]"
          style={{ color: "#5ba3d9" }}
        >
          Kuruluşunun 100. Yılına Özel
        </p>
        <div className="my-8 flex items-center gap-4">
          <div
            className="h-px w-16"
            style={{ background: "linear-gradient(90deg, transparent, rgba(80, 150, 210, 0.4))" }}
          />
          <div
            className="h-2 w-2 rounded-full"
            style={{ background: "rgba(80, 150, 210, 0.5)" }}
          />
          <div
            className="h-px w-16"
            style={{ background: "linear-gradient(90deg, rgba(80, 150, 210, 0.4), transparent)" }}
          />
        </div>
        <h2
          className="museum-font mb-4 text-[28px] uppercase tracking-[10px]"
          style={{
            color: "#d4b872",
            textShadow: "0 2px 20px rgba(200, 170, 90, 0.15)",
          }}
        >
          Sanal Müze
        </h2>
        <p
          className="serif-font mb-12 max-w-[520px] text-[15px] leading-[2]"
          style={{ color: "rgba(180, 200, 225, 0.65)" }}
        >
          100 yıllık akademik ve kültürel mirası dijital ortamda keşfedin.
        </p>
        <button
          className="museum-font relative cursor-pointer overflow-hidden rounded-xl px-20 py-5 text-[17px] uppercase tracking-[5px] transition-all duration-500"
          style={{
            background:
              "linear-gradient(135deg, rgba(25, 75, 140, 0.35) 0%, rgba(40, 110, 180, 0.2) 100%)",
            border: "1px solid rgba(70, 140, 210, 0.35)",
            color: "#c0d8f0",
            boxShadow:
              "0 8px 40px rgba(0, 0, 0, 0.4), 0 0 50px rgba(30, 87, 153, 0.06)",
          }}
          onMouseEnter={(event) => {
            const element = event.currentTarget;
            element.style.borderColor = "rgba(90, 160, 220, 0.6)";
            element.style.boxShadow =
              "0 14px 50px rgba(0, 0, 0, 0.5), 0 0 80px rgba(30, 87, 153, 0.12)";
            element.style.transform = "translateY(-3px)";
            element.style.color = "#ffffff";
            element.style.background =
              "linear-gradient(135deg, rgba(30, 87, 153, 0.5) 0%, rgba(50, 120, 190, 0.3) 100%)";
          }}
          onMouseLeave={(event) => {
            const element = event.currentTarget;
            element.style.borderColor = "rgba(70, 140, 210, 0.35)";
            element.style.boxShadow =
              "0 8px 40px rgba(0, 0, 0, 0.4), 0 0 50px rgba(30, 87, 153, 0.06)";
            element.style.transform = "translateY(0)";
            element.style.color = "#c0d8f0";
            element.style.background =
              "linear-gradient(135deg, rgba(25, 75, 140, 0.35) 0%, rgba(40, 110, 180, 0.2) 100%)";
          }}
          onClick={onEnter}
        >
          Sanal Müzeye Gir
        </button>
        <div className="mt-14 flex items-center gap-5">
          <span className="text-[11px] tracking-[3px]" style={{ color: "rgba(150, 185, 220, 0.65)" }}>
            9 Dijital Sergi
          </span>
          <div className="h-3 w-px" style={{ background: "rgba(150, 185, 220, 0.2)" }} />
          <span className="text-[11px] tracking-[3px]" style={{ color: "rgba(150, 185, 220, 0.65)" }}>
            {artworkCount} Seçili Eser
          </span>
          <div className="h-3 w-px" style={{ background: "rgba(150, 185, 220, 0.2)" }} />
          <span className="text-[11px] tracking-[3px]" style={{ color: "rgba(150, 185, 220, 0.65)" }}>
            İnteraktif Deneyim
          </span>
        </div>
      </div>
      <div
        className="absolute bottom-0 left-0 right-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent 15%, rgba(60, 130, 200, 0.3) 50%, transparent 85%)",
        }}
      />
    </div>
  );
}
