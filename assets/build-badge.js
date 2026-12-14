(() => {
  if (!document.querySelector('script[src="/assets/site-hud.js"]')) {
    const hs = document.createElement('script');
    hs.src = '/assets/site-hud.js';
    hs.defer = true;
    document.body.appendChild(hs);
  }

  const isRootScempyy = () => {
    try {
      return Boolean(
        localStorage.getItem('scempyy_user_tok') &&
        localStorage.getItem('scempyy_user_name') === 'rootscempyy'
      );
    } catch (_) {
      return false;
    }
  };

  let timerId = null;
  const syncBadge = () => {
    const existing = document.getElementById('scempyy-build-badge');
    if (!isRootScempyy()) {
      if (existing) existing.remove();
      if (timerId) { clearInterval(timerId); timerId = null; }
      return;
    }
    if (existing) return;

    const badge = document.createElement('div');
    badge.id = 'scempyy-build-badge';
    badge.title = 'Drag to reposition';
    Object.assign(badge.style, {
      position: 'fixed',
      bottom: '12px',
      right: '12px',
      zIndex: '9999',
      padding: '6px 12px',
      borderRadius: '999px',
      background: 'rgba(6, 11, 22, 0.78)',
      border: '1px solid rgba(0, 245, 212, 0.28)',
      backdropFilter: 'blur(12px)',
      color: '#94a3b8',
      fontFamily: "'JetBrains Mono', 'Rajdhani', monospace",
      fontSize: '11px',
      letterSpacing: '0.08em',
      pointerEvents: 'auto',
      cursor: 'grab',
      userSelect: 'none',
      touchAction: 'none',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      boxShadow: '0 6px 20px rgba(0, 0, 0, 0.45)',
    });

    const POS_KEY = 'scempyy_badge_pos';
    const clampPos = (left, top) => {
      const rect = badge.getBoundingClientRect();
      const maxX = Math.max(8, window.innerWidth - rect.width - 8);
      const maxY = Math.max(8, window.innerHeight - rect.height - 8);
      return {
        left: Math.min(Math.max(8, left), maxX),
        top: Math.min(Math.max(8, top), maxY),
      };
    };
    const applySavedPos = () => {
      try {
        const raw = localStorage.getItem(POS_KEY);
        if (!raw) return;
        const pos = JSON.parse(raw);
        if (typeof pos?.left === 'number' && typeof pos?.top === 'number') {
          const { left, top } = clampPos(pos.left, pos.top);
          badge.style.bottom = 'auto';
          badge.style.right = 'auto';
          badge.style.left = `${left}px`;
          badge.style.top = `${top}px`;
        }
      } catch (_) {}
    };

    const dot = document.createElement('span');
    Object.assign(dot.style, {
      width: '7px',
      height: '7px',
      borderRadius: '50%',
      background: '#00f5d4',
      boxShadow: '0 0 8px #00f5d4',
      flexShrink: '0',
    });

    const label = document.createElement('span');
    label.textContent = 'SYNCING BUILD...';
    badge.append(dot, label);
    document.body.appendChild(badge);
    applySavedPos();

    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    badge.addEventListener('pointerdown', (e) => {
      dragging = true;
      const rect = badge.getBoundingClientRect();
      offsetX = e.clientX - rect.left;
      offsetY = e.clientY - rect.top;
      badge.style.bottom = 'auto';
      badge.style.right = 'auto';
      badge.style.left = `${rect.left}px`;
      badge.style.top = `${rect.top}px`;
      badge.style.cursor = 'grabbing';
      badge.setPointerCapture(e.pointerId);
    });

    badge.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const { left, top } = clampPos(e.clientX - offsetX, e.clientY - offsetY);
      badge.style.left = `${left}px`;
      badge.style.top = `${top}px`;
    });

    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      badge.style.cursor = 'grab';
      try { badge.releasePointerCapture(e.pointerId); } catch (_) {}
      const rect = badge.getBoundingClientRect();
      try {
        localStorage.setItem(POS_KEY, JSON.stringify({ left: rect.left, top: rect.top }));
      } catch (_) {}
    };
    badge.addEventListener('pointerup', endDrag);
    badge.addEventListener('pointercancel', endDrag);
    window.addEventListener('resize', applySavedPos);

    let commit = '...';
    let publishedMs = 0;

    const fmtAgo = (sec) => {
      if (sec < 60) return `${sec}s ago`;
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      if (m < 60) return `${m}m ${s}s ago`;
      const h = Math.floor(m / 60);
      if (h < 24) return `${h}h ${m % 60}m ago`;
      return `${Math.floor(h / 24)}d ${h % 24}h ago`;
    };

    const render = () => {
      if (!publishedMs) return;
      const sec = Math.max(0, Math.floor((Date.now() - publishedMs) / 1000));
      if (sec < 60) {
        dot.style.background = '#f59e0b';
        dot.style.boxShadow = '0 0 8px #f59e0b';
        label.innerHTML = `<b style="color:#fcd34d">${commit}</b> · DEPLOYING (~${60 - sec}s) · ${fmtAgo(sec)}`;
      } else {
        dot.style.background = '#00f5d4';
        dot.style.boxShadow = '0 0 8px #00f5d4';
        label.innerHTML = `<b style="color:#e2e8f0">${commit}</b> · ${fmtAgo(sec)}`;
      }
    };

    fetch(`/assets/version.json?t=${Date.now()}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        commit = d.commit || 'main';
        publishedMs = Date.parse(d.publishedAt) || Date.now();
        render();
        timerId = setInterval(render, 1000);
      })
      .catch(() => {
        label.textContent = 'BUILD: OFFLINE';
      });
  };

  window.__syncBuildBadge = syncBadge;
  window.addEventListener('storage', syncBadge);
  syncBadge();
})();
