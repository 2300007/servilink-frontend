import { BrowserRouter } from 'react-router-dom';
import { LocaleProvider } from './context/LocaleContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { ChromeProvider } from './context/ChromeContext.jsx';
import AppRoutes from './routes/AppRoutes.jsx';

export default function App() {
  return (
    <LocaleProvider>
      <AuthProvider>
        <ToastProvider>
          <ChromeProvider>
            <BrowserRouter basename={import.meta.env.BASE_URL}>
              <AppRoutes />
            </BrowserRouter>
          </ChromeProvider>
        </ToastProvider>
      </AuthProvider>
    </LocaleProvider>
  );
}
