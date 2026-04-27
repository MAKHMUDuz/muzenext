import type { NPC } from "../types/npc";

export function drawNPC(
  ctx: CanvasRenderingContext2D,
  npc: NPC,
  now: number,
): void {
  const isGuide = npc.type === "guide";
  const sway = !npc.moving ? Math.sin(now * 0.002 + npc.idleSwayOffset) * 0.15 : 0;
  const walkCycle = npc.moving ? Math.sin(npc.frame * Math.PI) : 0;
  const legSwing = walkCycle * 5;
  const armSwing = -walkCycle * 4;
  const bodyBob = Math.abs(walkCycle) * 1.2;

  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.beginPath();
  ctx.ellipse(npc.x, npc.y + 19, 11, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(sway, bodyBob);

  ctx.save();
  ctx.translate(npc.x - 5, npc.y + 2);
  ctx.rotate((legSwing * Math.PI) / 180);
  ctx.fillStyle = npc.pantsColor;
  ctx.beginPath();
  ctx.roundRect(-2.75, 0, 5.5, 13, 2);
  ctx.fill();
  ctx.fillStyle = "#1a1210";
  ctx.beginPath();
  ctx.roundRect(-3.75, 11, 7.5, 4, 1);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(npc.x + 5, npc.y + 2);
  ctx.rotate((-legSwing * Math.PI) / 180);
  ctx.fillStyle = npc.pantsColor;
  ctx.beginPath();
  ctx.roundRect(-2.75, 0, 5.5, 13, 2);
  ctx.fill();
  ctx.fillStyle = "#1a1210";
  ctx.beginPath();
  ctx.roundRect(-3.75, 11, 7.5, 4, 1);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = npc.shirtColor;
  ctx.beginPath();
  ctx.roundRect(npc.x - 9, npc.y - 20, 18, 20, [4, 4, 6, 6]);
  ctx.fill();

  if (isGuide) {
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.beginPath();
    ctx.roundRect(npc.x - 6, npc.y - 18, 12, 14, 2);
    ctx.fill();
    ctx.fillStyle = "#c9a962";
    ctx.beginPath();
    ctx.roundRect(npc.x + 2, npc.y - 15, 5, 6, 1);
    ctx.fill();
  } else {
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.beginPath();
    ctx.roundRect(npc.x - 4, npc.y - 19, 8, 6, 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(npc.x - 11, npc.y - 16);
  ctx.rotate((armSwing * Math.PI) / 180);
  ctx.fillStyle = npc.shirtColor;
  ctx.beginPath();
  ctx.roundRect(-2.25, 0, 4.5, 12, 2);
  ctx.fill();
  ctx.fillStyle = npc.skinColor;
  ctx.beginPath();
  ctx.roundRect(-2.25, 10, 4.5, 4, 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(npc.x + 11, npc.y - 16);
  ctx.rotate((-armSwing * Math.PI) / 180);
  ctx.fillStyle = npc.shirtColor;
  ctx.beginPath();
  ctx.roundRect(-2.25, 0, 4.5, 12, 2);
  ctx.fill();
  ctx.fillStyle = npc.skinColor;
  ctx.beginPath();
  ctx.roundRect(-2.25, 10, 4.5, 4, 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = npc.skinColor;
  ctx.beginPath();
  ctx.roundRect(npc.x - 3, npc.y - 25, 6, 6, 1);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(npc.x, npc.y - 36.5, 8, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (npc.dir === "down") {
    const eyeY = npc.y - 38.5;
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(npc.x - 5, eyeY, 3, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(npc.x + 5, eyeY, 3, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2a1810";
    ctx.beginPath();
    ctx.arc(npc.x - 5, eyeY, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(npc.x + 5, eyeY, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(npc.x - 4.2, eyeY - 0.8, 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(npc.x + 5.8, eyeY - 0.8, 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(npc.x, eyeY + 9, 3.5, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else if (npc.dir === "left" || npc.dir === "right") {
    const sideOffset = npc.dir === "left" ? -1 : 1;
    const eyeX = npc.x + sideOffset * 4;
    const eyeY = npc.y - 38.5;
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(eyeX, eyeY, 3.5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2a1810";
    ctx.beginPath();
    ctx.arc(eyeX + sideOffset * 0.5, eyeY, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(eyeX + sideOffset, eyeY - 0.8, 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = npc.skinColor;
    ctx.beginPath();
    ctx.ellipse(npc.x - sideOffset * 7, eyeY + 2, 3, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = npc.hairColor;
  ctx.beginPath();
  ctx.ellipse(npc.x, npc.y - 40, 8.5, 6, 0, Math.PI, 2 * Math.PI);
  ctx.fill();

  if (isGuide) {
    ctx.fillStyle = "#c9a962";
    ctx.beginPath();
    ctx.roundRect(npc.x - 10, npc.y - 44, 20, 5, 2);
    ctx.fill();
    ctx.fillStyle = npc.hairColor;
    ctx.beginPath();
    ctx.ellipse(npc.x, npc.y - 40, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.roundRect(npc.x - 10, npc.y - 43, 5, 10, [3, 0, 0, 3]);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(npc.x + 5, npc.y - 43, 5, 10, [0, 3, 3, 0]);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(npc.x, npc.y - 44, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  if (npc.speechTimer !== undefined && npc.speechTimer > 0 && npc.speechText) {
    const fadeAlpha = Math.min(1, npc.speechTimer / 60);
    const bubbleY = npc.y - 55 + bodyBob;
    ctx.font = "10px Georgia, serif";
    const textWidth = ctx.measureText(npc.speechText).width;
    ctx.globalAlpha = fadeAlpha;
    ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
    ctx.beginPath();
    ctx.roundRect(npc.x - textWidth / 2 - 8, bubbleY - 12, textWidth + 16, 22, 6);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(npc.x - 4, bubbleY + 10);
    ctx.lineTo(npc.x, bubbleY + 16);
    ctx.lineTo(npc.x + 4, bubbleY + 10);
    ctx.fill();
    ctx.fillStyle = "#1a1816";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(npc.speechText, npc.x, bubbleY - 2);
    ctx.globalAlpha = 1;
  }
}
