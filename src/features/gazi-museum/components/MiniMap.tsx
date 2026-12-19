"use client";

import { useEffect, useRef } from "react";
import type { MutableRefObject } from "react";

import type { EpisodeStop } from "../types";
import { EPISODE_STOPS } from "../data/episode";
import { allHotspots } from "../data/hotspots";
import { WORLD } from "../data/world";
import type { PlayerPose } from "../engine/PlayerController";

interface MiniMapProps {
  poseRef: MutableRefObject<PlayerPose | null>;
  completedHotspotIds: Set<string>;
  currentStop: EpisodeStop | null;
  expanded?: boolean;
  onToggle?: () => void;
}

const STOP_HOTSPOTS = EPISODE_STOPS.map((stop) => ({
  stop,
  hotspot: allHotspots.find((hotspot) => hotspot.id === stop.hotspotId),
})).filter(
  (entry): entry is { stop: EpisodeStop; hotspot: (typeof allHotspots)[number] } =>
    entry.hotspot !== undefined,
);

const ARTWORK_HOTSPOTS = allHotspots.filter((hotspot) => hotspot.kind === "artwork");

/**
 * Target-aware canvas mini-map. The player pose arrives through a mutable ref
 * (updated by the engine) so drawing runs on its own animation frame without
 * causing a React re-render per frame. It shows the courtyard, portico, lobby
 * and gallery footprints, the inspected artworks, the completed evidence stops
 * and the current guidance target with its waypoints.
 */
