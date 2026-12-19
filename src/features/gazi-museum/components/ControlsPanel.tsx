"use client";

import { CompassIcon, ControlsIcon } from "./Icons";
import { Modal, ModalHeader } from "./Modal";

interface ControlsPanelProps {
  onClose: () => void;
}

const DESKTOP_CONTROLS: { keys: string; action: string }[] = [
  { keys: "W A S D / Ok tuşları", action: "Yürü (çapraz hareket normalize edilir)" },
  { keys: "Shift", action: "Koş" },
  { keys: "Sahneye tıkla", action: "Fareyi kilitle ve etrafa bak; kilitliyken fareyle dön" },
  { keys: "Fareyi sürükle", action: "Fare kilidi yoksa bakışı sürükleyerek çevir" },
  { keys: "E", action: "Yakındaki eseri / belgeyi incele" },
  { keys: "Sol tık", action: "Nesneye tıkla: incele · zemine tıkla: yürü" },
  { keys: "Esc", action: "En üstteki paneli kapat · kilidi bırak · menüyü aç" },
];

const TOUCH_CONTROLS: { keys: string; action: string }[] = [
  { keys: "Sanal çubuk (sol alt)", action: "Yürü" },
  { keys: "Ekranda sürükle", action: "Etrafa bak" },
  { keys: "İncele düğmesi", action: "Yakındaki istasyonla etkileşim" },
  { keys: "Menü düğmesi", action: "Arşiv, ayarlar, bölüm defteri" },
];

export function ControlsPanel({ onClose }: ControlsPanelProps) {
  return (
    <Modal onClose={onClose} labelledBy="gazi-controls-title" surfaceClassName="gazi-panel">
      <ModalHeader
        eyebrow="Kontroller"
        title="Nasıl Gezilir"
        titleId="gazi-controls-title"
        onClose={onClose}
        closeLabel="Kontroller panelini kapat"
      />
      <div className="gazi-panel-body">
        <section>
          <h3>
            <CompassIcon width={16} height={16} /> Bilgisayar
          </h3>
          <table className="gazi-controls-table">
            <tbody>
              {DESKTOP_CONTROLS.map((row) => (
                <tr key={row.keys}>
                  <th scope="row">{row.keys}</th>
                  <td>{row.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section>
          <h3>
            <ControlsIcon width={16} height={16} /> Dokunmatik
          </h3>
          <table className="gazi-controls-table">
            <tbody>
              {TOUCH_CONTROLS.map((row) => (
                <tr key={row.keys}>
                  <th scope="row">{row.keys}</th>
                  <td>{row.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <p className="gazi-note">
          Fare hassasiyetini Ayarlar panelinden 0,30× – 2,00× aralığında değiştirebilirsin. Panel
          içinde Tab ile gezinirken odak halkası görünür kalır; Esc yalnızca en üstteki paneli
          kapatır.
        </p>
      </div>
    </Modal>
  );
}
