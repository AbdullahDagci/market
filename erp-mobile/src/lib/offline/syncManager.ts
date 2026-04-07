import apiClient from '../api/client';
import {
  getQueueItems,
  updateQueueItem,
  removeQueueItem,
  type OfflineAction,
} from './syncQueue';
import { SYNC_RETRY_COUNT, SYNC_RETRY_DELAY } from '../constants';

type SyncCallback = (status: 'syncing' | 'idle' | 'error', pending: number) => void;

let isSyncing = false;
let listeners: SyncCallback[] = [];

export function onSyncStatusChange(cb: SyncCallback): () => void {
  listeners.push(cb);
  return () => {
    listeners = listeners.filter((l) => l !== cb);
  };
}

function notify(status: 'syncing' | 'idle' | 'error', pending: number) {
  listeners.forEach((cb) => cb(status, pending));
}

async function processAction(action: OfflineAction): Promise<boolean> {
  try {
    const { url, method, data } = action.payload as {
      url?: string;
      method?: string;
      data?: unknown;
    };
    if (!url || !method) return false;

    await apiClient.request({ url, method, data });
    return true;
  } catch {
    return false;
  }
}

export async function syncQueue(): Promise<void> {
  if (isSyncing || !navigator.onLine) return;
  isSyncing = true;

  const items = await getQueueItems();
  const pending = items.filter(
    (i) => i.syncStatus === 'pending' || i.syncStatus === 'failed'
  );

  if (pending.length === 0) {
    isSyncing = false;
    notify('idle', 0);
    return;
  }

  notify('syncing', pending.length);

  for (const item of pending) {
    if (!navigator.onLine) break;

    await updateQueueItem(item.id, { syncStatus: 'syncing' });
    const success = await processAction(item);

    if (success) {
      await removeQueueItem(item.id);
    } else {
      const newRetry = item.retryCount + 1;
      if (newRetry >= SYNC_RETRY_COUNT) {
        await updateQueueItem(item.id, { syncStatus: 'failed', retryCount: newRetry });
      } else {
        await updateQueueItem(item.id, { syncStatus: 'pending', retryCount: newRetry });
        await new Promise((r) => setTimeout(r, SYNC_RETRY_DELAY));
      }
    }
  }

  const remaining = await getQueueItems();
  const stillPending = remaining.filter(
    (i) => i.syncStatus === 'pending' || i.syncStatus === 'failed'
  );

  isSyncing = false;
  notify(stillPending.length > 0 ? 'error' : 'idle', stillPending.length);
}

export function startAutoSync(): () => void {
  const handleOnline = () => syncQueue();
  window.addEventListener('online', handleOnline);

  const interval = setInterval(() => {
    if (navigator.onLine) syncQueue();
  }, 30000);

  syncQueue();

  return () => {
    window.removeEventListener('online', handleOnline);
    clearInterval(interval);
  };
}
