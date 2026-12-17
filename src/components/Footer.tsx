import type { FC } from 'react';

export const Footer: FC = () => {
  return (
    <footer className="border-t border-amber-300/12 mt-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-8 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
        <span>holamundofiredocker · React, TypeScript, Cloud Firestore & Docker</span>
        <div className="flex items-center gap-5">
          <a href="#inicio" className="hover:text-amber-300 transition-colors">
            Inicio
          </a>
          <a href="#saludos" className="hover:text-amber-300 transition-colors">
            Tiempo Real
          </a>
          <a href="#arquitectura" className="hover:text-amber-300 transition-colors">
            Arquitectura
          </a>
        </div>
      </div>
    </footer>
  );
};
