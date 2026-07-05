import { StatusState } from './StatusState';

interface ErrorStateProps {
  title: string;
  description: string;
}

export function ErrorState({ title, description }: ErrorStateProps) {
  return <StatusState tone="error" title={title} description={description} />;
}
