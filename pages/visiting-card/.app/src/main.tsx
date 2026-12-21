import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {configure} from './data/cardData';
import './index.css';

configure().catch(console.error).finally(()=>createRoot(document.getElementById('root')!).render(<App />));
