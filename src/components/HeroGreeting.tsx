import type { FC } from 'react';
import { RefreshCw, Database, Cloud, Container } from 'lucide-react';
import type { HealthProbeResult } from '../microservices/health/health.types';
import type { Saludo, SaludoMetrics } from '../microservices/saludo/saludo.types';

export interface HeroGreetingProps {
  readonly latestSaludo: Saludo | null;
  readonly metrics: SaludoMetrics;
  readonly health: HealthProbeResult | null;
  readonly checkingHealth: boolean;
  readonly onRefreshHealth: () => void;
  readonly onFocusComposer: () => void;
}

function formatStatusLabel(health: HealthProbeResult | null, checking: boolean): string {
  if (checking && !health) {
    return 'Verificando enlace con Firestore';
  }
  if (!health) {
    return 'Inicializando cliente Firebase';
  }
  switch (health.status) {
    case 'connected':
      return 'Conectado a Cloud Firestore';
    case 'offline':
      return 'Modo sin conexión (caché local)';
    case 'error':
      return 'Error de permisos o red en Firestore';
    default:
      return 'Conectando a Cloud Firestore';
  }
}

export const HeroGreeting: FC<HeroGreetingProps> = ({
  latestSaludo,
  metrics,
  health,
  checkingHealth,
  onRefreshHealth,
  onFocusComposer,
}) => {
  const isConnected = health?.status === 'connected';
  const statusText = formatStatusLabel(health, checkingHealth);

  return (
    <section id="inicio" className="mx-auto max-w-6xl px-6 pt-12 pb-10 lg:pt-16 lg:pb-12">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-400 mb-5">
            <span className="font-medium text-amber-300">Proyecto holamundofiredocker</span>
            <span aria-hidden="true">·</span>
            <span className={isConnected ? 'text-emerald-300' : 'text-orange-300'}>
              {statusText}
            </span>
            {health?.latencyMs !== null && health?.latencyMs !== undefined && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-amber-200/90">
                  {health.latencyMs} ms
                </span>
              </>
            )}
          </div>

          <h1
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.08] neon-text-glow"
            style={{ textWrap: 'balance' }}
          >
            Hola Mundo desde{' '}
            <span className="bg-gradient-to-r from-[#ff4d6d] via-[#ff8a3d] to-[#ffd166] bg-clip-text text-transparent">
              Cloud Firestore
            </span>{' '}
            y Docker
          </h1>

          <p className="mt-4 font-display text-lg font-medium text-[#ff8c42]">
            React 19 + TypeScript · Microservicios · Nginx Alpine
          </p>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            Aplicación web en producción con arquitectura desacoplada orientada a microservicios.
            Cada saludo se sincroniza en tiempo real con Firestore y se despliega en contenedores
            Docker o Firebase Hosting.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onFocusComposer}
              className="neon-btn-primary inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              Publicar saludo en vivo
            </button>
            <button
              type="button"
              onClick={onRefreshHealth}
              disabled={checkingHealth}
              className="neon-btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 text-amber-300 ${checkingHealth ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Probar conexión Firestore</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 flex">
          <div className="neon-glass animate-subtle-float w-full rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 border-b border-amber-300/12 pb-4">
                <span className="text-xs font-medium text-amber-300">
                  Último saludo sincronizado
                </span>
                <span className="font-mono text-xs tabular-nums text-orange-200/70">
                  colección /saludos
                </span>
              </div>

              <div className="py-7">
                {latestSaludo ? (
                  <>
                    <p className="font-display text-2xl sm:text-3xl font-semibold leading-snug text-white">
                      “{latestSaludo.mensaje}”
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="font-medium text-amber-100">{latestSaludo.autor}</span>
                      <span aria-hidden="true">·</span>
                      <span>Entorno {latestSaludo.entorno}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-amber-300">
                        {latestSaludo.likes} votos
                      </span>
                    </div>
                  </>
                ) : (
                  <p className="font-display text-2xl font-semibold text-amber-100">
                    “¡Hola Mundo!”
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-amber-300/12 pt-5">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Database className="h-3.5 w-3.5 text-[#ff7a2f]" aria-hidden="true" />
                  <span>Saludos</span>
                </div>
                <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-white">
                  {metrics.total}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Cloud className="h-3.5 w-3.5 text-[#ffb820]" aria-hidden="true" />
                  <span>Destacados</span>
                </div>
                <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-white">
                  {metrics.featuredCount}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Container className="h-3.5 w-3.5 text-[#ff5c77]" aria-hidden="true" />
                  <span>Votos</span>
                </div>
                <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-white">
                  {metrics.totalLikes}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
