import type { Neighbor, PhoneNode, RankedNeighbor, RoutePlan } from './types';
import { clamp } from './format';
import { nearestNeighborOrder } from './risk';

export function rankNeighbors(neighbors: Neighbor[], ssi: number): RankedNeighbor[] {
  return neighbors
    .map((n) => {
      const reasons: string[] = [];
      let priority = 12;
      if (n.status === 'help') {
        priority += 120;
        reasons.push('Asked for help');
      }
      if (n.medicalPower) {
        priority += 30;
        reasons.push('Power-dependent medical gear');
      }
      if (n.senior) {
        priority += 18;
        reasons.push('65+');
      }
      if (n.livesAlone) {
        priority += 12;
        reasons.push('Lives alone');
      }
      if (n.noVehicle) {
        priority += 10;
        reasons.push('No vehicle');
      }
      priority += clamp(400 - n.distanceM, 0, 400) / 40;
      priority += ssi * 0.12;
      if (n.status === 'safe') {
        priority -= 25;
        reasons.push('Already checked in');
      }
      const radians = (n.bearing * Math.PI) / 180;
      return {
        ...n,
        priority: Math.round(priority),
        reasons,
        x: Math.sin(radians) * n.distanceM,
        y: -Math.cos(radians) * n.distanceM,
      };
    })
    .sort((a, b) => b.priority - a.priority);
}

/** Balanced call tree: the person at the top calls the next two, and so on.
 *  With 6+ people this reaches everyone in three rounds instead of six calls. */
export function buildPhoneTree(ranked: RankedNeighbor[]): PhoneNode | null {
  if (ranked.length === 0) return null;
  const root: PhoneNode = { neighbor: ranked[0], children: [] };
  const queue: PhoneNode[] = [root];
  let index = 1;
  while (index < ranked.length) {
    const node = queue.shift();
    if (!node) break;
    for (let i = 0; i < 2 && index < ranked.length; i += 1) {
      const child: PhoneNode = { neighbor: ranked[index], children: [] };
      index += 1;
      node.children.push(child);
      queue.push(child);
    }
  }
  return root;
}

export function flattenTree(node: PhoneNode | null): { node: PhoneNode; depth: number }[] {
  const rows: { node: PhoneNode; depth: number }[] = [];
  const walk = (current: PhoneNode, depth: number) => {
    rows.push({ node: current, depth });
    for (const child of current.children) walk(child, depth + 1);
  };
  if (node) walk(node, 0);
  return rows;
}

export function treeDepth(node: PhoneNode | null): number {
  if (!node) return 0;
  return 1 + Math.max(0, ...node.children.map(treeDepth));
}

export function sweepRoute(ranked: RankedNeighbor[]): RoutePlan {
  const { order, distance } = nearestNeighborOrder(ranked.map((n) => ({ id: n.id, x: n.x, y: n.y })));
  const byId = new Map(ranked.map((n) => [n.id, n]));
  const sorted = order.map((id) => byId.get(id)!).filter(Boolean);
  const walkMinutes = (distance / 1000 / 4) * 60;
  return {
    order: sorted,
    distanceM: Math.round(distance),
    minutes: Math.round(walkMinutes + sorted.length * 2.5),
  };
}

export function gaps(ranked: RankedNeighbor[]) {
  const atRisk = ranked.filter((n) => n.senior || n.medicalPower || n.livesAlone);
  const unReached = atRisk.filter((n) => n.status === 'unknown');
  const far = atRisk.filter((n) => n.distanceM > 600);
  const helping = ranked.filter((n) => n.status === 'help');
  return { atRisk, unReached, far, help: helping };
}
