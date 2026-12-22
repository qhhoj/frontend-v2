import { getCurrentInstance, h, render } from 'vue';
import type { AppContext } from 'vue';
import ToastHost from './ToastHost.vue';
import { clearToasts, dismissToast, showToast } from './toasts';

let host: HTMLElement | null = null;

/**
 * Renders the one toast host into `<body>` with the app's context (i18n), the first time a
 * component asks for toasts.
 */
function ensureHost(appContext: AppContext | undefined) {
  if (host?.isConnected || !appContext || typeof document === 'undefined') return;
  host = document.createElement('div');
  document.body.append(host);
  const vnode = h(ToastHost);
  vnode.appContext = appContext;
  render(vnode, host);
}

/**
 * Toasts for row, bulk and background actions; a form save reports in its `SaveBar`. Call it in
 * `setup`.
 * With `lazy`, the host mounts at the first `show`.
 */
export function useToast({ lazy = false } = {}) {
  const appContext = getCurrentInstance()?.appContext;
  if (!lazy) ensureHost(appContext);
  const show: typeof showToast = (input) => {
    ensureHost(appContext);
    return showToast(input);
  };
  return { show, dismiss: dismissToast };
}

/**
 * Call after each test: the host lives outside any app, so its timers would fire into the next
 * test.
 */
export function resetToastHost() {
  if (host) render(null, host);
  host?.remove();
  host = null;
  clearToasts();
}
