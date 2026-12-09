    const DEFAULT_ADM_EMAIL = "subcomissaomusicapaz@gmail.com";
    const DEFAULT_ADM_PASS_HASH = "442b3a897044a31c7cffbc99014bad6cb192964cf090b82940af32bbc1746ace";
    const TVPAZ_WHATSAPP_NUMBER = "244937444722";

    const ADM_CREDS_STORAGE_KEY = "tvpaz_adm_custom_creds_v1";
    const ADM_LOCK_STORAGE_KEY = "tvpaz_adm_lock_v1";
    const ADM_SESSION_META_KEY = "tvpaz_adm_session_meta_v1";
    const MAX_ADM_ATTEMPTS = 4;
    const ADM_LOCK_MS = 60 * 1000;
    const ADM_SESSION_TTL_MS = 30 * 60 * 1000;

    const defaultVideos = [
        {
            id: 1,
            title: "Matondo Mingi // CCBB - IEBA BETHEL // Tarde Musical (Viagem Evangélica no Damba)",
            platform: "YouTube",
            category: "Produção de Eventos",
            youtubeId: "rXapaq7vlv4",
            url: "https://www.youtube.com/watch?v=rXapaq7vlv4",
            mediaData: "",
            mediaType: "",
            desc: "Tarde musical realizada pelo Coro Conservatório Baptista de Bethel para apoio à viagem missionária ao Uíge (Damba)."
        },
        {
            id: 2,
            title: "Ku nsi ya velela — Coro Conservatório Baptista Região Luanda Sul",
            platform: "YouTube",
            category: "Canto Coral",
            youtubeId: "fM4TuNtbios",
            url: "https://www.youtube.com/watch?v=fM4TuNtbios",
            mediaData: "",
            mediaType: "",
            desc: "Valorização do canto coral gospel na tarde musical realizada no templo da IEBA Golf 1."
        },
        {
            id: 3,
            title: "TOKUMISA KOMBO na YESU — Coro Conservatório Baptista Região Luanda Sul",
            platform: "YouTube",
            category: "Jornalismo",
            youtubeId: "WJDh-ks4nY0",
            url: "https://www.youtube.com/watch?v=WJDh-ks4nY0",
            mediaData: "",
            mediaType: "",
            desc: "Reportagem e cobertura especial de louvor, adoração e preparação para o concerto coral."
        },
        {
            id: 4,
            title: "Transmissões ao Vivo & Coberturas — Facebook Oficial (Utukayani)",
            platform: "Facebook",
            category: "Jornalismo",
            youtubeId: "",
            url: "https://www.facebook.com/Utukayani",
            mediaData: "",
            mediaType: "",
            desc: "Acompanhe as lives de grupos corais, entrevistas e reportagens na página oficial da TV Paz Angola."
        }
    ];

    const defaultGallery = [
        {
            id: 101,
            title: "Logótipo Oficial — TV Paz Angola",
            fileName: "logo.png",
            fileType: "image/png",
            fileData: "./logo.png",
            url: "https://www.facebook.com/Utukayani",
            desc: "Identidade visual oficial da TV Paz Angola."
        },
        {
            id: 102,
            title: "Canal Oficial no YouTube (@tvpaz-angola)",
            fileName: "",
            fileType: "link",
            fileData: "",
            url: "https://youtube.com/@tvpaz-angola",
            desc: "Acesso direto às produções, concertos corais e reportagens."
        }
    ];

    const defaultEvents = [
        {
            date: "Produção & Eventos Corais",
            title: "Realização e Cobertura de Concertos e Tardes Musicais",
            place: "Luanda — Angola (Contacto: 937 444 722)"
        },
        {
            date: "Preparação 2027",
            title: "Grande Concerto Coral — Coro Conservatório Baptista da IEBA",
            place: "Região Luanda Sul"
        }
    ];

    function escapeHTML(val) {
        return String(val ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function sanitizeText(val, maxLen = 500) {
        return String(val ?? "")
            .replace(/[\u0000-\u001F\u007F]/g, "")
            .trim()
            .slice(0, maxLen);
    }

    function sanitizeSafeUrl(rawUrl) {
        const cleaned = sanitizeText(rawUrl, 1000);
        if (!cleaned) return "";
        try {
            const parsed = new URL(cleaned, window.location.origin);
            if (parsed.protocol === "https:" || parsed.protocol === "http:") {
                return parsed.href;
            }
            return "";
        } catch {
            return "";
        }
    }

    function sanitizeMediaDataUrl(dataUrl) {
        const str = String(dataUrl ?? "");
        if (!str) return "";
        if (str === "./logo.png" || str === "logo.png") return "./logo.png";
        if (/^data:(image|video|audio|application\/pdf|text\/plain)\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+$/i.test(str)) {
            return str;
        }
        return "";
    }

    function generateSaltHex(bytesLen = 16) {
        const arr = new Uint8Array(bytesLen);
        crypto.getRandomValues(arr);
        return Array.from(arr, b => b.toString(16).padStart(2, "0")).join("");
    }

    function constantTimeEqual(a, b) {
        if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
        let diff = 0;
        for (let i = 0; i < a.length; i++) {
            diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
        }
        return diff === 0;
    }

    function getCustomAdmCreds() {
        try {
            const raw = localStorage.getItem(ADM_CREDS_STORAGE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }

    function saveCustomAdmCreds(obj) {
        localStorage.setItem(ADM_CREDS_STORAGE_KEY, JSON.stringify(obj));
    }

    function hasActiveAdmSession() {
        if (sessionStorage.getItem("tvpaz_adm_auth") !== "true") return false;
        try {
            const raw = sessionStorage.getItem(ADM_SESSION_META_KEY);
            if (!raw) return false;
            const meta = JSON.parse(raw);
            if (!meta || !meta.expiresAt || Date.now() > meta.expiresAt) {
                sessionStorage.removeItem("tvpaz_adm_auth");
                sessionStorage.removeItem(ADM_SESSION_META_KEY);
                return false;
            }
            meta.expiresAt = Date.now() + ADM_SESSION_TTL_MS;
            sessionStorage.setItem(ADM_SESSION_META_KEY, JSON.stringify(meta));
            return true;
        } catch {
            return false;
        }
    }

    function setActiveAdmSession(labelText) {
        sessionStorage.setItem("tvpaz_adm_auth", "true");
        sessionStorage.setItem(ADM_SESSION_META_KEY, JSON.stringify({
            label: sanitizeText(labelText, 120),
            expiresAt: Date.now() + ADM_SESSION_TTL_MS
        }));
    }

    function getAdmLock() {
        try {
            const raw = localStorage.getItem(ADM_LOCK_STORAGE_KEY);
            return raw ? JSON.parse(raw) : { attempts: 0, lockedUntil: 0 };
        } catch {
            return { attempts: 0, lockedUntil: 0 };
        }
    }

    function setAdmLock(state) {
        localStorage.setItem(ADM_LOCK_STORAGE_KEY, JSON.stringify(state));
    }

    function clearAdmLock() {
        localStorage.removeItem(ADM_LOCK_STORAGE_KEY);
    }

    function isAdmLockedNow() {
        const lock = getAdmLock();
        if (lock.lockedUntil > Date.now()) {
            const sec = Math.ceil((lock.lockedUntil - Date.now()) / 1000);
            const errEl = document.getElementById("adm-error");
            const btnLogin = document.getElementById("btn-adm-login");
            if (btnLogin) btnLogin.disabled = true;
            if (errEl) {
                errEl.style.display = "block";
                errEl.textContent = `Muitas tentativas inválidas. Aguarde ${sec}s por segurança.`;
            }
            return true;
        }
        if (lock.lockedUntil > 0 && Date.now() >= lock.lockedUntil) {
            clearAdmLock();
            const btnLogin = document.getElementById("btn-adm-login");
            if (btnLogin) btnLogin.disabled = false;
        }
        return false;
    }

    let videos = JSON.parse(localStorage.getItem("tvpaz_videos_v6")) || defaultVideos;
    let gallery = JSON.parse(localStorage.getItem("tvpaz_gallery_v6")) || defaultGallery;
    let events = JSON.parse(localStorage.getItem("tvpaz_events_v6")) || defaultEvents;
    let coverageRequests = JSON.parse(localStorage.getItem("tvpaz_coverage_v6")) || [];
    let currentCat = "Todos";
    let isAdmLoggedIn = hasActiveAdmSession();

    function saveVideos() {
        try {
            localStorage.setItem("tvpaz_videos_v6", JSON.stringify(videos));
        } catch (e) {
            alert("Aviso: ficheiro grande demais para armazenamento local permanente; ficará disponível nesta sessão.");
        }
    }

    function saveGallery() {
        try {
            localStorage.setItem("tvpaz_gallery_v6", JSON.stringify(gallery));
        } catch (e) {
            alert("Aviso: ficheiro grande demais para armazenamento local permanente; ficará disponível nesta sessão.");
        }
    }

    function saveCoverageRequests() {
        localStorage.setItem("tvpaz_coverage_v6", JSON.stringify(coverageRequests));
    }

    function submitCoverageRequest() {
        const name = sanitizeText(document.getElementById("cov-name").value, 100);
        const phone = sanitizeText(document.getElementById("cov-phone").value, 40);
        const type = sanitizeText(document.getElementById("cov-type").value, 100);
        const date = sanitizeText(document.getElementById("cov-date").value, 80);
        const location = sanitizeText(document.getElementById("cov-location").value, 150);
        const details = sanitizeText(document.getElementById("cov-details").value, 500);

        if (!name || !phone || !date || !location) {
            return alert("Por favor, preencha o nome, telefone/WhatsApp, data/hora e local da atividade.");
        }

        const record = {
            id: Date.now(),
            createdAt: new Date().toLocaleString("pt-PT"),
            name,
            phone,
            type,
            date,
            location,
            details,
            status: "Enviado via WhatsApp"
        };

        coverageRequests.unshift(record);
        saveCoverageRequests();
        if (isAdmLoggedIn) renderAdmCoverage();

        const message = [
            "Paz do Senhor! Novo pedido de cobertura — *TV Paz Angola*:",
            `• *Solicitante:* ${name}`,
            `• *Contacto:* ${phone}`,
            `• *Serviço:* ${type}`,
            `• *Data/Hora:* ${date}`,
            `• *Local/Organização:* ${location}`,
            details ? `• *Detalhes:* ${details}` : ""
        ].filter(Boolean).join("\n");

        const waUrl = `https://wa.me/${TVPAZ_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

        const fbEl = document.getElementById("cov-feedback");
        fbEl.style.display = "block";
        setTimeout(() => { fbEl.style.display = "none"; }, 4000);

        document.getElementById("cov-name").value = "";
        document.getElementById("cov-phone").value = "";
        document.getElementById("cov-date").value = "";
        document.getElementById("cov-location").value = "";
        document.getElementById("cov-details").value = "";

        window.open(waUrl, "_blank", "noopener,noreferrer");
    }

    function renderAdmCoverage() {
        const box = document.getElementById("adm-coverage-list");
        if (!box) return;
        if (!coverageRequests.length) {
            box.innerHTML = `<p style="font-size:0.8rem;color:var(--brand-muted);">Ainda não existem pedidos de cobertura arquivados.</p>`;
            return;
        }
        box.innerHTML = coverageRequests.map(r => `
            <div class="adm-item-row">
                <div style="text-align:left;">
                    <strong>${escapeHTML(r.name)}</strong> • <span style="color:var(--brand-muted);">${escapeHTML(r.phone)}</span>
                    <div style="font-size:0.78rem;font-weight:700;margin-top:2px;">${escapeHTML(r.type)} — ${escapeHTML(r.date)}</div>
                    <div style="font-size:0.75rem;color:var(--brand-muted);">📍 ${escapeHTML(r.location)}</div>
                    ${r.details ? `<div style="font-size:0.75rem;margin-top:3px;">${escapeHTML(r.details)}</div>` : ""}
                    <div style="font-size:0.7rem;color:var(--brand-muted);margin-top:3px;">Arquivado em: ${escapeHTML(r.createdAt)}</div>
                    <span class="status-badge">${escapeHTML(r.status)}</span>
                </div>
                <button type="button" class="btn-danger" onclick="deleteCoverageRequest(${Number(r.id)})">Apagar</button>
            </div>
        `).join("");
    }

    function deleteCoverageRequest(id) {
        if (!hasActiveAdmSession()) return;
        coverageRequests = coverageRequests.filter(r => r.id !== id);
        saveCoverageRequests();
        renderAdmCoverage();
    }

    function readFileAsDataUrl(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    async function sha256Hex(str) {
        const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    }

    function toggleAdmRegisterMode(showRegister) {
        const regPanel = document.getElementById("adm-register-panel");
        const signPanel = document.getElementById("adm-signin-panel");
        const errEl = document.getElementById("adm-error");
        if (errEl) errEl.style.display = "none";
        if (regPanel) regPanel.style.display = showRegister ? "block" : "none";
        if (signPanel) signPanel.style.display = showRegister ? "none" : "block";
    }

    async function saveAdmRegistration() {
        const name = sanitizeText(document.getElementById("adm-reg-name").value, 80);
        const email = sanitizeText(document.getElementById("adm-reg-email").value, 100).toLowerCase();
        const pass = document.getElementById("adm-reg-pass").value;
        const pin = sanitizeText(document.getElementById("adm-reg-pin").value, 6);

        if (!email || !email.includes("@")) {
            return alert("Introduza um e-mail de administração válido.");
        }
        if (!pass || pass.length < 6) {
            return alert("A senha deve ter pelo menos 6 caracteres.");
        }
        if (!/^\d{4,6}$/.test(pin)) {
            return alert("O PIN de segurança deve conter entre 4 e 6 dígitos numéricos.");
        }

        const salt = generateSaltHex(16);
        const passHash = await sha256Hex(`${salt}:${email}:${pass}`);
        const pinHash = await sha256Hex(`${salt}:${pin}`);

        saveCustomAdmCreds({
            adminName: name || "Administrador TV Paz Angola",
            email,
            salt,
            passHash,
            pinHash,
            savedAt: new Date().toISOString()
        });

        document.getElementById("adm-reg-pass").value = "";
        document.getElementById("adm-reg-pin").value = "";
        clearAdmLock();
        toggleAdmRegisterMode(false);
        const label = name ? `${name} (${email})` : email;
        setActiveAdmSession(label);
        isAdmLoggedIn = true;
        updateAdmView();
        alert("Dados do ADM cadastrados e guardados com segurança!");
    }

    function openAdmUpdateCredentials() {
        if (!hasActiveAdmSession()) return;
        logoutAdm();
        toggleAdmRegisterMode(true);
    }

    async function loginAdm() {
        if (isAdmLockedNow()) return;

        const email = sanitizeText(document.getElementById("adm-email").value, 100).toLowerCase();
        const pass = document.getElementById("adm-pass").value;
        const pin = sanitizeText(document.getElementById("adm-pin")?.value || "", 6);
        const errEl = document.getElementById("adm-error");

        const customCreds = getCustomAdmCreds();
        const passHash = await sha256Hex(pass);

        let authenticated = false;
        let activeLabel = DEFAULT_ADM_EMAIL;

        if (customCreds) {
            const candidatePassHash = await sha256Hex(`${customCreds.salt}:${email}:${pass}`);
            const candidatePinHash = pin ? await sha256Hex(`${customCreds.salt}:${pin}`) : "";
            const emailOk = constantTimeEqual(email, customCreds.email);
            const passOk = constantTimeEqual(candidatePassHash, customCreds.passHash);
            const pinOk = customCreds.pinHash ? constantTimeEqual(candidatePinHash, customCreds.pinHash) : true;
            if (emailOk && passOk && pinOk) {
                authenticated = true;
                activeLabel = customCreds.adminName ? `${customCreds.adminName} (${customCreds.email})` : customCreds.email;
            }
        } else {
            if (constantTimeEqual(email, DEFAULT_ADM_EMAIL) && constantTimeEqual(passHash, DEFAULT_ADM_PASS_HASH)) {
                authenticated = true;
                activeLabel = DEFAULT_ADM_EMAIL;
            }
        }

        if (authenticated) {
            clearAdmLock();
            isAdmLoggedIn = true;
            setActiveAdmSession(activeLabel);
            errEl.style.display = "none";
            document.getElementById("adm-pass").value = "";
            if (document.getElementById("adm-pin")) document.getElementById("adm-pin").value = "";
            updateAdmView();
        } else {
            const lock = getAdmLock();
            const nextAttempts = lock.attempts + 1;
            errEl.style.display = "block";
            if (nextAttempts >= MAX_ADM_ATTEMPTS) {
                setAdmLock({ attempts: 0, lockedUntil: Date.now() + ADM_LOCK_MS });
                isAdmLockedNow();
            } else {
                setAdmLock({ attempts: nextAttempts, lockedUntil: 0 });
                errEl.textContent = `E-mail ou senha incorretos. Tentativa ${nextAttempts} de ${MAX_ADM_ATTEMPTS}.`;
            }
        }
    }

    function logoutAdm() {
        isAdmLoggedIn = false;
        sessionStorage.removeItem("tvpaz_adm_auth");
        sessionStorage.removeItem(ADM_SESSION_META_KEY);
        updateAdmView();
    }

    function updateAdmView() {
        isAdmLoggedIn = hasActiveAdmSession();
        const customCreds = getCustomAdmCreds();
        const pinGroup = document.getElementById("adm-pin-group");
        if (pinGroup) {
            pinGroup.style.display = customCreds && customCreds.pinHash ? "block" : "none";
        }

        document.getElementById("adm-login-box").style.display = isAdmLoggedIn ? "none" : "block";
        document.getElementById("adm-dashboard").style.display = isAdmLoggedIn ? "block" : "none";

        if (!isAdmLoggedIn && !customCreds) {
            const regPanel = document.getElementById("adm-register-panel");
            const signPanel = document.getElementById("adm-signin-panel");
            if (regPanel && signPanel) {
                regPanel.style.display = "none";
                signPanel.style.display = "block";
            }
        }

        if (isAdmLoggedIn) {
            let metaLabel = customCreds ? (customCreds.adminName ? `${customCreds.adminName} (${customCreds.email})` : customCreds.email) : DEFAULT_ADM_EMAIL;
            try {
                const rawMeta = sessionStorage.getItem(ADM_SESSION_META_KEY);
                if (rawMeta) {
                    const parsedMeta = JSON.parse(rawMeta);
                    if (parsedMeta && parsedMeta.label) metaLabel = parsedMeta.label;
                }
            } catch {}
            const userEl = document.getElementById("adm-logged-user");
            if (userEl) userEl.textContent = metaLabel;
            renderAdmCoverage();
            renderAdmManage();
            renderAdmGalleryManage();
        }
    }

    function toggleTheme() {
        document.body.classList.toggle("dark-mode");
        const isDark = document.body.classList.contains("dark-mode");
        document.getElementById("btn-theme").textContent = isDark ? "☀️" : "🌙";
        localStorage.setItem("tvpaz_theme", isDark ? "dark" : "light");
    }

    if (localStorage.getItem("tvpaz_theme") === "dark") {
        document.body.classList.add("dark-mode");
        document.getElementById("btn-theme").textContent = "☀️";
    }

    function toggleNavDrawer(force) {
        const el = document.getElementById("nav-drawer");
        const btn = document.getElementById("btn-menu");
        const nextOpen = typeof force === "boolean" ? force : !el.classList.contains("open");
        el.classList.toggle("open", nextOpen);
        if (btn) btn.textContent = nextOpen ? "✕" : "☰";
    }

    function switchTab(id) {
        document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
        const target = document.getElementById(id);
        if (target) target.classList.add("active");
        document.querySelectorAll(".bottom-bar button").forEach(b => b.classList.remove("active"));
        const navBtn = document.getElementById("nav-" + id);
        if (navBtn) navBtn.classList.add("active");
        if (id === "adm") updateAdmView();
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function extractYouTubeId(url) {
        const reg = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
        const match = String(url).match(reg);
        return match ? match[1] : "";
    }

    function setStageMedia(htmlContent, titleText, extUrl) {
        const stage = document.getElementById("player-stage");
        stage.innerHTML = htmlContent;
        document.getElementById("player-now-title").textContent = sanitizeText(titleText, 180);
        const extLink = document.getElementById("player-ext-link");
        const safeExt = sanitizeSafeUrl(extUrl);
        if (safeExt) {
            extLink.href = safeExt;
            extLink.style.display = "inline-flex";
        } else {
            extLink.style.display = "none";
        }
        stage.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function playInPortal(video) {
        const safeMedia = sanitizeMediaDataUrl(video.mediaData);
        const safeUrl = sanitizeSafeUrl(video.url);
        const safeTitle = escapeHTML(video.title);
        if (safeMedia && video.mediaType && video.mediaType.startsWith("video/")) {
            setStageMedia(
                `<video src="${escapeHTML(safeMedia)}" controls autoplay playsinline style="position:absolute;inset:0;width:100%;height:100%;background:#0d0704;"></video>`,
                "▶ A reproduzir ficheiro: " + video.title,
                safeUrl
            );
        } else if (video.youtubeId && /^[a-zA-Z0-9_-]{11}$/.test(video.youtubeId)) {
            setStageMedia(
                `<iframe id="main-player" src="https://www.youtube.com/embed/${encodeURIComponent(video.youtubeId)}?autoplay=1" title="TV Paz Angola Player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`,
                "▶ A reproduzir: " + video.title,
                safeUrl
            );
        } else if (safeUrl) {
            window.open(safeUrl, "_blank", "noopener,noreferrer");
        }
    }

    function openGalleryItem(item) {
        const safeFile = sanitizeMediaDataUrl(item.fileData);
        const safeUrl = sanitizeSafeUrl(item.url);
        if (safeFile && item.fileType && item.fileType.startsWith("image/")) {
            switchTab("inicio");
            setStageMedia(
                `<img class="preview-media" src="${escapeHTML(safeFile)}" alt="${escapeHTML(item.title)}">`,
                "🖼️ Galeria: " + item.title,
                safeUrl
            );
        } else if (safeFile && item.fileType && item.fileType.startsWith("video/")) {
            switchTab("inicio");
            setStageMedia(
                `<video src="${escapeHTML(safeFile)}" controls autoplay playsinline style="position:absolute;inset:0;width:100%;height:100%;background:#0d0704;"></video>`,
                "🎬 Vídeo da Galeria: " + item.title,
                safeUrl
            );
        } else if (safeFile) {
            const a = document.createElement("a");
            a.href = safeFile;
            a.download = sanitizeText(item.fileName || "ficheiro", 120);
            a.click();
        } else if (safeUrl) {
            window.open(safeUrl, "_blank", "noopener,noreferrer");
        }
    }

    function filterVideos(cat, btn) {
        currentCat = cat;
        document.querySelectorAll(".cat-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderVideos();
    }

    function renderVideos() {
        const grid = document.getElementById("videos-list");
        grid.innerHTML = "";
        const filtered = videos.filter(v => currentCat === "Todos" || v.category === currentCat);
        document.getElementById("videos-count").textContent = `${filtered.length} vídeos`;

        filtered.forEach(v => {
            let thumb = "./logo.png";
            let imgClass = "logo-fallback";
            const safeMedia = sanitizeMediaDataUrl(v.mediaData);
            const safeUrl = sanitizeSafeUrl(v.url);

            if (safeMedia && v.mediaType && v.mediaType.startsWith("image/")) {
                thumb = safeMedia;
                imgClass = "";
            } else if (v.youtubeId && /^[a-zA-Z0-9_-]{11}$/.test(v.youtubeId)) {
                thumb = `https://img.youtube.com/vi/${encodeURIComponent(v.youtubeId)}/hqdefault.jpg`;
                imgClass = "";
            }

            const card = document.createElement("div");
            card.className = "video-card";
            card.innerHTML = `
                <div class="thumb-wrap">
                    <span class="platform-badge">${escapeHTML(v.platform)} • ${escapeHTML(v.category)}</span>
                    <img src="${escapeHTML(thumb)}" class="${imgClass}" alt="${escapeHTML(v.title)}">
                    <div class="play-overlay">▶</div>
                </div>
                <div class="video-body">
                    <div class="video-title">${escapeHTML(v.title)}</div>
                    <div class="video-desc">${escapeHTML(v.desc || "")}</div>
                    <div class="video-footer">
                        <button type="button" class="btn-watch">${(v.youtubeId || (safeMedia && v.mediaType && v.mediaType.startsWith("video/"))) ? "Assistir Aqui" : "Abrir Link"}</button>
                        ${safeUrl ? `<a href="${escapeHTML(safeUrl)}" target="_blank" rel="noopener noreferrer" class="btn-ext">Link ↗</a>` : ""}
                    </div>
                </div>
            `;
            card.querySelector(".thumb-wrap").onclick = () => playInPortal(v);
            card.querySelector(".btn-watch").onclick = () => playInPortal(v);
            grid.appendChild(card);
        });
    }

    function renderGallery() {
        const box = document.getElementById("gallery-list");
        if (!box) return;
        box.innerHTML = gallery.map(item => {
            const safeFile = sanitizeMediaDataUrl(item.fileData);
            const safeUrl = sanitizeSafeUrl(item.url);
            let thumbHtml = `<div class="gallery-doc-badge">🔗 ${escapeHTML(item.fileName ? "Ficheiro: " + item.fileName : "Link Externo")}</div>`;
            if (safeFile && item.fileType && item.fileType.startsWith("image/")) {
                thumbHtml = `<img src="${escapeHTML(safeFile)}" alt="${escapeHTML(item.title)}">`;
            } else if (safeFile && item.fileType && item.fileType.startsWith("video/")) {
                thumbHtml = `<video src="${escapeHTML(safeFile)}" muted playsinline></video>`;
            }

            return `
                <div class="gallery-item">
                    <div class="gallery-thumb">${thumbHtml}</div>
                    <div class="gallery-body">
                        <div class="gallery-title">${escapeHTML(item.title)}</div>
                        <div class="gallery-meta">${escapeHTML(item.desc || (item.fileName || "Link partilhado"))}</div>
                        <div class="gallery-actions">
                            <button type="button" class="btn-watch" onclick="openGalleryItemById(${Number(item.id)})">${safeFile ? "Abrir Ficheiro" : "Abrir Link"}</button>
                            ${safeUrl ? `<a href="${escapeHTML(safeUrl)}" target="_blank" rel="noopener noreferrer" class="btn-ext">Link ↗</a>` : ""}
                        </div>
                    </div>
                </div>
            `;
        }).join("");
    }

    function openGalleryItemById(id) {
        const found = gallery.find(g => g.id === id);
        if (found) openGalleryItem(found);
    }

    function renderAdmGalleryManage() {
        const box = document.getElementById("adm-gallery-manage");
        if (!box) return;
        box.innerHTML = gallery.map(g => `
            <div class="adm-item-row">
                <div style="text-align:left;">
                    <strong>${escapeHTML(g.title)}</strong>
                    <div style="font-size:0.74rem;color:var(--brand-muted);">${escapeHTML(g.fileName || "Link")} ${g.url ? "• " + escapeHTML(g.url) : ""}</div>
                </div>
                <button type="button" class="btn-danger" onclick="deleteGalleryItem(${Number(g.id)})">Remover</button>
            </div>
        `).join("");
    }

    function deleteGalleryItem(id) {
        if (!hasActiveAdmSession()) return;
        gallery = gallery.filter(g => g.id !== id);
        saveGallery();
        renderGallery();
        renderAdmGalleryManage();
    }

    async function addGalleryItem() {
        if (!hasActiveAdmSession()) return alert("Acesso negado. Faça login no painel ADM.");
        const title = sanitizeText(document.getElementById("gal-title").value, 140);
        const fileInput = document.getElementById("gal-file");
        const rawUrl = document.getElementById("gal-url").value.trim();
        const url = rawUrl ? sanitizeSafeUrl(rawUrl) : "";
        const desc = sanitizeText(document.getElementById("gal-desc").value, 300);
        const file = fileInput.files && fileInput.files[0];

        if (rawUrl && !url) {
            return alert("Link inválido. Use um endereço que comece por https:// ou http://.");
        }
        if (!title && !file && !url) {
            return alert("Escolha um ficheiro, insira um link ou preencha um título.");
        }

        let fileData = "";
        let fileName = "";
        let fileType = "link";
        if (file) {
            fileName = sanitizeText(file.name, 140);
            fileType = sanitizeText(file.type || "application/octet-stream", 80);
            fileData = sanitizeMediaDataUrl(await readFileAsDataUrl(file));
        }

        gallery.unshift({
            id: Date.now(),
            title: title || fileName || url,
            fileName,
            fileType,
            fileData,
            url,
            desc
        });
        saveGallery();

        document.getElementById("gal-title").value = "";
        fileInput.value = "";
        document.getElementById("gal-url").value = "";
        document.getElementById("gal-desc").value = "";
        renderGallery();
        renderAdmGalleryManage();
        switchTab("lives");
        alert("Item adicionado à galeria!");
    }

    function renderAdmManage() {
        const box = document.getElementById("adm-videos-manage");
        box.innerHTML = videos.map(v => `
            <div class="adm-item-row">
                <div style="text-align:left;">
                    <strong>${escapeHTML(v.title)}</strong>
                    <div style="font-size:0.74rem;color:var(--brand-muted);">${escapeHTML(v.platform)} • ${escapeHTML(v.category)}</div>
                </div>
                <button type="button" class="btn-danger" onclick="deleteVideo(${Number(v.id)})">Remover</button>
            </div>
        `).join("");
    }

    function deleteVideo(id) {
        if (!hasActiveAdmSession()) return;
        videos = videos.filter(v => v.id !== id);
        saveVideos();
        renderVideos();
        renderAdmManage();
    }

    function renderEvents() {
        const container = document.getElementById("events-list");
        container.innerHTML = events.map(ev => `
            <div class="event-item">
                <span class="event-date">${escapeHTML(ev.date)}</span>
                <div style="font-weight:800;font-size:0.95rem;text-align:left;">${escapeHTML(ev.title)}</div>
                <div style="font-size:0.8rem;color:var(--brand-muted);text-align:left;">📍 ${escapeHTML(ev.place)}</div>
            </div>
        `).join("");
    }

    async function addVideoItem() {
        if (!hasActiveAdmSession()) return alert("Acesso negado. Faça login no painel ADM.");
        const title = sanitizeText(document.getElementById("vid-title").value, 160);
        const platform = sanitizeText(document.getElementById("vid-platform").value, 60);
        const category = sanitizeText(document.getElementById("vid-cat").value, 60);
        const rawUrl = document.getElementById("vid-url").value.trim();
        const url = rawUrl ? sanitizeSafeUrl(rawUrl) : "";
        const fileInput = document.getElementById("vid-file");
        const desc = sanitizeText(document.getElementById("vid-desc").value, 400);
        const file = fileInput.files && fileInput.files[0];

        if (rawUrl && !url) {
            return alert("Link inválido. Use um endereço que comece por https:// ou http://.");
        }
        if (!title || (!url && !file)) return alert("Preencha o título e o link ou ficheiro.");

        let mediaData = "";
        let mediaType = "";
        if (file) {
            mediaType = sanitizeText(file.type || "", 80);
            mediaData = sanitizeMediaDataUrl(await readFileAsDataUrl(file));
        }

        const youtubeId = url ? extractYouTubeId(url) : "";
        videos.unshift({
            id: Date.now(),
            title,
            platform,
            category,
            youtubeId,
            url,
            mediaData,
            mediaType,
            desc
        });
        saveVideos();

        document.getElementById("vid-title").value = "";
        document.getElementById("vid-url").value = "";
        fileInput.value = "";
        document.getElementById("vid-desc").value = "";
        renderVideos();
        renderAdmManage();
        switchTab("inicio");
        alert("Conteúdo publicado no portal TV Paz Angola!");
    }

    function addEventItem() {
        if (!hasActiveAdmSession()) return alert("Acesso negado. Faça login no painel ADM.");
        const date = sanitizeText(document.getElementById("ev-date").value, 100);
        const title = sanitizeText(document.getElementById("ev-title").value, 160);
        const place = sanitizeText(document.getElementById("ev-place").value, 140);

        if (!date || !title) return alert("Preencha a data e o título do evento.");

        events.unshift({ date, title, place: place || "Luanda, Angola" });
        localStorage.setItem("tvpaz_events_v6", JSON.stringify(events));

        document.getElementById("ev-date").value = "";
        document.getElementById("ev-title").value = "";
        document.getElementById("ev-place").value = "";
        renderEvents();
        switchTab("agenda");
        alert("Evento adicionado à agenda!");
    }

    setInterval(() => {
        if (isAdmLoggedIn && !hasActiveAdmSession()) {
            logoutAdm();
        } else {
            isAdmLockedNow();
        }
    }, 15000);

    renderVideos();
    renderGallery();
    renderEvents();
    updateAdmView();

    if ("serviceWorker" in navigator) {
        window.addEventListener("load", () => {
            navigator.serviceWorker.register("./sw.js").catch(() => {});
        });
    }
