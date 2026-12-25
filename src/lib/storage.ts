import type { DuelRecord, Player, Settings } from '../types';
import { GAMES } from '../config/games';

const DUELS_KEY = 'sibsmas.duels.v1';
const SETTINGS_KEY = 'sibsmas.settings.v1';

export const DEFAULT_SETTINGS: Settings = {
  muted: false,
  reducedMotion: false,
  minWinRateGames: 3,
};

export function loadDuels(): DuelRecord[] {
  try {
    const raw = localStorage.getItem(DUELS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (d): d is DuelRecord =>
        !!d &&
        typeof d === 'object' &&
        typeof (d as DuelRecord).id === 'string' &&
        typeof (d as DuelRecord).challengerId === 'string' &&
        typeof (d as DuelRecord).defenderId === 'string',
    );
  } catch {
    return [];
  }
}

export function saveDuels(d: DuelRecord[]): void {
  try {
    localStorage.setItem(DUELS_KEY, JSON.stringify(d));
  } catch {
    /* storage unavailable / quota — the show must go on */
  }
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : DEFAULT_SETTINGS.muted,
      reducedMotion:
        typeof parsed.reducedMotion === 'boolean'
          ? parsed.reducedMotion
          : DEFAULT_SETTINGS.reducedMotion,
      minWinRateGames:
        typeof parsed.minWinRateGames === 'number' && Number.isFinite(parsed.minWinRateGames)
          ? Math.max(1, Math.round(parsed.minWinRateGames))
          : DEFAULT_SETTINGS.minWinRateGames,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(s: Settings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

type AskedDeck = 'trivia' | 'logo' | 'price' | 'spelling' | 'survey';
const askedKey = (deck: AskedDeck) => `sibsmas.${deck}.asked.v1`;

/** Ids of questions already asked at this event. */
export function loadAsked(deck: AskedDeck): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(askedKey(deck)) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveAsked(deck: AskedDeck, ids: string[]): void {
  try {
    localStorage.setItem(askedKey(deck), JSON.stringify(ids));
  } catch {
    /* ignore */
  }
}

export function exportDuelsJSON(duels: DuelRecord[]): string {
  return JSON.stringify(duels, null, 2);
}

function csvField(value: string | number | boolean | null | undefined): string {
  const s = value === null || value === undefined ? '' : String(value);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function exportDuelsCSV(duels: DuelRecord[], players: Player[]): string {
  const nameById = new Map(players.map((p) => [p.id, p.name]));
  const name = (id: string | null) => (id ? (nameById.get(id) ?? id) : '');
  const header = [
    'Sequence',
    'Timestamp',
    'Game',
    'Challenger',
    'Defender',
    'Score Challenger',
    'Score Defender',
    'Winner',
    'Tie',
    'Gift Transferred',
  ];
  const rows = [...duels]
    .sort((a, b) => a.sequence - b.sequence)
    .map((d) =>
      [
        d.sequence,
        d.timestamp,
        GAMES.find((g) => g.id === d.gameId)?.title ?? d.gameId,
        name(d.challengerId),
        name(d.defenderId),
        d.scoreChallenger,
        d.scoreDefender,
        d.tie ? 'Tie' : name(d.winnerId),
        d.tie ? 'yes' : 'no',
        d.giftTransferred === null ? 'not recorded' : d.giftTransferred ? 'yes' : 'no',
      ]
        .map(csvField)
        .join(','),
    );
  return [header.map(csvField).join(','), ...rows].join('\n') + '\n';
}

export function downloadFile(filename: string, content: string, mime: string): void {
  try {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    // Give the browser a beat to start the download before revoking.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    /* ignore */
  }
}
