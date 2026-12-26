import { useEffect, useState } from 'react';
import { apiFetch } from './api';
import { rawErrorMessage } from './errorMessage';

export interface InstalledModel {
  name: string;
  // null for a provider that doesn't report model sizes.
  sizeBytes: number | null;
}

// models is null until the source has answered, so the model fields fall back to free text instead of an empty picker.
export interface ModelList {
  models: InstalledModel[] | null;
  // As the server worded it, since Settings tells a refused key by it.
  error: string | null;
  loading: boolean;
}

const MODEL_ENDPOINTS = { ollama: '/api/ollama/models', api: '/api/llm/models' };
const NOTHING_LISTED: ModelList = { models: null, error: null, loading: false };

// A null sourceKey means the source isn't in use; a changed one asks again, so the list follows the server being edited.
export function useInstalledModels(source: keyof typeof MODEL_ENDPOINTS, sourceKey: string | null): ModelList {
  const [list, setList] = useState(NOTHING_LISTED);

  useEffect(() => {
    if (sourceKey === null) {
      setList(NOTHING_LISTED);
      return;
    }
    // The previous list stays until the new one answers, so a field being used isn't swapped for another.
    setList(({ models }) => ({ models, error: null, loading: true }));
    let cancelled = false;
    apiFetch<{ models: InstalledModel[] }>(MODEL_ENDPOINTS[source])
      .then(({ models }) => !cancelled && setList({ models, error: null, loading: false }))
      .catch((err: unknown) => !cancelled && setList({ models: null, error: rawErrorMessage(err), loading: false }));
    return () => {
      cancelled = true;
    };
  }, [source, sourceKey]);

  return list;
}
