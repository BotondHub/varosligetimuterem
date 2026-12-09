import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {installGlobalPhoneConversionTracking} from './utils/phoneConversion.ts';
import {installGlobalMetaContactTracking} from './utils/metaPixel.ts';

installGlobalPhoneConversionTracking();
installGlobalMetaContactTracking();

createRoot(document.getElementById('root')!).render(<App />);
