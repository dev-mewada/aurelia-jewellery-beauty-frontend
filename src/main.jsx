import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { MotionConfig } from 'framer-motion';
import store from './redux/store';
import muiTheme from './theme/muiTheme';
import ErrorBoundary from './components/common/ErrorBoundary';
import App from './App';
import './styles/global.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <HelmetProvider>
        <ThemeProvider theme={muiTheme}>
          <CssBaseline />
          <MotionConfig reducedMotion="user">
            <BrowserRouter>
              <ErrorBoundary>
                <App />
              </ErrorBoundary>
            </BrowserRouter>
          </MotionConfig>
        </ThemeProvider>
      </HelmetProvider>
    </Provider>
  </StrictMode>
);
