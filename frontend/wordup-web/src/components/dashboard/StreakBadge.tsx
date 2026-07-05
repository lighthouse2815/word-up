import streakNoteSticker from '../../assets/wordup_notebook_asset_pack/stickers/streak-note.svg';
import { StatNoteCard } from './StatNoteCard';

type StreakBadgeProps = {
  value: number;
  label?: string;
};

export function StreakBadge({
  value,
  label = 'Streak',
}: StreakBadgeProps) {
  return (
    <StatNoteCard
      backgroundSrc={streakNoteSticker}
      className="-rotate-[2.5deg]"
      label={label}
      value={`${value} ngày`}
      variant="green"
    />
  );
}
