import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {ErrorBoundary} from './components/ErrorBoundary.tsx';
import {loadLocalThemeSkin} from './utils/storage.ts';
import {applyThemeSkinToRoot} from './utils/themeSkins.ts';
import './index.css';

applyThemeSkinToRoot(loadLocalThemeSkin());

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
