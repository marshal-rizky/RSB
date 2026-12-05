import { useCallback, useEffect, useState } from 'react';
import type { ContentType, ContentTypes } from '../lib/api';
import { list, reorder } from './api';

/** One section's items, with load, local replace and move up/down (saved with action=reorder). */
export function useList<K extends ContentType>(type: K) {
  type Item = ContentTypes[K];
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await list(type));
      setError('');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [type]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const saved = (item: Item) =>
    setItems((all) => (all.some((x) => x.id === item.id) ? all.map((x) => (x.id === item.id ? item : x)) : [...all, item]));

  const removed = (id: string) => setItems((all) => all.filter((x) => x.id !== id));

  /** Swaps an item with its neighbour among the rows currently shown (search/filters may hide others). */
  const move = async (id: string, direction: -1 | 1, visibleIds: string[]) => {
    const neighbour = visibleIds[visibleIds.indexOf(id) + direction];
    if (!neighbour) return;
    const next = [...items];
    const a = next.findIndex((x) => x.id === id);
    const b = next.findIndex((x) => x.id === neighbour);
    [next[a], next[b]] = [next[b], next[a]];
    setItems(next);
    try {
      await reorder(type, next.map((x) => x.id));
    } catch (e) {
      setError(`Urutan gagal disimpan: ${(e as Error).message}`);
      void reload();
    }
  };

  return { items, setItems, loading, error, setError, reload, saved, removed, move };
}
