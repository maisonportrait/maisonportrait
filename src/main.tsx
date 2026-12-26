import { createRoot } from 'react-dom/client';
import '@fontsource/jost/300.css';
import '@fontsource/jost/400.css';
import '@fontsource/jost/500.css';
// Bold, for the big shiny year on the New Year cards.
import '@fontsource/jost/800.css';
import '@fontsource/eb-garamond/400.css';
import '@fontsource/eb-garamond/500.css';
import '@fontsource/caveat/400.css';
import '@fontsource/caveat/600.css';
import '@fontsource/aref-ruqaa/400.css';
import '@fontsource/aref-ruqaa/700.css';
// The free script closest to the Maison Portrait logo, for the words on the birthday cards.
import '@fontsource/waiting-for-the-sunrise/400.css';
import './styles.css';
import './site.css';
import App from './App';

createRoot(document.getElementById('root')!).render(<App />);
