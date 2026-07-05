import { StatusState } from './StatusState';

interface LoadingStateProps {
  label?: string;
}

export function LoadingState({ label = 'Dang tai du lieu...' }: LoadingStateProps) {
  return (
    <StatusState
      tone="loading"
      title="Dang tai"
      description={label}
    />
  );
}
