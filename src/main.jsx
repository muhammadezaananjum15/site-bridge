import React, { StrictMode, Component } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("SiteBridge Root Catch:", error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '40px', fontFamily: 'monospace', background: '#0D0D0D', color: '#FFFFFF', minHeight: '100vh' }}>
          <div style={{ color: '#FFAB00', fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
            SiteBridge Runtime Diagnostics
          </div>
          <p style={{ color: '#EF4444', fontSize: '15px', marginBottom: '16px' }}>
            {this.state.error && this.state.error.toString()}
          </p>
          <pre style={{ background: '#18181B', padding: '16px', borderRadius: '4px', overflowX: 'auto', fontSize: '12px', color: '#A1A1AA' }}>
            {this.state.errorInfo && this.state.errorInfo.componentStack}
          </pre>
          <button
            onClick={() => window.location.reload()}
            style={{ marginTop: '20px', background: '#FFAB00', color: '#000', border: 'none', padding: '10px 20px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
