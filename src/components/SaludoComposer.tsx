import { useState, type FC, type FormEvent, type RefObject } from 'react';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import type { CreateSaludoInput, SaludoEnvironment } from '../microservices/saludo/saludo.types';

export interface SaludoComposerProps {
  readonly inputRef: RefObject<HTMLInputElement | null>;
  readonly submitting: boolean;
  readonly actionMessage: string | null;
  readonly errorMessage: string | null;
  readonly onPublish: (input: CreateSaludoInput) => Promise<boolean>;
  readonly onClearAction: () => void;
}

const ENVIRONMENT_OPTIONS: readonly { readonly value: SaludoEnvironment; readonly label: string }[] = [
  { value: 'cloud', label: 'Cloud Firestore' },
  { value: 'docker', label: 'Docker Nginx' },
  { value: 'local', label: 'Vite Local' },
];

export const SaludoComposer: FC<SaludoComposerProps> = ({
  inputRef,
  submitting,
  actionMessage,
  errorMessage,
  onPublish,
  onClearAction,
}) => {
  const [mensaje, setMensaje] = useState<string>('');
  const [autor, setAutor] = useState<string>('');
  const [entorno, setEntorno] = useState<SaludoEnvironment>('docker');
  const [destacado, setDestacado] = useState<boolean>(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLocalError(null);
    onClearAction();

    const trimmedMessage = mensaje.trim();
    const trimmedAuthor = autor.trim() || 'Ingeniero Senior';

    if (trimmedMessage.length < 2) {
      setLocalError('Escribe un saludo de al menos 2 caracteres.');
      return;
    }

    const ok = await onPublish({
      mensaje: trimmedMessage,
      autor: trimmedAuthor,
      entorno,
      destacado,
    });

    if (ok) {
      setMensaje('');
      setDestacado(false);
    }
  };

  const displayedError = localError ?? errorMessage;

  return (
    <section id="publicar" className="mx-auto max-w-6xl px-6 py-8">
      <div className="neon-glass rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-amber-300/12 pb-5">
          <div>
            <h2 className="font-display text-2xl font-semibold text-white">
              Enviar nuevo saludo a Firestore
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Cualquier navegador conectado recibirá el documento mediante suscripción en tiempo real.
            </p>
          </div>
          <span className="font-mono text-xs text-amber-200/80">
            saludoService.createSaludo()
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="md:col-span-6">
              <label htmlFor="saludo-mensaje" className="block text-xs font-medium text-amber-100/90 mb-2">
                Mensaje de saludo
              </label>
              <input
                ref={inputRef}
                id="saludo-mensaje"
                type="text"
                maxLength={180}
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
                placeholder="Hola Mundo desde mi contenedor Docker..."
                className="w-full rounded-xl border border-amber-200/15 bg-[#090d1f] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-400/25"
              />
            </div>

            <div className="md:col-span-3">
              <label htmlFor="saludo-autor" className="block text-xs font-medium text-amber-100/90 mb-2">
                Autor o nodo
              </label>
              <input
                id="saludo-autor"
                type="text"
                maxLength={48}
                value={autor}
                onChange={(e) => setAutor(e.target.value)}
                placeholder="Ingeniero Senior"
                className="w-full rounded-xl border border-amber-200/15 bg-[#090d1f] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-400/25"
              />
            </div>

            <div className="md:col-span-3">
              <span className="block text-xs font-medium text-amber-100/90 mb-2">
                Entorno de origen
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-xl border border-amber-200/15 bg-[#090d1f] p-1">
                {ENVIRONMENT_OPTIONS.map((option) => {
                  const active = entorno === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setEntorno(option.value)}
                      className={`rounded-lg px-2 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-orange-400/18 text-amber-200 border border-orange-400/45'
                          : 'text-slate-400 hover:text-amber-100 border border-transparent'
                      }`}
                    >
                      {option.value}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pt-2">
            <label className="inline-flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={destacado}
                onChange={(e) => setDestacado(e.target.checked)}
                className="h-4 w-4 rounded border-amber-300/30 bg-[#090d1f] accent-[#ff7a2f] focus:ring-orange-400"
              />
              <span>Marcar como saludo destacado</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="neon-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? 'Guardando en Firestore...' : 'Guardar en Cloud Firestore'}</span>
            </button>
          </div>

          {displayedError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-950/40 px-4 py-3 text-sm text-rose-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-300" aria-hidden="true" />
              <span>{displayedError}</span>
            </div>
          )}

          {actionMessage && !displayedError && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-emerald-400/35 bg-emerald-950/30 px-4 py-3 text-sm text-emerald-200"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-300" aria-hidden="true" />
              <span>{actionMessage}</span>
            </div>
          )}
        </form>
      </div>
    </section>
  );
};
