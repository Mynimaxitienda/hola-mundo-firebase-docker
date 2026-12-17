import type { ServiceResponse } from '../../types/common.types';

export type SaludoEnvironment = 'local' | 'docker' | 'cloud';

export type SaludoFilterMode = 'all' | 'featured';

export interface Saludo {
  readonly id: string;
  readonly mensaje: string;
  readonly autor: string;
  readonly entorno: SaludoEnvironment;
  readonly likes: number;
  readonly destacado: boolean;
  readonly createdAtMs: number;
  readonly fromCache: boolean;
}

export interface CreateSaludoInput {
  readonly mensaje: string;
  readonly autor: string;
  readonly entorno: SaludoEnvironment;
  readonly destacado?: boolean;
}

export interface SaludoSubscriptionSnapshot {
  readonly items: readonly Saludo[];
  readonly fromCache: boolean;
  readonly hasPendingWrites: boolean;
}

export interface SaludoMetrics {
  readonly total: number;
  readonly totalLikes: number;
  readonly featuredCount: number;
}

export type UnsubscribeFn = () => void;

export interface SaludoServiceContract {
  subscribeSaludos(
    onData: (snapshot: SaludoSubscriptionSnapshot) => void,
    onError: (error: Error) => void,
    maxItems?: number
  ): UnsubscribeFn;
  createSaludo(input: CreateSaludoInput): Promise<ServiceResponse<Saludo>>;
  incrementLikes(saludoId: string): Promise<ServiceResponse<void>>;
  toggleFeatured(saludoId: string, nextValue: boolean): Promise<ServiceResponse<void>>;
  deleteSaludo(saludoId: string): Promise<ServiceResponse<void>>;
  ensureInitialSaludo(): Promise<ServiceResponse<boolean>>;
}
