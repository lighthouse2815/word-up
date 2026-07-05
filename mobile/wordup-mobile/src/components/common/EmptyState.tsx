import { StatusState } from './StatusState';

interface EmptyStateProps {
  title: string;
  description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return <StatusState tone="empty" title={title} description={description} />;
}
