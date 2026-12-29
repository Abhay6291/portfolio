import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Meta Astryx layered stylesheets (reset → base → theme)
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-neutral/theme.css';

// Portfolio editorial design tokens & motion styles (unlayered — cleanly override)
import './styles/tokens.css';
import './styles/global.css';
import './styles/components.css';

import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
