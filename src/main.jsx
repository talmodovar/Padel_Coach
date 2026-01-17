import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        this.setState({ error, errorInfo });
        console.error("Uncaught error:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="p-8 text-red-600 bg-red-50 h-screen overflow-auto">
                    <h1 className="text-2xl font-bold mb-4">Something went wrong.</h1>
                    <h2 className="text-xl font-semibold mb-2">Error:</h2>
                    <pre className="bg-white p-4 rounded border border-red-200 mb-4">{this.state.error && this.state.error.toString()}</pre>
                    <h2 className="text-xl font-semibold mb-2">Component Stack:</h2>
                    <pre className="bg-white p-4 rounded border border-red-200 text-sm whitespace-pre-wrap">{this.state.errorInfo && this.state.errorInfo.componentStack}</pre>
                </div>
            );
        }

        return this.props.children;
    }
}

import { GoogleOAuthProvider } from '@react-oauth/google';

// ID Client Google - TODO: Le mettre dans un .env
const GOOGLE_CLIENT_ID = "646573656326-lv3bf9m1vr5sp2fe8ejs96mm1qigp2s4.apps.googleusercontent.com";

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <ErrorBoundary>
            <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
                <App />
            </GoogleOAuthProvider>
        </ErrorBoundary>
    </React.StrictMode>,
);
