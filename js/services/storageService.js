/*
  storageService.js
  -------------------
  Persists data in the browser via localStorage, namespaced per profile
  name (see nameGate.js) so two people sharing a device/browser don't
  see each other's data. Falls back to an in-memory store if
  localStorage is unavailable (private browsing edge cases, etc.) so
  the app never hard-crashes -- it just won't persist across reloads
  in that case.

  Namespacing: call setNamespace(name) once (done by nameGate on
  startup) before any get/set/list calls. All keys are internally
  prefixed with "u:<name>:" so profile/water/history stay separated
  per person without every caller having to think about it.

  IMPORTANT HONESTY NOTE: this is device-level convenience separation,
  not an account system. Anyone using this browser can type any name
  and see whatever was saved under it. See nameGate.js.
*/

window.NutriApp = window.NutriApp || {};

(function () {
  const memoryStore = {};
  let namespace = "default";

  function hasLocalStorage() {
    try {
      const testKey = "__nutri_test__";
      window.localStorage.setItem(testKey, "1");
      window.localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      return false;
    }
  }

  const isPersistent = hasLocalStorage();

  function setNamespace(name) {
    namespace = (name || "default").trim().toLowerCase().replace(/\s+/g, "_") || "default";
  }

  function getNamespace() {
    return namespace;
  }

  function nsKey(key) {
    return `u:${namespace}:${key}`;
  }

  async function get(key) {
    const fullKey = nsKey(key);
    if (isPersistent) {
      try {
        const raw = window.localStorage.getItem(fullKey);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    }
    return memoryStore[fullKey] !== undefined ? memoryStore[fullKey] : null;
  }

  async function set(key, value) {
    const fullKey = nsKey(key);
    if (isPersistent) {
      try {
        window.localStorage.setItem(fullKey, JSON.stringify(value));
        return true;
      } catch (e) {
        memoryStore[fullKey] = value;
        return false;
      }
    }
    memoryStore[fullKey] = value;
    return true;
  }

  async function del(key) {
    const fullKey = nsKey(key);
    if (isPersistent) {
      try {
        window.localStorage.removeItem(fullKey);
        return true;
      } catch (e) {
        return false;
      }
    }
    delete memoryStore[fullKey];
    return true;
  }

  async function list(prefix) {
    const fullPrefix = nsKey(prefix);
    if (isPersistent) {
      try {
        const keys = [];
        for (let i = 0; i < window.localStorage.length; i++) {
          const k = window.localStorage.key(i);
          if (k && k.startsWith(fullPrefix)) keys.push(k.slice(`u:${namespace}:`.length));
        }
        return keys.sort();
      } catch (e) {
        return [];
      }
    }
    return Object.keys(memoryStore)
      .filter((k) => k.startsWith(fullPrefix))
      .map((k) => k.slice(`u:${namespace}:`.length))
      .sort();
  }

  // Returns every namespace (profile name) that has ever saved data on
  // this browser -- used by nameGate to show a "continue as" list.
  function listNamespaces() {
    if (!isPersistent) return [];
    const names = new Set();
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        const match = k && k.match(/^u:([^:]+):/);
        if (match) names.add(match[1]);
      }
    } catch (e) {
      // ignore
    }
    return Array.from(names);
  }

  window.NutriApp.storageService = {
    get, set, delete: del, list, isPersistent,
    setNamespace, getNamespace, listNamespaces
  };
})();
