import { MAP_HEIGHT, MAP_WIDTH } from "../constants/game";
import type { GridPoint } from "../types/player";

interface PathNode extends GridPoint {
  g: number;
  h: number;
  f: number;
  parent: PathNode | null;
}

export function findPath(
  start: GridPoint,
  target: GridPoint,
  grid: number[][],
): GridPoint[] | null {
  const openList: PathNode[] = [];
  const closedList = new Set<string>();

  const startNode: PathNode = {
    x: start.x,
    y: start.y,
    g: 0,
    h: Math.abs(start.x - target.x) + Math.abs(start.y - target.y),
    f: 0,
    parent: null,
  };

  startNode.f = startNode.g + startNode.h;
  openList.push(startNode);

  let iterations = 0;

  while (openList.length > 0 && iterations < 2000) {
    iterations += 1;

    let minIndex = 0;
    for (let index = 1; index < openList.length; index += 1) {
      if (openList[index].f < openList[minIndex].f) {
        minIndex = index;
      }
    }

    const current = openList.splice(minIndex, 1)[0];

    if (current.x === target.x && current.y === target.y) {
      const path: GridPoint[] = [];
      let node: PathNode | null = current;

      while (node) {
        path.push({ x: node.x, y: node.y });
        node = node.parent;
      }

      return path.reverse();
    }

    closedList.add(`${current.x},${current.y}`);

    const neighbors: GridPoint[] = [
      { x: current.x, y: current.y - 1 },
      { x: current.x, y: current.y + 1 },
      { x: current.x - 1, y: current.y },
      { x: current.x + 1, y: current.y },
    ];

    for (const neighbor of neighbors) {
      if (
        neighbor.x < 0 ||
        neighbor.x >= MAP_WIDTH ||
        neighbor.y < 0 ||
        neighbor.y >= MAP_HEIGHT
      ) {
        continue;
      }

      if (grid[neighbor.y][neighbor.x] === 1) {
        continue;
      }

      if (closedList.has(`${neighbor.x},${neighbor.y}`)) {
        continue;
      }

      const gScore = current.g + 1;
      let neighborNode = openList.find(
        (node) => node.x === neighbor.x && node.y === neighbor.y,
      );

      if (!neighborNode) {
        neighborNode = {
          x: neighbor.x,
          y: neighbor.y,
          g: gScore,
          h: Math.abs(neighbor.x - target.x) + Math.abs(neighbor.y - target.y),
          f: 0,
          parent: current,
        };
        neighborNode.f = neighborNode.g + neighborNode.h;
        openList.push(neighborNode);
      } else if (gScore < neighborNode.g) {
        neighborNode.g = gScore;
        neighborNode.f = neighborNode.g + neighborNode.h;
        neighborNode.parent = current;
      }
    }
  }

  return null;
}
