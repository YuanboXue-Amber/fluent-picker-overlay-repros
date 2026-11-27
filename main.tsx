import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import Picker from './picker';
import SurfaceProps from './surface-props';
import HtmlOnly from './surface-html';

class ReportRenderError extends React.Component<React.PropsWithChildren, { message?: string }> {
  state: { message?: string } = {};
  static getDerivedStateFromError(error: Error) { return { message: error.message }; }
  render() {
    return this.state.message ? <p role="alert">{this.state.message}</p> : this.props.children;
  }
}

function Example() {
  const name = new URLSearchParams(location.search).get('case');
  React.useEffect(() => {
    const result = document.getElementById('result')!;
    if (name === 'props') {
      const el = document.getElementById('flyout')!;
      result.textContent = ['appearance', 'positioning'].map(k => `${k}: ${el.getAttribute(k) ?? '(absent)'}`).join('; ');
    } else if (name === 'html') {
      const el = document.getElementById('surface');
      if (el) result.textContent = `Surface text: ${JSON.stringify(el.textContent)}`;
    }
  }, [name]);
  return name === 'picker' ? <Picker /> : name === 'props' ? <SurfaceProps /> : <HtmlOnly />;
}

createRoot(document.getElementById('root')!).render(
  <FluentProvider theme={webLightTheme}><ReportRenderError><Example /></ReportRenderError></FluentProvider>
);
