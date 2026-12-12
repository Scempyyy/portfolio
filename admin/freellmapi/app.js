const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

const urlParamApi = new URLSearchParams(location.search).get('api');
if (urlParamApi) {
  localStorage.setItem('autopilot_backend_url', urlParamApi.replace(/\/+$/, ''));
}

function getBackendUrl() {
  return (
    localStorage.getItem('autopilot_backend_url') ||
    (location.hostname === '127.0.0.1' || location.hostname === 'localhost'
      ? ''
      : 'https://virtually-alumni-consultant-enormous.trycloudflare.com')
  ).replace(/\/+$/, '');
}

function apiUrl(path) {
  return `${getBackendUrl()}${path}`;
}

const state = {
  chats: [],
  currentChatId: null,
  mode: 'auto',
  action: '',
  streaming: false,
  abortCtrl: null,
  config: null,
};

const ACTION_LABELS = {
  summarize: 'Summarize',
  debug: 'Debug Error',
  rewrite: 'Rewrite',
  command: 'Shell Cmd',
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderInline(text) {
  let out = escapeHtml(text);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return out;
}

function renderMarkdown(md) {
  const src = String(md || '');
  const parts = src.split(/(```[\s\S]*?```)/g);
  return parts
    .map((part) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        const inner = part.slice(3, -3);
        const nl = inner.indexOf('\n');
        const lang = nl >= 0 ? inner.slice(0, nl).trim() || 'text' : 'text';
        const code = nl >= 0 ? inner.slice(nl + 1) : inner;
        return `<div class="code-block">
          <div class="code-header"><span>${escapeHtml(lang)}</span><button class="copy-btn" type="button">Copy</button></div>
          <pre><code>${escapeHtml(code)}</code></pre>
        </div>`;
      }
      const blocks = part.trim().split(/\n{2,}/);
      return blocks
        .filter(Boolean)
        .map((block) => {
          const lines = block.split('\n');
          if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
            const items = lines
              .map((l) => `<li>${renderInline(l.replace(/^\s*[-*]\s+/, ''))}</li>`)
              .join('');
            return `<ul>${items}</ul>`;
          }
          if (lines.every((l) => /^\s*\d+\.\s+/.test(l))) {
            const items = lines
              .map((l) => `<li>${renderInline(l.replace(/^\s*\d+\.\s+/, ''))}</li>`)
              .join('');
            return `<ol>${items}</ol>`;
          }
          return `<p>${lines.map(renderInline).join('<br>')}</p>`;
        })
        .join('');
    })
    .join('');
}

function getCurrentChat() {
  return state.chats.find((c) => c.id === state.currentChatId) || null;
}

function createNewChat() {
  const id = `chat_${Date.now()}`;
  const chat = { id, title: 'New Session', messages: [], updatedAt: Date.now() };
  state.chats.unshift(chat);
  state.currentChatId = id;
  renderChatList();
  renderMessages();
}

function renderChatList() {
  const list = $('#chatList');
  list.innerHTML = '';
  for (const chat of state.chats) {
    const item = document.createElement('div');
    item.className = `chat-item${chat.id === state.currentChatId ? ' active' : ''}`;
    item.innerHTML = `
      <span class="chat-item-title">${escapeHtml(chat.title || 'New Session')}</span>
      <button class="chat-del" title="Delete chat">&times;</button>
    `;
    item.addEventListener('click', (e) => {
      if (e.target.classList.contains('chat-del')) return;
      state.currentChatId = chat.id;
      renderChatList();
      renderMessages();
    });
    item.querySelector('.chat-del').addEventListener('click', async () => {
      await fetch(apiUrl(`/api/chats/${encodeURIComponent(chat.id)}`), { method: 'DELETE' }).catch(() => {});
      state.chats = state.chats.filter((c) => c.id !== chat.id);
      if (state.currentChatId === chat.id) {
        state.currentChatId = state.chats[0]?.id || null;
      }
      renderChatList();
      renderMessages();
    });
    list.appendChild(item);
  }
}

