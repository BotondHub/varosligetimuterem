import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {installGlobalPhoneConversionTracking} from './utils/phoneConversion.ts';

installGlobalPhoneConversionTracking();

createRoot(document.getElementById('root')!).render(<App />);
