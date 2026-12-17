import type { ConnectionStatus, FirebaseProjectSummary, ServiceResponse } from '../../types/common.types';

export interface HealthProbeResult {
  readonly status: ConnectionStatus;
  readonly latencyMs: number | null;
  readonly checkedAtMs: number;
  readonly project: FirebaseProjectSummary;
  readonly errorMessage: string | null;
}

export interface HealthServiceContract {
  probeFirestore(): Promise<ServiceResponse<HealthProbeResult>>;
}
