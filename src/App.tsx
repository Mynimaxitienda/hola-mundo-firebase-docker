import { useCallback, useRef } from 'react';
import { Header } from './components/Header';
import { HeroGreeting } from './components/HeroGreeting';
import { SaludoComposer } from './components/SaludoComposer';
import { SaludosFeed } from './components/SaludosFeed';
import { ArchitectureOverview } from './components/ArchitectureOverview';
import { Footer } from './components/Footer';
import { useSaludos } from './hooks/useSaludos';
import { useFirestoreHealth } from './hooks/useFirestoreHealth';

export function App() {
  const composerInputRef = useRef<HTMLInputElement | null>(null);

  const {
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
  } = useSaludos();

  const { health, checking, refreshHealth } = useFirestoreHealth();

  const handleFocusComposer = useCallback(() => {
    const input = composerInputRef.current;
    if (input) {
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      input.focus({ preventScroll: true });
    }
  }, []);

  const latestSaludo = saludos.length > 0 ? saludos[0] : null;

  return (
    <div className="neon-canvas min-h-screen flex flex-col text-slate-100">
      <Header onFocusComposer={handleFocusComposer} />

      <main className="flex-1">
        <HeroGreeting
          latestSaludo={latestSaludo}
          metrics={metrics}
          health={health}
          checkingHealth={checking}
          onRefreshHealth={() => void refreshHealth()}
          onFocusComposer={handleFocusComposer}
        />

        <SaludoComposer
          inputRef={composerInputRef}
          submitting={submitting}
          actionMessage={actionMessage}
          errorMessage={errorMessage}
          onPublish={publishSaludo}
          onClearAction={clearActionMessage}
        />

        <SaludosFeed
          saludos={filteredSaludos}
          loading={loading}
          fromCache={fromCache}
          hasPendingWrites={hasPendingWrites}
          filterMode={filterMode}
          searchQuery={searchQuery}
          onFilterChange={setFilterMode}
          onSearchChange={setSearchQuery}
          onLike={likeSaludo}
          onToggleFeatured={toggleFeatured}
          onDelete={removeSaludo}
          onFocusComposer={handleFocusComposer}
        />

        <ArchitectureOverview project={health?.project ?? null} />
      </main>

      <Footer />
    </div>
  );
}

export default App;
