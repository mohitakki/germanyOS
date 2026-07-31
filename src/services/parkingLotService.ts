const KEY = 'germany_os_parking_lot';

export interface ParkedIdea {
  id: string;
  text: string;
  createdAt: string;
}

export function loadParkingLot(): ParkedIdea[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  return [];
}

export function saveParkingLot(ideas: ParkedIdea[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(ideas));
  } catch {
    /* ignore */
  }
}

export function addParkedIdea(text: string): ParkedIdea[] {
  const trimmed = text.trim();
  if (!trimmed) return loadParkingLot();
  const next = [
    { id: `p-${Date.now()}`, text: trimmed, createdAt: new Date().toISOString() },
    ...loadParkingLot(),
  ].slice(0, 50);
  saveParkingLot(next);
  return next;
}

export function removeParkedIdea(id: string): ParkedIdea[] {
  const next = loadParkingLot().filter((i) => i.id !== id);
  saveParkingLot(next);
  return next;
}
