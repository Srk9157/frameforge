
import "server-only";

const STUDIO_OWNER_IDS = new Set([
  "3xUNbnd73Z1Yh2LItM9ciZu5RWrWS1j6",
  "P45E5ZjlRGoYPTAcchy20ccpnD4ZeUgj",
]);

export function isStudioOwner(userId: string): boolean {
  return STUDIO_OWNER_IDS.has(userId);
}
