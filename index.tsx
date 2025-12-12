import React, { Component, ReactNode, ErrorInfo } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

interface ErrorBoundaryProps {
  children?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

// Error Boundary para capturar erros e evitar a tela branca total
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  // Fixed: Explicitly define state property to resolve 'Property state does not exist' error
  public state: ErrorBoundaryState = {
    hasError: false,
    error: null
  };

  // Fixed: Explicitly define props property to resolve 'Property props does not exist' error
  public props: ErrorBoundaryProps;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.props = props;
    // this.state is initialized by the class property above
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    // Fixed: 'this.state' is now properly recognized
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-6 text-center font-sans">
          <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full border-b-4 border-red-500">
             <h1 className="text-2xl font-black text-gray-800 mb-2">Ops! Algo deu errado.</h1>
             <p className="text-gray-500 mb-4">Ocorreu um erro inesperado na aplicação.</p>
             <div className="bg-red-50 p-4 rounded-xl border border-red-100 text-left mb-6 overflow-auto max-h-40">
                <p className="font-mono text-xs text-red-600 break-words">{this.state.error?.toString()}</p>
             </div>
             <button 
               onClick={() => window.location.reload()} 
               className="w-full bg-blue-500 text-white font-bold py-3 rounded-xl hover:bg-blue-600 transition-colors shadow-lg shadow-blue-200"
             >
               Recarregar Página
             </button>
          </div>
        </div>
      );
    }

    // Fixed: 'this.props' is properly inferred from Component generic
    return this.props.children;
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);