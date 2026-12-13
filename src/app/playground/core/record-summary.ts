import { GameInfo } from '../game.model';
import { PlaygroundStrings } from '../playground-strings';
import { GameRecord, GameStats } from './records.service';
import { formatTime } from './stopwatch';

/** Texto curto do desempenho local exibido no card do jogo */
export function summarizeRecord(
  game: GameInfo,
  text: PlaygroundStrings,
  best: (slot: string) => GameRecord | null,
  stats: () => GameStats,
): string {
  const record = game.record;
  if (record.type === 'played') {
    const played = stats().played;
    return played ? text.gamesPlayed(played) : text.noRecord;
  }
  const format = (value: number) => (record.format === 'time' ? formatTime(value) : String(value));
  const levels = text.levels as Record<string, string>;
  const parts = record.slots
    .map((slot) => ({ slot, best: best(slot) }))
    .filter((entry) => entry.best !== null)
    .map((entry) => (levels[entry.slot] ? `${levels[entry.slot]}: ${format(entry.best!.value)}` : format(entry.best!.value)));
  return parts.length ? parts.join(' · ') : text.noRecord;
}
