import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";

import { drawExpandedMap } from "../canvas/drawExpandedMap";
import { drawMinimap } from "../canvas/drawMinimap";
import { drawScene } from "../canvas/drawScene";
import {
  createInitialCameraState,
  createInitialPlayerState,
  MAP_HEIGHT,
  MAP_WIDTH,
  TILE_SIZE,
} from "../constants/game";
import {
  FPS_UPDATE_INTERVAL_MS,
  ROOM_TRANSITION_DURATION_MS,
  TIME_UPDATE_FRAME_INTERVAL,
} from "../constants/ui";
import { artworksData } from "../data/artworks";
import { ENTRY_HALL_NAME } from "../data/rooms";
import { buildMuseumWorld } from "../engine/mapBuilder";
import { findPath } from "../engine/pathfinding";
import { detectRoomName, findNearbyArtwork } from "../engine/roomDetection";
import { updateCamera } from "../engine/updateCamera";
import { updateNPCs } from "../engine/updateNPCs";
import { updatePlayer } from "../engine/updatePlayer";
import type { Artwork } from "../types/artwork";
import type { GamePhase, Gender } from "../types/game";
import type { Decoration } from "../types/decoration";
import type { NPC } from "../types/npc";
import type { Particle } from "../types/particle";
import { getWorldCoordinatesFromPointer } from "../utils/canvas";
import { formatElapsedTime } from "../utils/math";
import { useAssetLoader } from "./useAssetLoader";
import { useAudio } from "./useAudio";
import { useCanvasResize } from "./useCanvasResize";
import { useGameLoop } from "./useGameLoop";
import { useKeyboardControls } from "./useKeyboardControls";
import { useSyncedRefs } from "./useSyncedRefs";

const CAMERA_PAN_SPEED = 15;

