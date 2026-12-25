import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from './components/ToastContainer';
import { AuthProvider, CartProvider, ToastProvider, WorldStateProvider } from './context';
import { AppRouter } from './routes/AppRouter';

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <WorldStateProvider>
          <AuthProvider>
            <CartProvider>
              <AppRouter />
              <ToastContainer />
            </CartProvider>
          </AuthProvider>
        </WorldStateProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
