import { useCallback, useEffect, useState } from 'react';
import { healthService } from '../microservices/health/health.service';
import type { HealthProbeResult } from '../microservices/health/health.types';

export interface UseFirestoreHealthState {
  readonly health: HealthProbeResult | null;
  readonly checking: boolean;
  refreshHealth: () => Promise<void>;
}

export function useFirestoreHealth(): UseFirestoreHealthState {
  const [health, setHealth] = useState<HealthProbeResult | null>(null);
  const [checking, setChecking] = useState<boolean>(true);

  const refreshHealth = useCallback(async () => {
    setChecking(true);
    const res = await healthService.probeFirestore();
    if (res.data) {
      setHealth(res.data);
    }
    setChecking(false);
  }, []);

  useEffect(() => {
    void refreshHealth();
  }, [refreshHealth]);

  return {
    health,
    checking,
    refreshHealth,
  };
}
