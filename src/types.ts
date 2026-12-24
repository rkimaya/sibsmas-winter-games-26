export type GameId = 'logo' | 'spelling' | 'price' | 'sing' | 'survey' | 'trivia';

export interface Player {
  id: string;
  name: string;
  /** main outfit / identity color */
  color: string;
  skin: string;
  hair: string;
  accessory: 'hat' | 'scarf' | 'earmuffs' | 'bow' | 'glasses' | 'none';
  /** Optional path to a custom caricature image, e.g. "avatars/mom.png" in /public.
      When set, it replaces the built-in illustrated avatar everywhere. */
  avatar?: string;
  /** Where the person is inside a full-body avatar image, in image pixels. */
  art?: AvatarArt;
}

export interface AvatarArt {
  width: number;
  height: number;
  /** top of the head or hat (antlers may poke above), and the soles of the shoes */
  top: number;
  bottom: number;
  /** middle of the stance, so they stand centered on their shadow */
  feetX: number;
  /** circle around the face, for round portraits */
  face: { x: number; y: number; size: number };
}

export interface DuelRecord {
  id: string;
  challengerId: string;
  defenderId: string;
  gameId: GameId;
  winnerId: string | null;
  loserId: string | null;
  tie: boolean;
  scoreChallenger: number;
  scoreDefender: number;
  /** null = host chose not to record whether the gift changed hands */
  giftTransferred: boolean | null;
  timestamp: string;
  sequence: number;
}

export interface GameResult {
  scoreA: number; // challenger
  scoreB: number; // defender
  winnerId: string | null;
  tie: boolean;
}

export interface GameProps {
  playerA: Player; // challenger
  playerB: Player; // defender / gift owner
  onFinish: (result: GameResult) => void;
  onExit: () => void;
}

export interface Settings {
  muted: boolean;
  reducedMotion: boolean;
  minWinRateGames: number;
}
