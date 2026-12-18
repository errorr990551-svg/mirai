// When a page's code file fails to load (e.g. a tab opened before a deploy asks for a file that no
// longer exists), reload the page once to pick up the current build. The flag lives in sessionStorage;
// browsers that block site storage throw on any access, so every access is guarded.
const KEY = 'chunk-reload';

// Reloads the page and returns true, unless a reload was already tried (or storage is blocked).
export function reloadOnce() {
  try {
    if (sessionStorage.getItem(KEY)) return false;
    sessionStorage.setItem(KEY, '1');
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

export function clearReloadFlag() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // storage blocked: nothing to clear
  }
}
