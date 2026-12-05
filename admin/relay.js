(() => {
  const HOME_API = 'https://admin.roborabbit.tech';
  const CLOUD_API = 'https://scempyy-cloud-backend.onrender.com';
  const KEY = 'scempyy_admin_base';

  window.getAdminApiBase = () => sessionStorage.getItem(KEY) || HOME_API;
  window.getAdminWsBase = () => window.getAdminApiBase().replace(/^https:/, 'wss:');

  window.resolveAdminApiBase = async () => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2500);
    try {
      const r = await fetch(`${HOME_API}/api/health`, { signal: ctrl.signal, cache: 'no-store' });
      clearTimeout(timer);
      if (r.ok) {
        sessionStorage.setItem(KEY, HOME_API);
        return HOME_API;
      }
    } catch (_) {
      clearTimeout(timer);
    }
    sessionStorage.setItem(KEY, CLOUD_API);
    return CLOUD_API;
  };
})();
