import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import App from './App.jsx';
import { ensureSeed } from './services/seed.js';
ensureSeed();
createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
