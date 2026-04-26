import Image from "next/image";

interface LoadingScreenProps {
  loadingPercent: number;
}

export function LoadingScreen({ loadingPercent }: LoadingScreenProps) {
  return (
    <div
      className="fixed inset-0 z-[2000] flex flex-col items-center justify-center"
      style={{
        background:
          "linear-gradient(160deg, #020a18 0%, #0a1628 50%, #020a18 100%)",
      }}
    >
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="absolute top-20 left-20 h-64 w-64 rounded-full blur-[120px] opacity-[0.08]"
          style={{ background: "#1e5799" }}
        />
        <div
          className="absolute right-20 bottom-20 h-96 w-96 rounded-full blur-[150px] opacity-[0.06]"
          style={{ background: "#2980b9" }}
        />
      </div>
      <div className="relative z-10 mb-12 flex flex-col items-center">
        <Image
          src="/gazilogo.png"
          alt="Gazi Üniversitesi"
          width={80}
          height={80}
          priority
          className="mb-6 h-20 w-20 object-contain"
          style={{ filter: "drop-shadow(0 0 15px rgba(41, 128, 185, 0.3))" }}
        />
        <h1 className="museum-font text-3xl tracking-[6px]" style={{ color: "#4a9eda" }}>
          GAZİ ÜNİVERSİTESİ
        </h1>
        <p
          className="serif-font mt-2 text-sm uppercase tracking-[4px]"
          style={{ color: "rgba(200, 215, 235, 0.4)" }}
        >
          Sanal Müze • 100. Yıl
        </p>
      </div>
      <div
        className="relative z-10 h-1.5 w-96 overflow-hidden rounded-full"
        style={{
          background: "rgba(41, 128, 185, 0.1)",
          border: "1px solid rgba(41, 128, 185, 0.15)",
        }}
      >
        <div
          className="h-full transition-all duration-500 ease-out"
          style={{
            width: `${loadingPercent}%`,
            background: "linear-gradient(90deg, #1e5799, #2980b9, #4a9eda)",
          }}
        />
      </div>
      <div className="relative z-10 mt-8 text-center">
        <p
          className="museum-font text-sm uppercase tracking-[4px]"
          style={{ color: "rgba(200, 215, 235, 0.5)" }}
        >
          Eserler yükleniyor
        </p>
        <p
          className="mono-font mt-2 text-xs tracking-[2px]"
          style={{ color: "rgba(200, 215, 235, 0.25)" }}
        >
          %{Math.round(loadingPercent)}
        </p>
      </div>
    </div>
  );
}
