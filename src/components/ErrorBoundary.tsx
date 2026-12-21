import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error captured by boundary; recovery UI presented to user.
  }

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[100svh] items-center justify-center bg-[#0C1628] px-6 py-10 text-center text-[#F4ECE0]">
          <div className="w-full max-w-sm rounded-2xl border border-[#D9AD46]/30 bg-[#122038] p-7">
            <h1 className="font-display text-3xl font-semibold text-[#F4ECE0]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#E6D7BE]">
              Your saved habits remain safe on this device. Reload to reopen your garden.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-6 min-h-[48px] w-full rounded-xl bg-[#D9AD46] px-5 text-sm font-semibold text-[#0C1628] transition-colors hover:bg-[#F2CE74] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
            >
              Reload app
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
