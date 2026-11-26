import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Application ErrorBoundary caught an error:", error, errorInfo);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.assign("/");
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f8f9ff] text-[#0b1c30] flex items-center justify-center p-6 font-sans">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-xl border border-[#bfc7d2] text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-[#ffdad6] text-[#93000a] flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-4xl">error</span>
            </div>
            <h1 className="text-xl font-extrabold text-[#0b1c30]">Something went wrong</h1>
            <p className="text-xs text-[#3f4850] leading-relaxed">
              An unexpected error occurred in this view. Your saved orders, POS invoices, and inventory remain safe in local cache and Cloud Firestore.
            </p>
            {this.state.error?.message && (
              <pre className="text-[11px] bg-[#f2f4f6] p-3 rounded-xl text-left text-[#93000a] overflow-x-auto border border-gray-200">
                {this.state.error.message}
              </pre>
            )}
            <div className="flex gap-3 pt-2">
              <button
                onClick={this.handleReload}
                className="flex-1 py-2.5 bg-[#006194] hover:bg-[#007bb9] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Return to Home
              </button>
              <button
                onClick={() => window.location.reload()}
                className="flex-1 py-2.5 bg-[#eff4ff] hover:bg-[#dce9ff] text-[#006194] rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
