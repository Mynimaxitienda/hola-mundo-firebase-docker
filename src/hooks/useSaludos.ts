import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { saludoService } from '../microservices/saludo/saludo.service';
import type {
  CreateSaludoInput,
  Saludo,
  SaludoFilterMode,
  SaludoMetrics,
} from '../microservices/saludo/saludo.types';

export interface UseSaludosState {
  readonly saludos: readonly Saludo[];
  readonly filteredSaludos: readonly Saludo[];
  readonly metrics: SaludoMetrics;
  readonly filterMode: SaludoFilterMode;
  readonly searchQuery: string;
  readonly loading: boolean;
  readonly submitting: boolean;
  readonly fromCache: boolean;
  readonly hasPendingWrites: boolean;
  readonly errorMessage: string | null;
  readonly actionMessage: string | null;
  setFilterMode: (mode: SaludoFilterMode) => void;
  setSearchQuery: (value: string) => void;
  publishSaludo: (input: CreateSaludoInput) => Promise<boolean>;
  likeSaludo: (saludoId: string) => Promise<void>;
  toggleFeatured: (saludoId: string, currentValue: boolean) => Promise<void>;
  removeSaludo: (saludoId: string) => Promise<void>;
  clearActionMessage: () => void;
}

export function useSaludos(): UseSaludosState {
  const [saludos, setSaludos] = useState<readonly Saludo[]>([]);
  const [filterMode, setFilterMode] = useState<SaludoFilterMode>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [fromCache, setFromCache] = useState<boolean>(false);
  const [hasPendingWrites, setHasPendingWrites] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const seededRef = useRef<boolean>(false);

  useEffect(() => {
    const unsubscribe = saludoService.subscribeSaludos(
      (snapshot) => {
        setSaludos(snapshot.items);
        setFromCache(snapshot.fromCache);
        setHasPendingWrites(snapshot.hasPendingWrites);
        setLoading(false);
        setErrorMessage(null);

        if (snapshot.items.length === 0 && !snapshot.fromCache && !seededRef.current) {
          seededRef.current = true;
          void saludoService.ensureInitialSaludo();
        }
      },
      (err) => {
        setLoading(false);
        setErrorMessage(err.message);
      }
    );

    return () => {
      unsubscribe();
    };
  }, []);

  const filteredSaludos = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return saludos.filter((item) => {
      if (filterMode === 'featured' && !item.destacado) {
        return false;
      }
      if (normalizedQuery.length === 0) {
        return true;
      }
      return (
        item.mensaje.toLowerCase().includes(normalizedQuery) ||
        item.autor.toLowerCase().includes(normalizedQuery) ||
        item.entorno.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [saludos, filterMode, searchQuery]);

  const metrics = useMemo<SaludoMetrics>(() => {
    let totalLikes = 0;
    let featuredCount = 0;
    for (const item of saludos) {
      totalLikes += item.likes;
      if (item.destacado) {
        featuredCount += 1;
      }
    }
    return {
      total: saludos.length,
      totalLikes,
      featuredCount,
    };
  }, [saludos]);

  const publishSaludo = useCallback(async (input: CreateSaludoInput): Promise<boolean> => {
    setSubmitting(true);
    setErrorMessage(null);
    const response = await saludoService.createSaludo(input);
    setSubmitting(false);

    if (!response.ok) {
      setErrorMessage(response.error?.message ?? 'No se pudo guardar el saludo en Firestore.');
      return false;
    }

    setActionMessage('Saludo sincronizado en tiempo real con Cloud Firestore.');
    return true;
  }, []);

  const likeSaludo = useCallback(async (saludoId: string): Promise<void> => {
    const response = await saludoService.incrementLikes(saludoId);
    if (!response.ok) {
      setErrorMessage(response.error?.message ?? 'No se pudo registrar la reacción.');
    }
  }, []);

  const toggleFeatured = useCallback(
    async (saludoId: string, currentValue: boolean): Promise<void> => {
      const response = await saludoService.toggleFeatured(saludoId, !currentValue);
      if (!response.ok) {
        setErrorMessage(response.error?.message ?? 'No se pudo actualizar el estado destacado.');
      }
    },
    []
  );

  const removeSaludo = useCallback(async (saludoId: string): Promise<void> => {
    const response = await saludoService.deleteSaludo(saludoId);
    if (!response.ok) {
      setErrorMessage(response.error?.message ?? 'No se pudo eliminar el saludo.');
    } else {
      setActionMessage('Saludo eliminado de Cloud Firestore.');
    }
  }, []);

  const clearActionMessage = useCallback(() => {
    setActionMessage(null);
  }, []);

  return {
    saludos,
    filteredSaludos,
    metrics,
    filterMode,
    searchQuery,
    loading,
    submitting,
    fromCache,
    hasPendingWrites,
    errorMessage,
    actionMessage,
    setFilterMode,
    setSearchQuery,
    publishSaludo,
    likeSaludo,
    toggleFeatured,
    removeSaludo,
    clearActionMessage,
  };
}
