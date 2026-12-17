import { collection, getDocsFromServer, limit, query } from 'firebase/firestore';
import {
  db,
  getFirebaseProjectSummary,
  initializeAnalyticsSafely,
} from '../../config/firebase';
import type { ServiceResponse } from '../../types/common.types';
import type { HealthProbeResult, HealthServiceContract } from './health.types';

class FirestoreHealthService implements HealthServiceContract {
  async probeFirestore(): Promise<ServiceResponse<HealthProbeResult>> {
    const startedAt = performance.now();
    const analytics = await initializeAnalyticsSafely();
    const project = getFirebaseProjectSummary(analytics !== null);

    try {
      const probeQuery = query(collection(db, 'saludos'), limit(1));
      await getDocsFromServer(probeQuery);
      const latencyMs = Math.round(performance.now() - startedAt);

      const result: HealthProbeResult = {
        status: 'connected',
        latencyMs,
        checkedAtMs: Date.now(),
        project,
        errorMessage: null,
      };

      return { ok: true, data: result, error: null };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'No se pudo verificar la conexión con Firestore.';
      const offline = typeof navigator !== 'undefined' && !navigator.onLine;

      const result: HealthProbeResult = {
        status: offline ? 'offline' : 'error',
        latencyMs: null,
        checkedAtMs: Date.now(),
        project,
        errorMessage: message,
      };

      return {
        ok: false,
        data: result,
        error: { code: 'HEALTH_PROBE_FAILED', message },
      };
    }
  }
}

export const healthService: HealthServiceContract = new FirestoreHealthService();
