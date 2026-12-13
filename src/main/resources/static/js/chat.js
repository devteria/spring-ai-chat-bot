(() => {
    const app = document.querySelector('.app');
    const form = document.getElementById('composer');
    const input = document.getElementById('input');
    const send = document.getElementById('send');
    const messagesEl = document.getElementById('messages');
    const listEl = document.getElementById('conversation-list');
    const titleEl = document.getElementById('chat-title');

    // =====================================================================
    // API layer
    //
    // Both implementations below have the same shape, so the rest of this
    // file works with either one:
    //   createSession(name)    -> { id, userId, name }
    //   getSessions()          -> [{ id, userId, name }]
    //   getMessages(sessionId) -> [{ id, sessionId, type: 'USER' | 'ASSISTANT', content, createdAt }]
    //   chat(sessionId, text)  -> { message }
    //
    // To switch to the real session APIs, comment out the MOCK API
    // block and uncomment the REAL API block.
    // =====================================================================

    const postChat = async (sessionId, message) => {
        const res = await fetch('/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ session: sessionId, message }),
        });
        if (!res.ok) throw new Error(`POST /chat responded ${res.status}`);
        return res.json();
    };

    // ----- MOCK API: sessions kept in the browser (lost on reload) -----
    // const mockSessions = [];
    // const mockMessages = {};
    // const mockMessage = (sessionId, type, content) => ({
    //     id: crypto.randomUUID(), sessionId, type, content, createdAt: new Date().toISOString(),
    // });
    //
    // const api = {
    //     async createSession(name) {
    //         const session = { id: crypto.randomUUID(), userId: 'guest', name };
    //         mockSessions.unshift(session);
    //         mockMessages[session.id] = [];
    //         return session;
    //     },
    //     async getSessions() {
    //         return [...mockSessions];
    //     },
    //     async getMessages(sessionId) {
    //         return [...(mockMessages[sessionId] ?? [])];
    //     },
    //     async chat(sessionId, message) {
    //         const data = await postChat(sessionId, message);
    //         mockMessages[sessionId]?.push(
    //             mockMessage(sessionId, 'USER', message),
    //             mockMessage(sessionId, 'ASSISTANT', data.message ?? ''));
    //         return data;
    //     },
    // };

    // ----- REAL API: Spring session endpoints -----
    const request = async (method, url, body) => {
        const res = await fetch(url, {
            method,
            headers: body ? { 'Content-Type': 'application/json' } : undefined,
            body: body ? JSON.stringify(body) : undefined,
        });
        if (!res.ok) throw new Error(`${method} ${url} responded ${res.status}`);
        return res.json();
    };

    const api = {
        createSession: (name) => request('POST', '/sessions', { name }),
        getSessions: () => request('GET', '/sessions'),
        getMessages: (sessionId) => request('GET', `/sessions/${encodeURIComponent(sessionId)}/messages`),
        chat: (sessionId, message) => postChat(sessionId, message),
    };

    // =====================================================================
    // State
    // =====================================================================

    /** Sessions shown in the sidebar: [{ id, userId, name }] */
    let sessions = [];

    /**
     * Loaded conversations, by session ID.
     * A chat is { sessionId, messages: [{ type, content, status? }], busy, loading }.
     */
    const chats = new Map();

    const newDraft = () => ({ sessionId: null, messages: [], busy: false, loading: false });

    /** "New chat" that has no session yet; the session is created on the first message. */
    let draft = newDraft();
    let activeId = null; // null = the draft is open

    const current = () => (activeId ? chats.get(activeId) : draft);

    // =====================================================================
    // Rendering
    // =====================================================================

    const titleFrom = (text) => {
        const line = text.trim().replace(/\s+/g, ' ');
        return line.length <= 40 ? line : line.slice(0, 39) + '…';
    };

    const canRenderMarkdown = typeof window.marked !== 'undefined' && typeof window.DOMPurify !== 'undefined';

    const renderSidebar = (errorText) => {
        listEl.replaceChildren();

        if (errorText || sessions.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'conversation-list-empty';
            empty.textContent = errorText ?? 'No conversations yet';
            listEl.append(empty);
            return;
        }

        for (const s of sessions) {
            const item = document.createElement('button');
            item.type = 'button';
            item.className = 'conversation' + (s.id === activeId ? ' active' : '');
            if (s.id === activeId) item.setAttribute('aria-current', 'page');

            const title = document.createElement('span');
            title.className = 'conversation-title';
            title.textContent = s.name || 'Untitled';
            item.append(title);

            item.addEventListener('click', () => {
                app.classList.remove('sidebar-visible');
                openSession(s.id);
            });
            listEl.append(item);
        }
    };

    const renderMessage = (m) => {
        const role = m.type === 'USER' ? 'user' : 'assistant';
        const wrapper = document.createElement('div');
        wrapper.className = `message ${role}` + (m.status ? ` ${m.status}` : '');

        const avatar = document.createElement('div');
        avatar.className = 'avatar';
        avatar.textContent = role === 'user' ? 'You' : 'AI';

        const bubble = document.createElement('div');
        bubble.className = 'bubble';
        if (m.status === 'pending') {
            bubble.innerHTML = '<span class="typing" aria-label="AI is typing"><span></span><span></span><span></span></span>';
        } else if (role === 'assistant' && !m.status && canRenderMarkdown) {
            bubble.classList.add('markdown');
            bubble.innerHTML = DOMPurify.sanitize(marked.parse(m.content));
        } else {
            bubble.textContent = m.content;
        }

        wrapper.append(avatar, bubble);
        return wrapper;
    };

    const renderChat = () => {
        const chat = current();
        const session = sessions.find((s) => s.id === activeId);
        const title = session?.name || 'New chat';
        titleEl.textContent = title;
        document.title = `${title} · Spring AI Chat`;

        messagesEl.replaceChildren();
        if (chat.loading) {
            messagesEl.innerHTML = '<div class="empty-state"><p>Loading messages…</p></div>';
        } else if (chat.messages.length === 0) {
            messagesEl.innerHTML =
                '<div class="empty-state"><h2>How can I help you today?</h2><p>Ask anything to get started.</p></div>';
        } else {
            chat.messages.forEach((m) => messagesEl.append(renderMessage(m)));
        }
        messagesEl.scrollTop = messagesEl.scrollHeight;
        updateSendState();
    };

    const render = () => { renderSidebar(); renderChat(); };

    // =====================================================================
    // Actions
    // =====================================================================

    const loadSessions = async () => {
        try {
            sessions = await api.getSessions();
            renderSidebar();
        } catch (err) {
            console.error(err);
            renderSidebar('Could not load conversations');
        }
    };

    const openSession = async (sessionId) => {
        activeId = sessionId;

        let chat = chats.get(sessionId);
        if (!chat || chat.failed) {
            chat = { sessionId, messages: [], busy: false, loading: true, failed: false };
            chats.set(sessionId, chat);
            render();
            try {
                const messages = await api.getMessages(sessionId);
                chat.messages = messages.map((m) => ({ type: m.type, content: m.content }));
            } catch (err) {
                console.error(err);
                chat.failed = true; // retried on the next click
                chat.messages = [{ type: 'ASSISTANT', content: 'Could not load this conversation.', status: 'error' }];
            } finally {
                chat.loading = false;
            }
        }

        if (activeId === sessionId) render(); // still the open chat?
        input.focus();
    };

    const startNewChat = () => {
        // A draft that is still sending its first message becomes a real session soon; start a fresh one.
        if (draft.messages.length > 0) draft = newDraft();
        activeId = null;
        render();
        input.focus();
    };

    const sendMessage = async (text) => {
        const chat = current();
        chat.messages.push({ type: 'USER', content: text });
        const reply = { type: 'ASSISTANT', content: '', status: 'pending' };
        chat.messages.push(reply);
        chat.busy = true;
        render();

        try {
            // First message of a new chat: create the session, named after the message.
            if (!chat.sessionId) {
                const wasOpen = chat === current();
                const session = await api.createSession(titleFrom(text));
                chat.sessionId = session.id;
                chats.set(session.id, chat);
                sessions.unshift(session);
                if (chat === draft) draft = newDraft();
                if (wasOpen && activeId === null) activeId = session.id;

                // Show the new session in the sidebar now, without waiting for the AI reply.
                if (chat === current()) render(); else renderSidebar();
            }

            const data = await api.chat(chat.sessionId, text);
            reply.content = data.message ?? '';
            delete reply.status;
        } catch (err) {
            console.error(err);
            reply.content = 'Sorry, something went wrong getting a reply. Please try again.';
            reply.status = 'error';
        } finally {
            chat.busy = false;
            // The user may have switched conversations while waiting.
            if (chat === current()) render(); else renderSidebar();
        }
    };

    // =====================================================================
    // Composer and sidebar controls
    // =====================================================================

    const autoResize = () => {
        input.style.height = 'auto';
        input.style.height = input.scrollHeight + 'px';
    };

    function updateSendState() {
        const chat = current();
        send.disabled = chat.busy || chat.loading || input.value.trim() === '';
    }

    input.addEventListener('input', () => { autoResize(); updateSendState(); });

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
            e.preventDefault();
            form.requestSubmit();
        }
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value.trim();
        const chat = current();
        if (!text || chat.busy || chat.loading) return;
        input.value = '';
        autoResize();
        sendMessage(text);
    });

    document.getElementById('new-chat').addEventListener('click', () => {
        app.classList.remove('sidebar-visible');
        startNewChat();
    });
    document.getElementById('sidebar-open').addEventListener('click', () => app.classList.add('sidebar-visible'));
    document.getElementById('sidebar-close').addEventListener('click', () => app.classList.remove('sidebar-visible'));
    document.getElementById('backdrop').addEventListener('click', () => app.classList.remove('sidebar-visible'));

    // Start on a new chat and load the conversation list.
    renderChat();
    loadSessions();
    input.focus();
})();
