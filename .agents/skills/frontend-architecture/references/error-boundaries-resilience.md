# Error Boundaries & Resilient UX

## Architecture
In a luxury marketplace, a transient network error or broken third-party widget (e.g. review provider, live chat) must never result in an unrecoverable "White Screen of Death".

## React Error Boundary Implementation
```tsx
import React, { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class SectionErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Section Error Caught:", error, errorInfo);
    // Forward to Sentry / Error Monitoring in production
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 my-6 bg-stone-100 border border-stone-200 text-center rounded-sm">
          <h3 className="font-serif text-lg text-stone-900 mb-2">
            {this.props.fallbackTitle || "Unable to display this section"}
          </h3>
          <p className="text-xs text-stone-600 max-w-md mx-auto mb-4">
            {this.props.fallbackMessage || "We encountered an issue loading these recommendations. Our artisans have been notified."}
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="px-4 py-2 border border-stone-400 text-stone-800 text-xs uppercase tracking-wider hover:bg-stone-200"
          >
            Retry Section
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
```