function renderMessages() {
  const container = $('#messages');
  const empty = $('#emptyState');
  const chat = getCurrentChat();
  $('#chatTitle').textContent = chat?.title || 'New Session';

  [...container.querySelectorAll('.msg')].forEach((n) => n.remove());

  if (!chat || chat.messages.length === 0) {
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  for (const msg of chat.messages) {
    appendMessageNode(msg);
  }
  container.scrollTop = container.scrollHeight;
}

function appendMessageNode(msg) {
  const container = $('#messages');
  const el = document.createElement('div');
  el.className = `msg ${msg.role}`;

  if (msg.role === 'user') {
    el.innerHTML = `<div class="msg-bubble">${escapeHtml(msg.content)}</div>`;
  } else {
    const metaHtml = msg.meta
      ? `<div class="msg-meta">
          <span class="model-pill">${escapeHtml(msg.meta.model)}</span>
          <span>${escapeHtml(msg.meta.intentLabel || 'Auto')}</span>
          ${msg.meta.fallbackUsed ? '<span class="failover-pill">Failover</span>' : ''}
        </div>`
      : '';
    el.innerHTML = `${metaHtml}<div class="msg-bubble">${renderMarkdown(msg.content)}</div>`;
  }

  container.appendChild(el);
  wireCopyButtons(el);
  return el;
}

function wireCopyButtons(root) {
  root.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.onclick = async () => {
      const code = btn.closest('.code-block')?.querySelector('code')?.textContent || '';
      await navigator.clipboard.writeText(code);
      btn.textContent = 'Copied';
      setTimeout(() => (btn.textContent = 'Copy'), 1500);
    };
  });
}

async function saveCurrentChat() {
  const chat = getCurrentChat();
  if (!chat) return;
  await fetch(apiUrl('/api/chats'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat }),
  }).catch(() => {});
}

function setAction(action) {
  state.action = state.action === action ? '' : action;
  $$('.action-chip').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.action === state.action);
  });
  const pill = $('#activeActionPill');
  if (state.action) {
    $('#activeActionLabel').textContent = `Action: ${ACTION_LABELS[state.action] || state.action}`;
    pill.classList.remove('hidden');
  } else {
    pill.classList.add('hidden');
  }
}

async function sendPrompt(overrideText) {
  if (state.streaming) {
    state.abortCtrl?.abort();
    return;
  }

  const input = $('#promptInput');
  const text = (overrideText ?? input.value).trim();
  if (!text) return;

  if (!getCurrentChat()) createNewChat();
  const chat = getCurrentChat();

  if (chat.messages.length === 0) {
    chat.title = text.slice(0, 42) + (text.length > 42 ? '…' : '');
    renderChatList();
  }

  const userMsg = { role: 'user', content: text };
  chat.messages.push(userMsg);
  if (!overrideText) {
    input.value = '';
    input.style.height = 'auto';
  }

  $('#emptyState').classList.add('hidden');
  appendMessageNode(userMsg);

  const assistantMsg = { role: 'assistant', content: '', meta: null };
  chat.messages.push(assistantMsg);
  const assistantEl = appendMessageNode(assistantMsg);
  const bubbleEl = assistantEl.querySelector('.msg-bubble');
  const container = $('#messages');
  container.scrollTop = container.scrollHeight;

  state.streaming = true;
  state.abortCtrl = new AbortController();
  const sendBtn = $('#sendBtn');
  sendBtn.textContent = 'Stop';
  sendBtn.classList.add('stop');

  try {
    const res = await fetch(apiUrl('/api/chat'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: state.abortCtrl.signal,
      body: JSON.stringify({
        messages: chat.messages.slice(0, -1).map((m) => ({ role: m.role, content: m.content })),
        mode: state.mode,
        action: state.action,
      }),
    });

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const payload = trimmed.slice(5).trim();
        if (payload === '[DONE]') continue;

        let parsed;
        try {
          parsed = JSON.parse(payload);
        } catch {
          continue;
        }

        if (parsed.type === 'meta') {
          assistantMsg.meta = parsed;
          const metaEl = document.createElement('div');
          metaEl.className = 'msg-meta';
          metaEl.innerHTML = `
            <span class="model-pill">${escapeHtml(parsed.model)}</span>
            <span>${escapeHtml(parsed.intentLabel || 'Auto')}</span>
            ${parsed.fallbackUsed ? '<span class="failover-pill">Failover</span>' : ''}
          `;
          assistantEl.prepend(metaEl);
        } else if (parsed.type === 'error') {
          assistantMsg.content += `\n\n**Error:** ${parsed.message}\n\nCheck your FreeLLMAPI key in **Settings**.`;
          bubbleEl.innerHTML = renderMarkdown(assistantMsg.content);
        } else {
          const delta = parsed?.choices?.[0]?.delta?.content;
          if (delta) {
            assistantMsg.content += delta;
            bubbleEl.innerHTML = renderMarkdown(assistantMsg.content);
            wireCopyButtons(assistantEl);
            container.scrollTop = container.scrollHeight;
          }
        }
      }
    }
  } catch (err) {
    if (err.name !== 'AbortError') {
      assistantMsg.content = `**Request failed:** ${err.message}`;
      bubbleEl.innerHTML = renderMarkdown(assistantMsg.content);
    }
  } finally {
    state.streaming = false;
    state.abortCtrl = null;
    sendBtn.textContent = 'Send';
    sendBtn.classList.remove('stop');
    chat.updatedAt = Date.now();
    await saveCurrentChat();
  }
}

