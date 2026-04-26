"use client";

import { ArtworkPanel } from "./components/ArtworkPanel";
import { CharacterSelect } from "./components/CharacterSelect";
import { EncyclopediaPanel } from "./components/EncyclopediaPanel";
import { ExpandedMapModal } from "./components/ExpandedMapModal";
import { FpsCounter } from "./components/FpsCounter";
import { GameCanvas } from "./components/GameCanvas";
import { Hud } from "./components/Hud";
import { InteractionPrompt } from "./components/InteractionPrompt";
import { LoadingScreen } from "./components/LoadingScreen";
import { MiniMap } from "./components/MiniMap";
import { RoomTransition } from "./components/RoomTransition";
import { VolumeControl } from "./components/VolumeControl";
import { useMuseumGame } from "./hooks/useMuseumGame";

export default function MuseumGame() {
  const game = useMuseumGame();

  if (game.loading) {
    return <LoadingScreen loadingPercent={game.loadingPercent} />;
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0f0e0d]">
      <div className="museum-lighting" />

      {game.gameState === "charSelect" && (
        <CharacterSelect
          artworkCount={game.totalArtworks}
          onEnter={() => game.setGameState("playing")}
        />
      )}

      <GameCanvas
        canvasRef={game.canvasRef}
        onMouseDown={game.handleCanvasMouseDown}
      />

      {game.gameState === "playing" && (
        <>
          <FpsCounter visible={game.showFps} fps={game.currentFps} />
          <RoomTransition roomName={game.showRoomTransition} />

          {game.nearArtwork && !game.artworkPanelOpen && (
            <div className="artwork-label" key={game.nearArtwork.id}>
              <div className="artwork-label-title">{game.nearArtwork.title}</div>
              <div className="artwork-label-artist">
                {game.nearArtwork.artist}, {game.nearArtwork.year}
              </div>
            </div>
          )}

          <InteractionPrompt
            visible={Boolean(game.nearArtwork) && !game.artworkPanelOpen}
          />

          <Hud
            roomName={game.roomName}
            viewedCount={game.viewedArtworks.size}
            totalArtworks={game.totalArtworks}
            timeSpent={game.timeSpent}
            showControls={game.showControls}
            onShowControls={game.setShowControls}
            onOpenEncyclopedia={() => game.setIsEncyclopediaOpen(true)}
          />

          <div className="fixed top-5 right-5 z-[150] flex flex-col gap-3">
            <VolumeControl
              isMuted={game.isMuted}
              volumeLevel={game.volumeLevel}
              onMuteToggle={game.handleMuteToggle}
              onVolumeChange={game.handleVolumeChange}
            />
            <MiniMap
              canvasRef={game.minimapRef}
              onToggle={() => game.setIsMapExpanded((current) => !current)}
            />
          </div>
        </>
      )}

      <ArtworkPanel
        artwork={game.activeArtwork}
        isOpen={game.artworkPanelOpen}
        onClose={game.closeArtworkPanel}
      />

      {game.isMapExpanded && game.gameState === "playing" && (
        <ExpandedMapModal
          canvasRef={game.expandedMapRef}
          onClose={game.closeExpandedMap}
        />
      )}

      {game.isEncyclopediaOpen && (
        <EncyclopediaPanel
          artworks={game.filteredArtworks}
          viewedCount={game.viewedArtworks.size}
          totalArtworks={game.totalArtworks}
          searchQuery={game.searchQuery}
          onSearchChange={game.setSearchQuery}
          onClose={game.closeEncyclopedia}
          onSelectArtwork={game.openArtworkFromArchive}
        />
      )}
    </div>
  );
}
