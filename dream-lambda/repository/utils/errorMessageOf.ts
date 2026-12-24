import { toErrorMessage } from '@/utils';

export function errorMessageOf(err: unknown) {
  return err instanceof Error ? toErrorMessage(err) : 'Unknown error';
}
