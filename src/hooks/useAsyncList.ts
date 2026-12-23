import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

/** Loads a list when the screen opens and whenever it regains focus. */
export function useAsyncList<T>(loader: () => Promise<T[]>) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setItems(await loader());
    setLoading(false);
  }, [loader]);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return { items, loading, reload };
}
