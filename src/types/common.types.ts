export type ConnectionStatus = 'connecting' | 'connected' | 'offline' | 'error';

export type RuntimeMode = 'development' | 'production';

export interface ServiceError {
  readonly code: string;
  readonly message: string;
}

export interface ServiceResponse<T> {
  readonly ok: boolean;
  readonly data: T | null;
  readonly error: ServiceError | null;
}

export interface FirebaseProjectSummary {
  readonly projectId: string;
  readonly authDomain: string;
  readonly measurementId: string;
  readonly analyticsEnabled: boolean;
}
