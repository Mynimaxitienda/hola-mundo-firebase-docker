import { useState, type FC } from 'react';
import { Layers, Container, GitBranch } from 'lucide-react';
import type { FirebaseProjectSummary } from '../types/common.types';

export interface ArchitectureOverviewProps {
  readonly project: FirebaseProjectSummary | null;
}

type StackTab = 'microservices' | 'docker' | 'cicd';

interface StackTabDetail {
  readonly id: StackTab;
  readonly label: string;
  readonly title: string;
  readonly summary: string;
  readonly files: readonly string[];
  readonly snippet: string;
}

const STACK_TABS: readonly StackTabDetail[] = [
  {
    id: 'microservices',
    label: 'Microservicios',
    title: 'Capa de servicios desacoplada por dominio',
    summary:
      'La interfaz nunca importa SDKs de Firestore directamente: consume contratos estrictos mediante saludoService y healthService.',
    files: [
      'src/microservices/saludo/saludo.types.ts',
      'src/microservices/saludo/saludo.service.ts',
      'src/microservices/health/health.service.ts',
      'src/hooks/useSaludos.ts',
    ],
    snippet: `export interface SaludoServiceContract {\n  subscribeSaludos(onData, onError, maxItems): UnsubscribeFn;\n  createSaludo(input: CreateSaludoInput): Promise<ServiceResponse<Saludo>>;\n  incrementLikes(saludoId: string): Promise<ServiceResponse<void>>;\n}`,
  },
  {
    id: 'docker',
    label: 'Docker & Nginx',
    title: 'Build multi-etapa con servidor Nginx Alpine',
    summary:
      'Compila el bundle estático de Vite en una etapa Node y sirve únicamente la carpeta dist/ con compresión gzip y fallback SPA.',
    files: ['Dockerfile', 'nginx.conf', 'docker-compose.yml', '.dockerignore'],
    snippet: `FROM node:22-alpine AS builder\nRUN npm ci && npm run build\n\nFROM nginx:1.27-alpine AS runtime\nCOPY --from=builder /app/dist /usr/share/nginx/html`,
  },
  {
    id: 'cicd',
    label: 'CI/CD & Hosting',
    title: 'Despliegue automatizado a Firebase Hosting',
    summary:
      'GitHub Actions inyecta los secretos VITE_FIREBASE_* en tiempo de build y publica dist/ hacia el proyecto holamundofiredocker.',
    files: ['.github/workflows/deploy-prod.yml', 'firebase.json', 'BLUEPRINT.md'],
    snippet: `uses: FirebaseExtended/action-hosting-deploy@v0\nwith:\n  repoToken: \${{ secrets.GITHUB_TOKEN }}\n  firebaseServiceAccount: \${{ secrets.FIREBASE_SERVICE_ACCOUNT }}\n  projectId: holamundofiredocker`,
  },
];

export const ArchitectureOverview: FC<ArchitectureOverviewProps> = ({ project }) => {
  const [activeTab, setActiveTab] = useState<StackTab>('microservices');
  const current = STACK_TABS.find((tab) => tab.id === activeTab) ?? STACK_TABS[0];

  return (
    <section id="arquitectura" className="mx-auto max-w-6xl px-6 py-12">
      <div className="neon-glass rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between border-b border-amber-300/12 pb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
              Arquitectura lista para producción
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Proyecto Firebase activo:{' '}
              <span className="font-mono text-amber-300">
                {project?.projectId ?? 'holamundofiredocker'}
              </span>
              {' · '}
              <span className="font-mono text-orange-200/80">
                {project?.measurementId ?? 'G-948N4SRVR2'}
              </span>
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Capas de arquitectura"
            className="inline-flex items-center gap-1 rounded-xl border border-amber-200/15 bg-[#090d1f] p-1 self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'microservices'}
              onClick={() => setActiveTab('microservices')}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'microservices'
                  ? 'bg-orange-400/20 text-amber-200 border border-orange-400/40'
                  : 'text-slate-400 hover:text-amber-100 border border-transparent'
              }`}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Microservicios</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'docker'}
              onClick={() => setActiveTab('docker')}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'docker'
                  ? 'bg-orange-400/20 text-amber-200 border border-orange-400/40'
                  : 'text-slate-400 hover:text-amber-100 border border-transparent'
              }`}
            >
              <Container className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Docker & Nginx</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'cicd'}
              onClick={() => setActiveTab('cicd')}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'cicd'
                  ? 'bg-orange-400/20 text-amber-200 border border-orange-400/40'
                  : 'text-slate-400 hover:text-amber-100 border border-transparent'
              }`}
            >
              <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CI/CD Hosting</span>
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <h3 className="font-display text-xl font-semibold text-white">{current.title}</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{current.summary}</p>
            <ul className="mt-5 space-y-2 border-t border-amber-300/12 pt-4">
              {current.files.map((filePath) => (
                <li key={filePath} className="font-mono text-xs text-amber-200/90">
                  {filePath}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <pre className="overflow-x-auto rounded-xl border border-amber-200/12 bg-[#060814] p-5 font-mono text-xs leading-relaxed text-amber-50/90">
              <code>{current.snippet}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
};
