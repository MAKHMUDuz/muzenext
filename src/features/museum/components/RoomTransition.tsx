interface RoomTransitionProps {
  roomName: string | null;
}

export function RoomTransition({ roomName }: RoomTransitionProps) {
  if (!roomName) {
    return null;
  }

  return (
    <div className="room-transition">
      <div className="room-transition-name">{roomName}</div>
      <div className="room-transition-line" />
    </div>
  );
}
