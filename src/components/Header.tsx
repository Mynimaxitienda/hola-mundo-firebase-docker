import type { FC } from 'react';
import { Send } from 'lucide-react';

export interface HeaderProps {
  readonly onFocusComposer: () => void;
}

export const Header: FC<HeaderProps> = ({ onFocusComposer }) => {
  return (
    <header className="sticky top-0 z-40 border-b border-amber-300/12 bg-[#070816]/88 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        <a
          href="#inicio"
          className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-sm"
        >
          holamundofiredocker
        </a>

        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
        >
          <a
            href="#inicio"
            className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
          >
            Hola Mundo
          </a>
          <a
            href="#publicar"
            className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
          >
            Publicar
          </a>
          <a
            href="#saludos"
            className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
          >
            Tiempo Real
          </a>
          <a
            href="#arquitectura"
            className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
          >
            Arquitectura
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onFocusComposer}
            className="neon-btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070816]"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Enviar saludo</span>
          </button>
        </div>
      </div>
    </header>
  );
};
