import { Component, type ErrorInfo, type ReactNode } from 'react';
import { t } from '../i18n';

const RELOADED = 'bc.chunk-reload';

/** A new deploy removes old JS files; a tab opened before the deploy then fails to load a page. */
function isChunkError(e: unknown) {
  const m = String((e as Error)?.message ?? e);
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|ChunkLoadError/i.test(m);
}

/**
 * Last line of defence: an error in any page shows a friendly screen with a reload button instead of a blank page.
 * After a new deploy, a stale tab reloads itself once to pick up the new files.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    if (isChunkError(error)) {
      // Reload at most once a minute, so a truly missing file can never cause a reload loop.
      let recent = true;
      try {
        recent = Date.now() - Number(sessionStorage.getItem(RELOADED) ?? 0) < 60_000;
        if (!recent) sessionStorage.setItem(RELOADED, String(Date.now()));
      } catch {
        /* storage unavailable: do not auto-reload */
      }
      if (!recent) {
        window.location.reload();
        return;
      }
    }
    console.error('Page error', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="error-screen" role="alert">
        <img src="/brand/logo.svg" alt="" width={72} height={71} />
        <h1>{t('error.page_title')}</h1>
        <p>{t('error.page_body')}</p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
          {t('error.reload')}
        </button>
      </main>
    );
  }
}
