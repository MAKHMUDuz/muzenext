import type { Gender } from "../types/game";
import type { PlayerState } from "../types/player";

interface DrawPlayerArgs {
  ctx: CanvasRenderingContext2D;
  player: PlayerState;
  gender: Gender;
}

export function drawPlayer({
  ctx,
  player,
  gender,
}: DrawPlayerArgs): void {
  const isFemale = gender === "female";
  const skinColor = isFemale ? "#f0c9a0" : "#d4a574";
  const hairColor = isFemale ? "#2c1810" : "#1a1008";
  const shirtColor = isFemale ? "#8b4a6b" : "#2c4a7c";
  const pantsColor = isFemale ? "#4a2840" : "#1a2a3a";
  const bounce = player.moving ? Math.sin(player.frame * Math.PI) * 1.5 : 0;
  const legSwing = player.moving ? Math.sin(player.frame * Math.PI) * 5 : 0;
  const armSwing = player.moving ? Math.sin(player.frame * Math.PI) * 4 : 0;

  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 18, 10, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(0, bounce);

  ctx.fillStyle = pantsColor;
  ctx.beginPath();
  ctx.roundRect(player.x - 6, player.y + 2, 5, 12 + legSwing, 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(player.x + 1, player.y + 2, 5, 12 - legSwing, 2);
  ctx.fill();

  ctx.fillStyle = "#1a1010";
  ctx.beginPath();
  ctx.roundRect(player.x - 7, player.y + 13 + legSwing, 6, 4, 1);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(player.x + 1, player.y + 13 - legSwing, 6, 4, 1);
  ctx.fill();

  ctx.fillStyle = shirtColor;
  ctx.beginPath();
  ctx.roundRect(player.x - 9, player.y - 20, 18, 23, [3, 3, 5, 5]);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.beginPath();
  ctx.roundRect(player.x - 3, player.y - 20, 6, 7, 2);
  ctx.fill();

  ctx.save();
  ctx.translate(player.x - 9, player.y - 17);
  ctx.rotate(armSwing * 0.04);
  ctx.fillStyle = shirtColor;
  ctx.beginPath();
  ctx.roundRect(-3, 0, 6, 14, 3);
  ctx.fill();
  ctx.fillStyle = skinColor;
  ctx.beginPath();
  ctx.roundRect(-2, 12, 5, 5, 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(player.x + 9, player.y - 17);
  ctx.rotate(-armSwing * 0.04);
  ctx.fillStyle = shirtColor;
  ctx.beginPath();
  ctx.roundRect(-3, 0, 6, 14, 3);
  ctx.fill();
  ctx.fillStyle = skinColor;
  ctx.beginPath();
  ctx.roundRect(-2, 12, 5, 5, 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = skinColor;
  ctx.beginPath();
  ctx.roundRect(player.x - 2, player.y - 22, 5, 5, 1);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(player.x, player.y - 30, 9, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  if (player.direction !== "up") {
    if (player.direction === "left" || player.direction === "right") {
      const earSide = player.direction === "left" ? -1 : 1;
      ctx.fillStyle = skinColor;
      ctx.beginPath();
      ctx.ellipse(player.x + earSide * 9, player.y - 30, 2.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = skinColor;
      ctx.beginPath();
      ctx.ellipse(player.x - 9, player.y - 30, 2.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(player.x + 9, player.y - 30, 2.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = hairColor;
  ctx.beginPath();
  ctx.ellipse(player.x, player.y - 32, 9, 9, 0, Math.PI, 2 * Math.PI);
  ctx.fill();

  if (isFemale) {
    ctx.beginPath();
    ctx.roundRect(player.x - 11, player.y - 38, 5, 20, 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(player.x + 6, player.y - 38, 5, 20, 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(player.x, player.y - 38, 10, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.roundRect(player.x - 10, player.y - 39, 4, 9, [2, 0, 0, 2]);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(player.x + 6, player.y - 39, 4, 9, [0, 2, 2, 0]);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(player.x, player.y - 38, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (player.direction !== "up") {
    const faceOffset =
      player.direction === "left" ? -2 : player.direction === "right" ? 2 : 0;

    if (player.direction === "left" || player.direction === "right") {
      const eyeX = player.direction === "right" ? player.x + 4 : player.x - 4;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.ellipse(eyeX, player.y - 31, 2.5, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1a1a2e";
      ctx.beginPath();
      ctx.arc(
        eyeX + (player.direction === "right" ? 0.5 : -0.5),
        player.y - 31,
        1.5,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.2)";
      ctx.lineWidth = 1;
      const noseX = player.direction === "right" ? player.x + 8 : player.x - 8;
      ctx.beginPath();
      ctx.moveTo(noseX, player.y - 28);
      ctx.lineTo(noseX + (player.direction === "right" ? 2 : -2), player.y - 26);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.ellipse(player.x - 4 + faceOffset, player.y - 31, 2.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(player.x + 4 + faceOffset, player.y - 31, 2.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1a1a2e";
      ctx.beginPath();
      ctx.arc(player.x - 4 + faceOffset, player.y - 31, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(player.x + 4 + faceOffset, player.y - 31, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(player.x - 3.5 + faceOffset, player.y - 31.5, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(player.x + 4.5 + faceOffset, player.y - 31.5, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      ctx.beginPath();
      ctx.ellipse(player.x + faceOffset, player.y - 27, 1.5, 1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.2)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(player.x + faceOffset, player.y - 23, 3, 0, Math.PI);
      ctx.stroke();
    }
  }

  if (player.direction === "down") {
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.roundRect(player.x - 5, player.y - 35, 4, 1.5, 1);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(player.x + 1, player.y - 35, 4, 1.5, 1);
    ctx.fill();
  }

  ctx.restore();
}
