import type { SceneSnapshot } from '@/engine/offline/offlineCache';
import { scenesAreDifferent } from '@/engine/offline/offlineCache';
import { persistScene } from '@/engine/offline/offlineCache';

export function createAutoSave(sceneId: string, intervalMs = 2000) {
  let lastSnapshot: SceneSnapshot | null = null;
  let pending: SceneSnapshot | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const flush = () => {
    if (pending && (!lastSnapshot || scenesAreDifferent(lastSnapshot, pending))) {
      lastSnapshot = pending;
      void persistScene(sceneId, pending);
    }
    pending = null;
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };

  const save = (snapshot: SceneSnapshot) => {
    pending = snapshot;
    if (timer === null) {
      timer = setTimeout(flush, intervalMs);
    }
  };

  save.flush = flush;
  return save;
}
