import type { FC } from 'react';
import { Heart, Search, Star, Trash2, Inbox } from 'lucide-react';
import type { Saludo, SaludoFilterMode } from '../microservices/saludo/saludo.types';

export interface SaludosFeedProps {
  readonly saludos: readonly Saludo[];
  readonly loading: boolean;
  readonly fromCache: boolean;
  readonly hasPendingWrites: boolean;
  readonly filterMode: SaludoFilterMode;
  readonly searchQuery: string;
  readonly onFilterChange: (mode: SaludoFilterMode) => void;
  readonly onSearchChange: (value: string) => void;
  readonly onLike: (saludoId: string) => Promise<void>;
  readonly onToggleFeatured: (saludoId: string, currentValue: boolean) => Promise<void>;
  readonly onDelete: (saludoId: string) => Promise<void>;
  readonly onFocusComposer: () => void;
}

function formatDateTime(timestampMs: number): string {
  return new Intl.DateTimeFormat('es-ES', {
    dateStyle: 'short',
    timeStyle: 'medium',
  }).format(new Date(timestampMs));
}

export const SaludosFeed: FC<SaludosFeedProps> = ({
  saludos,
  loading,
  fromCache,
  hasPendingWrites,
  filterMode,
  searchQuery,
  onFilterChange,
  onSearchChange,
  onLike,
  onToggleFeatured,
  onDelete,
  onFocusComposer,
}) => {
  return (
    <section id="saludos" className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
            Flujo en tiempo real
          </h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>Sincronización activa vía Firestore onSnapshot</span>
            <span aria-hidden="true">·</span>
            <span className={fromCache ? 'text-orange-300' : 'text-emerald-300'}>
              {fromCache ? 'Lectura desde caché local' : 'Sincronizado con servidor'}
            </span>
            {hasPendingWrites && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-300">Escritura pendiente</span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-200/70"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filtrar saludos..."
              aria-label="Filtrar saludos"
              className="w-56 rounded-xl border border-amber-200/15 bg-[#090d1f] py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-orange-400 focus:outline-none"
            />
          </div>

          <div
            role="tablist"
            aria-label="Filtrar por categoría"
            className="inline-flex items-center gap-1 rounded-xl border border-amber-200/15 bg-[#090d1f] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filterMode === 'all'}
              onClick={() => onFilterChange('all')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                filterMode === 'all'
                  ? 'bg-orange-400/20 text-amber-200 border border-orange-400/40'
                  : 'text-slate-400 hover:text-amber-100 border border-transparent'
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterMode === 'featured'}
              onClick={() => onFilterChange('featured')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                filterMode === 'featured'
                  ? 'bg-orange-400/20 text-amber-200 border border-orange-400/40'
                  : 'text-slate-400 hover:text-amber-100 border border-transparent'
              }`}
            >
              Destacados
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((slot) => (
            <div
              key={slot}
              className="neon-glass h-36 rounded-2xl p-6 animate-pulse flex flex-col justify-between"
            >
              <div className="h-5 w-3/4 rounded bg-amber-200/10" />
              <div className="h-4 w-1/2 rounded bg-amber-200/5" />
            </div>
          ))}
        </div>
      ) : saludos.length === 0 ? (
        <div className="neon-glass rounded-2xl p-10 text-center">
          <Inbox className="mx-auto h-10 w-10 text-amber-300/85" aria-hidden="true" />
          <h3 className="mt-4 font-display text-lg font-semibold text-white">
            No hay saludos que coincidan
          </h3>
          <p className="mt-1.5 text-sm text-slate-400">
            Publica un nuevo “Hola Mundo” o limpia el filtro para visualizar los registros de Cloud Firestore.
          </p>
          <button
            type="button"
            onClick={onFocusComposer}
            className="neon-btn-primary mt-5 inline-flex items-center rounded-xl px-5 py-2.5 text-xs font-semibold cursor-pointer"
          >
            Crear primer saludo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {saludos.map((item) => (
            <article
              key={item.id}
              className="neon-glass-interactive rounded-2xl p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <p className="font-display text-lg font-semibold leading-snug text-white">
                    {item.mensaje}
                  </p>
                  <button
                    type="button"
                    onClick={() => void onToggleFeatured(item.id, item.destacado)}
                    title={item.destacado ? 'Quitar de destacados' : 'Marcar como destacado'}
                    aria-label={item.destacado ? 'Quitar de destacados' : 'Marcar como destacado'}
                    className={`shrink-0 rounded-lg p-2 transition-colors cursor-pointer ${
                      item.destacado
                        ? 'text-amber-300 bg-amber-400/15'
                        : 'text-slate-500 hover:text-amber-200 hover:bg-white/5'
                    }`}
                  >
                    <Star
                      className="h-4 w-4"
                      fill={item.destacado ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="font-medium text-amber-100">{item.autor}</span>
                  <span aria-hidden="true">·</span>
                  <span>Entorno {item.entorno}</span>
                  <span aria-hidden="true">·</span>
                  <time className="font-mono tabular-nums text-slate-400">
                    {formatDateTime(item.createdAtMs)}
                  </time>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-amber-300/10 pt-3.5">
                <button
                  type="button"
                  onClick={() => void onLike(item.id)}
                  className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-orange-400/12 hover:text-amber-200 transition-colors cursor-pointer"
                >
                  <Heart className="h-3.5 w-3.5 text-[#ff5c77]" aria-hidden="true" />
                  <span className="font-mono tabular-nums">{item.likes}</span>
                  <span>Apoyar</span>
                </button>

                <button
                  type="button"
                  onClick={() => void onDelete(item.id)}
                  aria-label={`Eliminar saludo de ${item.autor}`}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-slate-400 hover:bg-rose-500/15 hover:text-rose-300 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Eliminar</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