export function MiniMap({
  poseRef,
  completedHotspotIds,
  currentStop,
  expanded = false,
  onToggle,
}: MiniMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const completedRef = useRef(completedHotspotIds);
  const expandedRef = useRef(expanded);
  const currentStopRef = useRef(currentStop);

  useEffect(() => {
    completedRef.current = completedHotspotIds;
  }, [completedHotspotIds]);

  useEffect(() => {
    expandedRef.current = expanded;
  }, [expanded]);

  useEffect(() => {
    currentStopRef.current = currentStop;
  }, [currentStop]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }
    let frame = 0;
    const draw = () => {
      frame = requestAnimationFrame(draw);
      const dpr = window.devicePixelRatio || 1;
      const cssWidth = canvas.clientWidth;
      const cssHeight = canvas.clientHeight;
      if (cssWidth === 0 || cssHeight === 0) {
        return;
      }
      if (canvas.width !== Math.round(cssWidth * dpr)) {
        canvas.width = Math.round(cssWidth * dpr);
        canvas.height = Math.round(cssHeight * dpr);
      }
      const w = canvas.width;
      const h = canvas.height;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // World is x -27..27, z -13..35 → 54 × 48.
      const worldW = 54;
      const worldH = 48;
      const pad = 6 * dpr;
      const scale = Math.min((w - pad * 2) / worldW, (h - pad * 2) / worldH);
      const contentW = worldW * scale;
      const contentH = worldH * scale;
      const originX = (w - contentW) / 2;
      const originY = (h - contentH) / 2;
      const toX = (x: number) => originX + (x + 27) * scale;
      const toY = (z: number) => originY + (z + 13) * scale;
      const expandedNow = expandedRef.current;

      const fillRectWorld = (minX: number, maxX: number, minZ: number, maxZ: number, fill: string, stroke?: string) => {
        const x = toX(minX);
        const y = toY(minZ);
        const rw = (maxX - minX) * scale;
        const rh = (maxZ - minZ) * scale;
        ctx.fillStyle = fill;
        ctx.fillRect(x, y, rw, rh);
        if (stroke) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 1 * dpr;
          ctx.strokeRect(x, y, rw, rh);
        }
      };

      // Courtyard, portico, interior rooms and facade strip.
      fillRectWorld(-26, 26, 8.2, 34, "rgba(98, 112, 92, 0.34)", "rgba(220, 200, 160, 0.35)");
      fillRectWorld(-10.3, 10.3, 9.2, 12.95, "rgba(210, 188, 140, 0.18)");
      fillRectWorld(-24.5, -1.72, 7.8, 9.85, "rgba(180, 160, 120, 0.38)");
      fillRectWorld(1.72, 24.5, 7.8, 9.85, "rgba(180, 160, 120, 0.38)");
      fillRectWorld(-7.5, 7.5, 0, 9.2, "rgba(196, 174, 126, 0.42)", "rgba(220, 200, 160, 0.35)");
      fillRectWorld(-13, 13, -12, 0, "rgba(200, 178, 130, 0.46)", "rgba(220, 200, 160, 0.4)");
      // Lobby ↔ gallery opening.
      ctx.strokeStyle = "rgba(10, 15, 24, 0.9)";
      ctx.lineWidth = 3 * dpr;
      ctx.beginPath();
      ctx.moveTo(toX(-3), toY(0));
      ctx.lineTo(toX(3), toY(0));
      ctx.stroke();

      // Room labels (expanded only to avoid clutter in the small map).
      if (expandedNow) {
        ctx.fillStyle = "rgba(242, 234, 216, 0.72)";
        ctx.font = `${9 * dpr}px ui-sans-serif, system-ui`;
        ctx.textAlign = "center";
        ctx.fillText("AVLU", toX(-16), toY(28));
        ctx.fillText("LOBI", toX(0), toY(5.2));
        ctx.fillText("SERGİ SALONU", toX(0), toY(-6));
      }

      // Artworks: small dots, green once inspected.
      const completed = completedRef.current;
      for (const artwork of ARTWORK_HOTSPOTS) {
        const inspected = completed.has(artwork.id);
        ctx.beginPath();
        ctx.arc(toX(artwork.x), toY(artwork.z), (expandedNow ? 2.4 : 1.8) * dpr, 0, Math.PI * 2);
        ctx.fillStyle = inspected ? "#9ad3a4" : "rgba(227, 193, 121, 0.55)";
        ctx.fill();
        if (inspected) {
          ctx.strokeStyle = "rgba(10, 15, 24, 0.7)";
          ctx.lineWidth = 0.8 * dpr;
          ctx.stroke();
        }
      }

      // Guidance target path + waypoints.
      const stop = currentStopRef.current;
      const playerPose = poseRef.current;
      const stopEntry = stop ? STOP_HOTSPOTS.find((entry) => entry.stop.id === stop.id) : undefined;
      if (stop && stopEntry && !completed.has(stopEntry.hotspot.id)) {
        const targetX = toX(stopEntry.hotspot.x);
        const targetY = toY(stopEntry.hotspot.z);
        const points: { x: number; y: number }[] = [];
        if (playerPose) {
          points.push({ x: toX(playerPose.x), y: toY(playerPose.z) });
        }
        for (const waypoint of stop.guidanceWaypoints) {
          points.push({ x: toX(waypoint.x), y: toY(waypoint.z) });
        }
        points.push({ x: targetX, y: targetY });

        ctx.save();
        ctx.strokeStyle = "rgba(227, 193, 121, 0.85)";
        ctx.lineWidth = (expandedNow ? 2 : 1.5) * dpr;
        ctx.setLineDash([4 * dpr, 4 * dpr]);
        ctx.beginPath();
        points.forEach((point, index) => {
          if (index === 0) ctx.moveTo(point.x, point.y);
          else ctx.lineTo(point.x, point.y);
        });
        ctx.stroke();
        ctx.restore();

        for (const waypoint of stop.guidanceWaypoints) {
          ctx.beginPath();
          ctx.arc(toX(waypoint.x), toY(waypoint.z), 2.1 * dpr, 0, Math.PI * 2);
          ctx.fillStyle = "#e3c179";
          ctx.fill();
        }

        // Target ring.
        ctx.beginPath();
        ctx.arc(targetX, targetY, (expandedNow ? 8 : 6.5) * dpr, 0, Math.PI * 2);
        ctx.strokeStyle = "#e3c179";
        ctx.lineWidth = 1.8 * dpr;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(targetX, targetY, (expandedNow ? 3 : 2.6) * dpr, 0, Math.PI * 2);
        ctx.fillStyle = "#f2c66d";
        ctx.fill();
      }

      // Evidence stops: completed green, current gold ring, future muted.
      for (const { stop: stopEntry, hotspot } of STOP_HOTSPOTS) {
        const done = completed.has(hotspot.id);
        const isCurrent = stop?.id === stopEntry.id && !done;
        const x = toX(hotspot.x);
        const y = toY(hotspot.z);
        ctx.beginPath();
        ctx.arc(x, y, (expandedNow ? 5 : 4) * dpr, 0, Math.PI * 2);
        ctx.fillStyle = done ? "#9ad3a4" : isCurrent ? "#f2c66d" : "rgba(185, 174, 150, 0.55)";
        ctx.fill();
        ctx.strokeStyle = "rgba(10, 15, 24, 0.85)";
        ctx.lineWidth = 1 * dpr;
        ctx.stroke();
        if (expandedNow) {
          ctx.fillStyle = "rgba(10, 15, 24, 0.95)";
          ctx.font = `bold ${8 * dpr}px ui-sans-serif, system-ui`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(String(stopEntry.order), x, y + 0.5 * dpr);
          ctx.textBaseline = "alphabetic";
        }
      }

      // Player arrow.
      if (playerPose) {
        const px = toX(playerPose.x);
        const py = toY(playerPose.z);
        const radius = (expandedNow ? 6 : 4.6) * dpr;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-playerPose.yaw);
        ctx.beginPath();
        ctx.moveTo(0, -radius);
        ctx.lineTo(radius * 0.78, radius * 0.85);
        ctx.lineTo(0, radius * 0.45);
        ctx.lineTo(-radius * 0.78, radius * 0.85);
        ctx.closePath();
        ctx.fillStyle = "#f4e7c3";
        ctx.fill();
        ctx.strokeStyle = "rgba(12, 19, 32, 0.95)";
        ctx.lineWidth = 1.2 * dpr;
        ctx.stroke();
        ctx.restore();
      }

      // Entrance marker.
      ctx.fillStyle = "rgba(244, 231, 195, 0.85)";
      ctx.font = `${8.5 * dpr}px ui-sans-serif, system-ui`;
      ctx.textAlign = "center";
      ctx.fillText("GİRİŞ", toX(0), toY(32.6));
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [poseRef]);

  const content = (
    <canvas
      ref={canvasRef}
      className={expanded ? "gazi-minimap-canvas is-expanded" : "gazi-minimap-canvas"}
      aria-label="Mini harita: avlu, tarihî bina, lobi ve sergi salonu; mevcut hedef işaretli"
      role="img"
    />
  );

  if (onToggle) {
    return (
      <button
        type="button"
        className="gazi-minimap"
        onClick={onToggle}
        aria-label={expanded ? "Mini haritayı küçült" : "Mini haritayı büyüt"}
        aria-expanded={expanded}
      >
        {content}
      </button>
    );
  }

  return <div className="gazi-minimap">{content}</div>;
}

export const WORLD_MAP_INFO = {
  courtyard: WORLD.courtyard,
  gallery: WORLD.gallery,
};