async function refreshStatus() {
  const dot = $('#statusDot');
  const title = $('#statusTitle');
  const sub = $('#statusSub');
  const badge = $('#poolBadge');

  try {
    const res = await fetch(apiUrl('/api/models/status'));
    const data = await res.json();
    if (data.connected) {
      dot.className = 'status-dot online';
      title.textContent = `${data.readyCount} models ready`;
      sub.textContent = `${data.cooldownCount} on cooldown · ${state.config?.baseUrl || 'localhost:3001'}`;
      badge.textContent = `Pool: ${data.readyCount} ready · Auto-routing`;
    } else {
      dot.className = state.config?.hasApiKey ? 'status-dot offline' : 'status-dot warn';
      title.textContent = state.config?.hasApiKey ? 'Gateway unreachable' : 'API key needed';
      sub.textContent = data.error || 'Click to configure';
      badge.textContent = 'Configure FreeLLMAPI in Settings';
    }
  } catch {
    dot.className = 'status-dot offline';
    title.textContent = 'Backend offline';
    sub.textContent = getBackendUrl() || '127.0.0.1:3456';
    badge.textContent = 'Start AutoPilot or set Tunnel URL';
  }
}

async function loadConfig() {
  $('#cfgBackendUrl').value = getBackendUrl() || 'http://127.0.0.1:3456';
  try {
    const res = await fetch(apiUrl('/api/config'));
    state.config = await res.json();
    $('#cfgBaseUrl').value = state.config.baseUrl || 'http://localhost:3001';
    $('#cfgApiKey').value = '';
    $('#cfgKeyHint').textContent = state.config.hasApiKey
      ? `Saved key: ${state.config.apiKeyMasked} (leave blank to keep)`
      : 'Paste your freellmapi-... Unified API Key from your FreeLLMAPI dashboard.';
    $('#cfgStrategy').value = state.config.strategy || 'smart';
    $('#cfgSystemPrompt').value = state.config.systemPrompt || '';
  } catch {
    state.config = null;
  }
}

function openSettings() {
  loadConfig();
  $('#settingsModal').classList.remove('hidden');
}

function closeSettings() {
  $('#settingsModal').classList.add('hidden');
}

async function init() {
  await loadConfig();
  await refreshStatus();

  try {
    const chatsRes = await fetch(apiUrl('/api/chats'));
    const chatsData = await chatsRes.json();
    state.chats = chatsData.chats || [];
    if (state.chats.length > 0) {
      state.currentChatId = state.chats[0].id;
    }
  } catch {
    state.chats = [];
  }
  renderChatList();
  renderMessages();

  $('#newChatBtn').onclick = createNewChat;
  $('#sendBtn').onclick = () => sendPrompt();
  $('#openSettingsBtn').onclick = openSettings;
  $('#statusCard').onclick = openSettings;
  $('#closeSettingsBtn').onclick = closeSettings;
  $('#cancelSettingsBtn').onclick = closeSettings;
  $('#clearActionBtn').onclick = () => setAction(state.action);

  $$('.mode-pill').forEach((pill) => {
    pill.onclick = () => {
      state.mode = pill.dataset.mode;
      $$('.mode-pill').forEach((p) => p.classList.toggle('active', p === pill));
    };
  });

  $$('.action-chip').forEach((chip) => {
    chip.onclick = () => setAction(chip.dataset.action);
  });

  $$('.starter-card').forEach((card) => {
    card.onclick = () => {
      if (card.dataset.action) {
        state.action = '';
        setAction(card.dataset.action);
      }
      if (card.dataset.prompt) {
        if (card.dataset.action === 'summarize') {
          $('#promptInput').focus();
        } else {
          sendPrompt(card.dataset.prompt);
        }
      }
    };
  });

  const input = $('#promptInput');
  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 180)}px`;
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendPrompt();
    }
  });

  $('#settingsForm').onsubmit = async (e) => {
    e.preventDefault();
    const backendUrl = $('#cfgBackendUrl').value.trim().replace(/\/+$/, '');
    if (backendUrl) {
      localStorage.setItem('autopilot_backend_url', backendUrl);
    }

    const body = {
      baseUrl: $('#cfgBaseUrl').value.trim(),
      strategy: $('#cfgStrategy').value,
      systemPrompt: $('#cfgSystemPrompt').value,
    };
    const keyVal = $('#cfgApiKey').value.trim();
    if (keyVal) body.apiKey = keyVal;

    await fetch(apiUrl('/api/config'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).catch(() => {});
    await loadConfig();
    await refreshStatus();
    closeSettings();
  };
}

init();