export function useMuseumGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const minimapRef = useRef<HTMLCanvasElement>(null);
  const minimapBackgroundRef = useRef<HTMLCanvasElement | null>(null);
  const expandedMapRef = useRef<HTMLCanvasElement>(null);
  const expandedMapBackgroundRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const prevNearArtworkRef = useRef<number | null>(null);
  const roomTransitionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const playerRef = useRef(createInitialPlayerState());
  const cameraRef = useRef(createInitialCameraState());
  const mapRef = useRef<number[][]>([]);
  const decorationsRef = useRef<Decoration[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const npcsRef = useRef<NPC[]>([]);
  const startTimeRef = useRef(0);
  const artworkApproachRef = useRef(0);
  const frameCountRef = useRef(0);
  const fpsFramesRef = useRef(0);
  const fpsLastTimeRef = useRef(0);
  const prevRoomRef = useRef(ENTRY_HALL_NAME);

  const { loading, loadingPercent, loadedImagesRef } = useAssetLoader();
  const {
    audioRef,
    initAudio,
    isMuted,
    volumeLevel,
    handleVolumeChange,
    handleMuteToggle,
  } = useAudio();

  const [gameState, setGameState] = useState<GamePhase>("charSelect");
  const [gender] = useState<Gender>("male");
  const [viewedArtworks, setViewedArtworks] = useState<Set<number>>(new Set());
  const [activeArtwork, setActiveArtwork] = useState<Artwork | null>(null);
  const [isEncyclopediaOpen, setIsEncyclopediaOpen] = useState(false);
  const [isMapExpanded, setIsMapExpanded] = useState(false);
  const [roomName, setRoomName] = useState(ENTRY_HALL_NAME);
  const [timeSpent, setTimeSpent] = useState("00:00");
  const [nearArtwork, setNearArtwork] = useState<Artwork | null>(null);
  const [showControls, setShowControls] = useState(false);
  const [artworkPanelOpen, setArtworkPanelOpen] = useState(false);
  const [showRoomTransition, setShowRoomTransition] = useState<string | null>(null);
  const [showFps, setShowFps] = useState(false);
  const [currentFps, setCurrentFps] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  const uiStateRef = useSyncedRefs({
    gameState,
    activeArtwork,
    isEncyclopediaOpen,
    isMapExpanded,
    artworkPanelOpen,
    gender,
    viewedArtworks,
    nearArtwork,
    roomName,
  });

  useEffect(() => {
    const world = buildMuseumWorld();
    mapRef.current = world.map;
    decorationsRef.current = world.decorations;
    particlesRef.current = world.particles;
    npcsRef.current = world.npcs;
  }, []);

  useEffect(() => {
    return () => {
      if (roomTransitionTimeoutRef.current) {
        clearTimeout(roomTransitionTimeoutRef.current);
      }
    };
  }, []);

  useCanvasResize(canvasRef);

  const closeArtworkPanel = () => {
    setActiveArtwork(null);
    setArtworkPanelOpen(false);
  };

  const openArtwork = (artwork: Artwork) => {
    setActiveArtwork(artwork);
    setArtworkPanelOpen(true);
    setViewedArtworks((current) => {
      if (current.has(artwork.id)) {
        return current;
      }

      const next = new Set(current);
      next.add(artwork.id);
      return next;
    });
  };

  const closeEncyclopedia = () => {
    setIsEncyclopediaOpen(false);
  };

  const closeExpandedMap = () => {
    setIsMapExpanded(false);
  };

  const openArtworkFromArchive = (artwork: Artwork) => {
    setIsEncyclopediaOpen(false);
    openArtwork(artwork);
  };

  useKeyboardControls({
    keysRef,
    initAudio,
    uiStateRef,
    setIsMapExpanded,
    setShowFps,
    onCloseArtworkPanel: closeArtworkPanel,
    onCloseEncyclopedia: closeEncyclopedia,
    onCloseExpandedMap: closeExpandedMap,
  });

  const handleCanvasMouseDown = (event: MouseEvent<HTMLCanvasElement>) => {
    initAudio();

    if (
      uiStateRef.current.gameState !== "playing" ||
      uiStateRef.current.activeArtwork ||
      uiStateRef.current.isEncyclopediaOpen ||
      uiStateRef.current.isMapExpanded
    ) {
      return;
    }

    const canvas = canvasRef.current;
    const rect = canvas?.getBoundingClientRect();
    if (
      !canvas ||
      !rect ||
      rect.width <= 0 ||
      rect.height <= 0 ||
      mapRef.current.length === 0
    ) {
      return;
    }

    const { worldX, worldY } = getWorldCoordinatesFromPointer(
      event.clientX,
      event.clientY,
      rect,
      cameraRef.current,
      canvas.width,
      canvas.height,
    );
    const startTileX = Math.floor(playerRef.current.x / TILE_SIZE);
    const startTileY = Math.floor(playerRef.current.y / TILE_SIZE);
    const targetTileX = Math.floor(worldX / TILE_SIZE);
    const targetTileY = Math.floor(worldY / TILE_SIZE);

    if (
      targetTileX < 0 ||
      targetTileX >= MAP_WIDTH ||
      targetTileY < 0 ||
      targetTileY >= MAP_HEIGHT
    ) {
      return;
    }

    if (mapRef.current[targetTileY]?.[targetTileX] === 1) {
      return;
    }

    const path = findPath(
      { x: startTileX, y: startTileY },
      { x: targetTileX, y: targetTileY },
      mapRef.current,
    );

    if (path && path.length > 1) {
      playerRef.current.path = path.slice(1);
      playerRef.current.targetX = playerRef.current.path[0].x * TILE_SIZE + TILE_SIZE / 2;
      playerRef.current.targetY = playerRef.current.path[0].y * TILE_SIZE + TILE_SIZE / 2;
      playerRef.current.moving = true;
    }
  };

  useGameLoop(
    gameState === "playing",
    () => {
      startTimeRef.current = Date.now();
      fpsLastTimeRef.current = Date.now();
      fpsFramesRef.current = 0;
      frameCountRef.current = 0;
      prevRoomRef.current = roomName;
    },
    () => {
      const canvas = canvasRef.current;
      if (!canvas || mapRef.current.length === 0) {
        return;
      }

      const frameNow = Date.now();
      const uiState = uiStateRef.current;
      let nearArtworkForDraw = uiState.nearArtwork;
      let skipWorldUpdate = false;

      if (keysRef.current.e && uiState.artworkPanelOpen) {
        keysRef.current.e = false;
        closeArtworkPanel();
        skipWorldUpdate = true;
      }

      const interactionBlocked =
        uiState.activeArtwork !== null ||
        uiState.isEncyclopediaOpen ||
        uiState.isMapExpanded;

      if (!skipWorldUpdate && !interactionBlocked) {
        frameCountRef.current += 1;

        if (keysRef.current.arrowup) {
          cameraRef.current.panOffsetY = (cameraRef.current.panOffsetY ?? 0) - CAMERA_PAN_SPEED;
        } else if (keysRef.current.arrowdown) {
          cameraRef.current.panOffsetY = (cameraRef.current.panOffsetY ?? 0) + CAMERA_PAN_SPEED;
        } else if (keysRef.current.arrowleft) {
          cameraRef.current.panOffsetX = (cameraRef.current.panOffsetX ?? 0) - CAMERA_PAN_SPEED;
        } else if (keysRef.current.arrowright) {
          cameraRef.current.panOffsetX = (cameraRef.current.panOffsetX ?? 0) + CAMERA_PAN_SPEED;
        }

        const { currentSpeed } = updatePlayer({
          player: playerRef.current,
          keys: keysRef.current,
          map: mapRef.current,
        });

        if (playerRef.current.moving) {
          audioRef.current.playFootstep(currentSpeed);
        } else {
          audioRef.current.resetFootstepTimer();
        }

        const tileX = Math.floor(playerRef.current.x / TILE_SIZE);
        const tileY = Math.floor(playerRef.current.y / TILE_SIZE);
        const currentRoom = detectRoomName(tileX, tileY);
        const nearbyArtwork = findNearbyArtwork(
          playerRef.current.x,
          playerRef.current.y,
          currentRoom,
        );
        nearArtworkForDraw = nearbyArtwork;

        if (nearbyArtwork?.id !== uiState.nearArtwork?.id) {
          setNearArtwork(nearbyArtwork);
        }

        if (nearbyArtwork) {
          artworkApproachRef.current = Math.min(1, artworkApproachRef.current + 0.03);
          if (prevNearArtworkRef.current !== nearbyArtwork.id) {
            audioRef.current.playProximityChime();
            prevNearArtworkRef.current = nearbyArtwork.id;
          }
        } else {
          artworkApproachRef.current = Math.max(0, artworkApproachRef.current - 0.02);
          if (artworkApproachRef.current < 0.01) {
            prevNearArtworkRef.current = null;
          }
        }

        if (keysRef.current.e) {
          if (nearbyArtwork) {
            openArtwork(nearbyArtwork);
          }
          keysRef.current.e = false;
        }

        particlesRef.current.forEach((particle) => {
          particle.y -= particle.speed;
          particle.x += Math.sin(frameNow / 1000 + particle.y) * 0.1;
          if (particle.y < 0) {
            particle.y = MAP_HEIGHT * TILE_SIZE;
            particle.x = Math.random() * MAP_WIDTH * TILE_SIZE;
          }
        });

        updateNPCs({
          npcs: npcsRef.current,
          player: playerRef.current,
          map: mapRef.current,
        });

        updateCamera({
          camera: cameraRef.current,
          player: playerRef.current,
          canvas,
          currentSpeed,
          artworkApproach: artworkApproachRef.current,
        });

        if (currentRoom !== uiState.roomName) {
          setRoomName(currentRoom);

          if (prevRoomRef.current !== currentRoom) {
            prevRoomRef.current = currentRoom;
            setShowRoomTransition(currentRoom);

            if (roomTransitionTimeoutRef.current) {
              clearTimeout(roomTransitionTimeoutRef.current);
            }

            roomTransitionTimeoutRef.current = setTimeout(() => {
              setShowRoomTransition(null);
            }, ROOM_TRANSITION_DURATION_MS);
          }
        }

        if (frameCountRef.current % TIME_UPDATE_FRAME_INTERVAL === 0) {
          const elapsedSeconds = Math.floor(
            (frameNow - startTimeRef.current) / 1000,
          );
          const nextTime = formatElapsedTime(elapsedSeconds);
          setTimeSpent((current) => (current === nextTime ? current : nextTime));
        }

        fpsFramesRef.current += 1;
        if (frameNow - fpsLastTimeRef.current >= FPS_UPDATE_INTERVAL_MS) {
          setCurrentFps(fpsFramesRef.current);
          fpsFramesRef.current = 0;
          fpsLastTimeRef.current = frameNow;
        }
      }

      // The encyclopedia covers the whole viewport and the expanded map sits
      // on a near-opaque backdrop, so the world canvas behind them is not
      // visible. Skip those draws while they are open instead of burning a
      // full-frame render every tick.
      const worldHidden = uiState.isEncyclopediaOpen || uiState.isMapExpanded;

      if (!worldHidden) {
        drawScene({
          canvas,
          camera: cameraRef.current,
          map: mapRef.current,
          decorations: decorationsRef.current,
          artworks: artworksData,
          npcs: npcsRef.current,
          particles: particlesRef.current,
          player: playerRef.current,
          viewedArtworks: uiState.viewedArtworks,
          nearArtwork: nearArtworkForDraw,
          artworkApproach: artworkApproachRef.current,
          loadedImages: loadedImagesRef.current,
          gender: uiState.gender,
          frameNow,
        });

        if (frameCountRef.current % 10 === 0) {
          drawMinimap(minimapRef.current, minimapBackgroundRef, {
            map: mapRef.current,
            viewedArtworks: uiState.viewedArtworks,
            npcs: npcsRef.current,
            player: playerRef.current,
            artworks: artworksData,
          });
        }
      }

      if (uiState.isMapExpanded) {
        drawExpandedMap(expandedMapRef.current, expandedMapBackgroundRef, {
          map: mapRef.current,
          viewedArtworks: uiState.viewedArtworks,
          npcs: npcsRef.current,
          player: playerRef.current,
          artworks: artworksData,
        });
      }
    },
  );

  const filteredArtworks = artworksData.filter((artwork) => {
    if (!viewedArtworks.has(artwork.id)) {
      return false;
    }

    if (!searchQuery) {
      return true;
    }

    const query = searchQuery.toLowerCase();
    return (
      artwork.title.toLowerCase().includes(query) ||
      artwork.artist.toLowerCase().includes(query) ||
      artwork.room.toLowerCase().includes(query)
    );
  });

  return {
    loading,
    loadingPercent,
    gameState,
    roomName,
    timeSpent,
    viewedArtworks,
    activeArtwork,
    isEncyclopediaOpen,
    isMapExpanded,
    nearArtwork,
    showControls,
    artworkPanelOpen,
    showRoomTransition,
    showFps,
    currentFps,
    isMuted,
    volumeLevel,
    searchQuery,
    filteredArtworks,
    totalArtworks: artworksData.length,
    canvasRef,
    minimapRef,
    expandedMapRef,
    setShowControls,
    setSearchQuery,
    setIsEncyclopediaOpen,
    setIsMapExpanded,
    setGameState,
    handleCanvasMouseDown,
    handleVolumeChange,
    handleMuteToggle,
    closeArtworkPanel,
    closeEncyclopedia,
    closeExpandedMap,
    openArtworkFromArchive,
  };
}
