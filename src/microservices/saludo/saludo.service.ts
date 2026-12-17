import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import type { ServiceResponse } from '../../types/common.types';
import type {
  CreateSaludoInput,
  Saludo,
  SaludoEnvironment,
  SaludoServiceContract,
  SaludoSubscriptionSnapshot,
  UnsubscribeFn,
} from './saludo.types';

const COLLECTION_NAME = 'saludos';
const DEFAULT_LIMIT = 40;

function normalizeEnvironment(value: unknown): SaludoEnvironment {
  if (value === 'docker' || value === 'cloud' || value === 'local') {
    return value;
  }
  return 'cloud';
}

function extractTimestampMs(raw: unknown): number {
  if (raw instanceof Timestamp) {
    return raw.toMillis();
  }
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return raw;
  }
  return Date.now();
}

function mapDocumentToSaludo(
  snapshot: QueryDocumentSnapshot<DocumentData>,
  fromCache: boolean
): Saludo {
  const data = snapshot.data();
  const rawLikes = data['likes'];

  return {
    id: snapshot.id,
    mensaje: typeof data['mensaje'] === 'string' ? data['mensaje'] : 'Hola Mundo',
    autor: typeof data['autor'] === 'string' ? data['autor'] : 'Anónimo',
    entorno: normalizeEnvironment(data['entorno']),
    likes: typeof rawLikes === 'number' && Number.isFinite(rawLikes) ? rawLikes : 0,
    destacado: Boolean(data['destacado']),
    createdAtMs: extractTimestampMs(data['createdAt']),
    fromCache,
  };
}

function toServiceError(err: unknown, fallbackCode: string): { code: string; message: string } {
  if (err && typeof err === 'object' && 'code' in err && 'message' in err) {
    const code = String((err as { code: unknown }).code);
    const message = String((err as { message: unknown }).message);
    return { code, message };
  }
  if (err instanceof Error) {
    return { code: fallbackCode, message: err.message };
  }
  return { code: fallbackCode, message: 'Error inesperado al operar con Cloud Firestore.' };
}

class FirestoreSaludoService implements SaludoServiceContract {
  private readonly collectionRef = collection(db, COLLECTION_NAME);

  subscribeSaludos(
    onData: (snapshot: SaludoSubscriptionSnapshot) => void,
    onError: (error: Error) => void,
    maxItems: number = DEFAULT_LIMIT
  ): UnsubscribeFn {
    const q = query(this.collectionRef, orderBy('createdAt', 'desc'), limit(maxItems));

    return onSnapshot(
      q,
      { includeMetadataChanges: true },
      (querySnapshot) => {
        const items: Saludo[] = querySnapshot.docs.map((docSnap) =>
          mapDocumentToSaludo(docSnap, docSnap.metadata.fromCache)
        );
        onData({
          items,
          fromCache: querySnapshot.metadata.fromCache,
          hasPendingWrites: querySnapshot.metadata.hasPendingWrites,
        });
      },
      (firestoreError) => {
        onError(new Error(firestoreError.message));
      }
    );
  }

  async createSaludo(input: CreateSaludoInput): Promise<ServiceResponse<Saludo>> {
    const mensaje = input.mensaje.trim();
    const autor = input.autor.trim();

    if (mensaje.length < 2 || mensaje.length > 180) {
      return {
        ok: false,
        data: null,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'El mensaje debe tener entre 2 y 180 caracteres.',
        },
      };
    }

    if (autor.length < 2 || autor.length > 48) {
      return {
        ok: false,
        data: null,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'El nombre de autor debe tener entre 2 y 48 caracteres.',
        },
      };
    }

    try {
      const nowMs = Date.now();
      const docRef = await addDoc(this.collectionRef, {
        mensaje,
        autor,
        entorno: input.entorno,
        likes: 0,
        destacado: Boolean(input.destacado),
        createdAt: serverTimestamp(),
      });

      const created: Saludo = {
        id: docRef.id,
        mensaje,
        autor,
        entorno: input.entorno,
        likes: 0,
        destacado: Boolean(input.destacado),
        createdAtMs: nowMs,
        fromCache: false,
      };

      return { ok: true, data: created, error: null };
    } catch (err) {
      return {
        ok: false,
        data: null,
        error: toServiceError(err, 'FIRESTORE_CREATE_FAILED'),
      };
    }
  }

  async incrementLikes(saludoId: string): Promise<ServiceResponse<void>> {
    try {
      const targetRef = doc(db, COLLECTION_NAME, saludoId);
      await updateDoc(targetRef, {
        likes: increment(1),
      });
      return { ok: true, data: undefined, error: null };
    } catch (err) {
      return {
        ok: false,
        data: null,
        error: toServiceError(err, 'FIRESTORE_LIKE_FAILED'),
      };
    }
  }

  async toggleFeatured(saludoId: string, nextValue: boolean): Promise<ServiceResponse<void>> {
    try {
      const targetRef = doc(db, COLLECTION_NAME, saludoId);
      await updateDoc(targetRef, {
        destacado: nextValue,
      });
      return { ok: true, data: undefined, error: null };
    } catch (err) {
      return {
        ok: false,
        data: null,
        error: toServiceError(err, 'FIRESTORE_UPDATE_FAILED'),
      };
    }
  }

  async deleteSaludo(saludoId: string): Promise<ServiceResponse<void>> {
    try {
      const targetRef = doc(db, COLLECTION_NAME, saludoId);
      await deleteDoc(targetRef);
      return { ok: true, data: undefined, error: null };
    } catch (err) {
      return {
        ok: false,
        data: null,
        error: toServiceError(err, 'FIRESTORE_DELETE_FAILED'),
      };
    }
  }

  async ensureInitialSaludo(): Promise<ServiceResponse<boolean>> {
    try {
      const existing = await getDocs(query(this.collectionRef, limit(1)));
      if (!existing.empty) {
        return { ok: true, data: false, error: null };
      }

      await addDoc(this.collectionRef, {
        mensaje: '¡Hola Mundo desde Cloud Firestore y Docker!',
        autor: 'holamundofiredocker',
        entorno: 'cloud',
        likes: 1,
        destacado: true,
        createdAt: serverTimestamp(),
      });
      return { ok: true, data: true, error: null };
    } catch (err) {
      return {
        ok: false,
        data: null,
        error: toServiceError(err, 'FIRESTORE_SEED_FAILED'),
      };
    }
  }
}

export const saludoService: SaludoServiceContract = new FirestoreSaludoService();
