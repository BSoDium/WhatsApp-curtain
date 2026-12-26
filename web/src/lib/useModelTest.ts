import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch } from './api';
import { subscribeControlEvents } from './controlEvents';
import { errorMessage } from './errorMessage';
import type { ModelTestStatus } from './types';

const PATH = '/api/llm/model-test';

export interface ModelTestControls {
  // Null until loaded, or when it couldn't be.
  status: ModelTestStatus | null;
  error: string | null;
  start: () => void;
  stop: () => void;
}

/** The server's one test of the API models, live over SSE. It runs there, so leaving the page doesn't stop it. */
export function useModelTest(): ModelTestControls {
  const [status, setStatus] = useState<ModelTestStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Answers can arrive out of order, and only the last one asked for is current.
  const latest = useRef(0);

  const request = useCallback(async function request(init?: Parameters<typeof apiFetch>[1]): Promise<void> {
    const id = ++latest.current;
    const next = await apiFetch<ModelTestStatus>(PATH, init);
    if (id === latest.current) setStatus(next);
  }, []);

  function act(failure: string, init: Parameters<typeof apiFetch>[1]): void {
    setError(null);
    request(init).catch((err: unknown) => {
      console.error(failure, err);
      setError(`${failure} ${errorMessage(err)}`);
    });
  }

  useEffect(() => {
    const refresh = () => request().catch((err: unknown) => console.error('Could not load the model test', err));
    void refresh();
    return subscribeControlEvents({
      onTopic: (topic) => {
        if (topic === 'model-test' || topic === 'settings') void refresh();
      },
    });
  }, [request]);

  return {
    status,
    error,
    start: () => act('The test did not start.', { method: 'POST', headers: { 'Content-Type': 'application/json' } }),
    stop: () => act('The test did not stop.', { method: 'DELETE' }),
  };
}
