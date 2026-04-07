import { get, set, del, keys } from 'idb-keyval';

export interface OfflineAction {
  id: string;
  type: 'goods_receipt' | 'count_item' | 'waste_item' | 'transfer_receive' | 'unknown';
  payload: Record<string, unknown>;
  createdAt: string;
  syncStatus: 'pending' | 'syncing' | 'synced' | 'failed';
  retryCount: number;
}

const QUEUE_PREFIX = 'sync_';

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export async function addToSyncQueue(action: Pick<OfflineAction, 'type' | 'payload'>): Promise<string> {
  const id = generateId();
  const entry: OfflineAction = {
    id,
    type: action.type,
    payload: action.payload,
    createdAt: new Date().toISOString(),
    syncStatus: 'pending',
    retryCount: 0,
  };
  await set(`${QUEUE_PREFIX}${id}`, entry);
  return id;
}

export async function getQueueItems(): Promise<OfflineAction[]> {
  const allKeys = await keys();
  const queueKeys = allKeys.filter((k) => String(k).startsWith(QUEUE_PREFIX));
  const items: OfflineAction[] = [];
  for (const key of queueKeys) {
    const item = await get<OfflineAction>(key);
    if (item) items.push(item);
  }
  return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function updateQueueItem(id: string, updates: Partial<OfflineAction>): Promise<void> {
  const item = await get<OfflineAction>(`${QUEUE_PREFIX}${id}`);
  if (item) {
    await set(`${QUEUE_PREFIX}${id}`, { ...item, ...updates });
  }
}

export async function removeQueueItem(id: string): Promise<void> {
  await del(`${QUEUE_PREFIX}${id}`);
}

export async function getPendingCount(): Promise<number> {
  const items = await getQueueItems();
  return items.filter((i) => i.syncStatus === 'pending' || i.syncStatus === 'failed').length;
}

export async function getFailedItems(): Promise<OfflineAction[]> {
  const items = await getQueueItems();
  return items.filter((i) => i.syncStatus === 'failed');
}
