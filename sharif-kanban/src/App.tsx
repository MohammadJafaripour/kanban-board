import { KanbanProvider, useKanban } from './context/KanbanContext';
import { Board } from './components/Board';

const AppContent = () => {
  const { state, toggleDarkMode } = useKanban();

  return (
    <div className={state.isDarkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors duration-300">
        <header className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center bg-white/80 dark:bg-gray-950/80 backdrop-blur-md sticky top-0 z-10">
          <h1 className="text-2xl font-black tracking-tight text-gray-900 dark:text-white">
            KANBAN<span className="text-blue-600">PRO</span>
          </h1>

          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300"
          >
            {state.isDarkMode ? '☀️ Light' : '🌙 Dark'}
          </button>
        </header>

        <main className="p-6">
          <Board />
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <KanbanProvider>
      <AppContent />
    </KanbanProvider>
  );
}

export default App;