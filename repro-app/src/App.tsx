import { useEffect, useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';

// Repro for https://github.com/timolins/react-hot-toast/issues/132
//
// <Toaster toastOptions={{ duration: 3000 }} /> sets a *global* default
// duration. That global default should never apply to a `loading` toast
// (loading toasts are meant to stay up forever until the promise settles),
// but src/core/store.ts's mergedToasts duration fallback chain lets the
// global `toastOptions.duration` win over `defaultTimeouts.loading`
// (Infinity), so the loading toast silently disappears after 3s even
// though the underlying promise takes 8s to resolve.
const PROMISE_MS = 8000;

function startPromise() {
  toast.promise(
    new Promise((resolve) => setTimeout(() => resolve('done'), PROMISE_MS)),
    {
      loading: 'Loading data...',
      success: 'Data loaded!',
      error: 'Failed to load',
    }
  );
}

// A plain, always-on-page ticking counter (nothing to do with the toast
// library) so the verification plan can wait for real wall-clock time to
// pass via a UI-text assertion instead of a raw sleep.
function useTick(maxSeconds: number) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setTick((t) => (t < maxSeconds ? t + 1 : t));
    }, 1000);
    return () => clearInterval(id);
  }, [maxSeconds]);
  return tick;
}

export default function App() {
  const tick = useTick(9);
  return (
    <div style={{ fontFamily: 'sans-serif', padding: 40 }}>
      <Toaster toastOptions={{ duration: 3000 }} />
      <h1>react-hot-toast repro</h1>
      <p>
        Global <code>{'<Toaster toastOptions={{ duration: 3000 }} />'}</code>{' '}
        is set. Clicking the button below starts an 8s promise via{' '}
        <code>toast.promise</code>. The loading toast should stay visible for
        the whole 8s (loading toasts default to an infinite duration) — the
        3s global default must not cut it short.
      </p>
      <button id="start" onClick={startPromise}>
        Start 8s promise
      </button>
      {/*
        data-elapsed (not visible text) is what the verification plan waits
        on, via a CSS attribute selector rather than a text match: the
        --record caption card for a text-based `waitFor` step echoes the
        target text back into the page as an overlay banner ("Wait for
        SECONDS_ELAPSED 6"), which a text locator then matches against
        *itself* and resolves immediately instead of waiting for the real
        counter. A selector on a non-visible attribute has no such caption
        text to collide with.
      */}
      <p id="tick" data-elapsed={tick}>
        SECONDS_ELAPSED {tick}
      </p>
    </div>
  );
}
