import { Component, lazy, ReactNode, Suspense } from 'react';
import { highlightLanguage } from './languages';
import './code.css';

const Highlighter = lazy(() => import('./highlighter'));

/** Colors are decoration: if the highlighter cannot load, the plain code stays. */
class PlainOnFailure extends Component<
  { fallback: string; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function HighlightedCode({ code, language }: { code: string; language: string }) {
  const grammar = highlightLanguage(language);
  if (!grammar || !code) return <>{code}</>;
  return (
    <PlainOnFailure fallback={code}>
      <Suspense fallback={code}>
        <Highlighter code={code} language={grammar} />
      </Suspense>
    </PlainOnFailure>
  );
}
