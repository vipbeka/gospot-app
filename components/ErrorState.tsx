import { EmptyState } from './EmptyState';

type Props = { onRetry: () => void; title?: string };

export function ErrorState({ onRetry, title = 'This page could not load' }: Props) {
  return (
    <EmptyState
      icon="alert-circle-outline"
      iconLabel="Loading problem"
      tone="danger"
      title={title}
      body="Check your connection, then try again."
      action="Try again"
      onAction={onRetry}
    />
  );
}
