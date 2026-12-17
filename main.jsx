import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import './index.css';
import App from './App.jsx';
import { store } from './store';
import { AuthProvider, ThemeProvider, CustomBankProvider } from './context';

// Redux (quiz + history data) and Context (theme, logged-in user, custom question bank) wrap the whole app
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider>
        <AuthProvider>
          <CustomBankProvider>
            <App />
          </CustomBankProvider>
        </AuthProvider>
      </ThemeProvider>
    </Provider>
  </StrictMode>,
);
