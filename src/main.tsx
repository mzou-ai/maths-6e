import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { Planche } from './companions/Planche';
import './styles.css';

const root = createRoot(document.getElementById('root')!);
root.render(<StrictMode>{location.hash === '#planche' ? <Planche /> : <App />}</StrictMode>);
