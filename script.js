// Aero LAN Messenger Interactive Calculations & Scripts

document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Interactive ROI Cost Calculator ---
    const slider = document.getElementById('seatSlider');
    const seatDisplay = document.getElementById('seatDisplay');
    const cloudCostEl = document.getElementById('cloudCost');
    const aeroCostEl = document.getElementById('aeroCost');
    const aeroPlanDescEl = document.getElementById('aeroPlanDesc');
    const savingsEl = document.getElementById('savingsAmount');

    // Typical Slack/Teams standard plan: $8.75 per user / month = $105/user/year
    const CLOUD_COST_PER_USER_YEAR = 8.75 * 12; // $105/year

    function getAeroPlan(seats) {
        if (seats <= 5) {
            return {
                cost: 0,
                costDisplay: "$0 (Free Evaluation)",
                plan: "Free Trial (Up to 5 Stations)",
                sub: "Capped at 5 concurrent LAN stations · No credit card required"
            };
        } else if (seats <= 25) {
            return {
                cost: 49,
                costDisplay: "$49 / year",
                plan: "Starter Pack (Up to 25 Users)",
                sub: "Only $1.96/user/year · Full AES-256-GCM LAN encryption & file drops"
            };
        } else if (seats <= 100) {
            return {
                cost: 150,
                costDisplay: "$150 / year",
                plan: "Business Tier (Up to 100 Users)",
                sub: "Only $1.50/user/year · Includes 5-Feature Master Control Panel"
            };
        } else if (seats <= 500) {
            return {
                cost: 400,
                costDisplay: "$400 / year",
                plan: "Professional Tier (Up to 500 Users)",
                sub: "Only $0.80/user/year · Multi-subnet routing + Master Control Panel"
            };
        } else {
            return {
                cost: 600,
                costDisplay: "$600 / year",
                plan: "Corporate Tier (Up to 1,000 Users)",
                sub: "Only $0.60/user/year · Optional $400 One-Time Add-on for Lifetime Access"
            };
        }
    }

    function updateCalculator() {
        if (!slider) return;
        const seats = parseInt(slider.value, 10);
        if (seatDisplay) seatDisplay.textContent = `${seats} Users`;

        const annualCloudCost = seats * CLOUD_COST_PER_USER_YEAR;
        const aero = getAeroPlan(seats);
        const annualSavings = Math.max(0, annualCloudCost - aero.cost);

        if (cloudCostEl) {
            cloudCostEl.textContent = `$${annualCloudCost.toLocaleString()} / year`;
        }
        if (aeroCostEl) {
            aeroCostEl.textContent = aero.costDisplay;
        }
        if (aeroPlanDescEl) {
            aeroPlanDescEl.textContent = `${aero.plan} — ${aero.sub}`;
        }
        if (savingsEl) {
            savingsEl.textContent = `$${annualSavings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Saved`;
        }
    }

    if (slider) {
        slider.addEventListener('input', updateCalculator);
        updateCalculator();
    }

    // --- 2. Paddle Live MAC-Bound Checkout Flow ---
    const PADDLE_LIVE_CLIENT_TOKEN = "live_c1be4a6f1dc15275b82d20102f4";
    const LICENSE_STATUS_ENDPOINT = "https://aero-paddle-webhook.aerolanmessenger.workers.dev/api/license-status";
    const PADDLE_TIERS = {
        starter: {
            key: "starter",
            priceId: "pri_01ma8z3vfqqgwh960q9djrjdjt",
            label: "Starter Pack — $49/year (Up to 25 Users)"
        },
        business: {
            key: "business",
            priceId: "pri_01ma8z3w0zk221c4wjcs5qgjm4",
            label: "Business Tier — $150/year (Up to 100 Users + Master Control Panel)"
        },
        professional: {
            key: "professional",
            priceId: "pri_01ma8z3whsgvsme5r080g1vv6d",
            label: "Professional Tier — $400/year (Up to 500 Users)"
        },
        corporate: {
            key: "corporate",
            priceId: "pri_01ma8z3x245293m71xw1cez36h",
            label: "Corporate Tier — $600/year (Up to 1,000 Users)"
        },
        "corporate-lifetime": {
            key: "corporate_lifetime",
            priceId: "pri_01ma8z3xj6tyysn4xde1bhqqfr",
            label: "Corporate Lifetime — $1,000 One-Time (Up to 1,000 Users)"
        }
    };

    let activeCheckoutTier = PADDLE_TIERS.starter;

    async function pollIssuedLicense(txnId) {
        const resultBox = document.getElementById("licenseResultBox");
        const licenseText = document.getElementById("issuedLicenseText");
        const errBox = document.getElementById("checkoutError");
        if (!resultBox || !licenseText) return;

        resultBox.classList.remove("hidden");
        licenseText.value = "Verifying payment & generating MAC-bound Ed25519 license key...";
        if (errBox) errBox.classList.add("hidden");

        for (let i = 0; i < 15; i++) {
            await new Promise((r) => setTimeout(r, 2000));
            try {
                const resp = await fetch(`${LICENSE_STATUS_ENDPOINT}?txn_id=${encodeURIComponent(txnId)}`);
                if (resp.ok) {
                    const data = await resp.json();
                    if (data.ready && data.license_key) {
                        licenseText.value = data.license_key;
                        return;
                    }
                }
            } catch (_e) {
                // Retry on transient error
            }
        }
        licenseText.value = `Payment completed (Transaction: ${txnId}). Your license key is being finalized—please refresh or contact support with this transaction ID.`;
    }

    if (typeof Paddle !== "undefined") {
        try {
            Paddle.Initialize({
                token: PADDLE_LIVE_CLIENT_TOKEN,
                eventCallback: function (event) {
                    if (event && event.name === "checkout.completed") {
                        const txnId = event.data && event.data.transaction_id;
                        if (txnId) {
                            const dlg = document.getElementById("macCheckoutModal");
                            if (dlg && !dlg.open && typeof dlg.showModal === "function") {
                                dlg.showModal();
                            }
                            pollIssuedLicense(txnId);
                        }
                    }
                }
            });
        } catch (_err) {
            // Fallback handled on submit
        }
    }

    document.querySelectorAll('a[href^="#checkout"]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const href = btn.getAttribute('href') || "";
            if (href.includes('corporate-lifetime')) {
                activeCheckoutTier = PADDLE_TIERS["corporate-lifetime"];
            } else if (href.includes('corporate')) {
                activeCheckoutTier = PADDLE_TIERS.corporate;
            } else if (href.includes('professional')) {
                activeCheckoutTier = PADDLE_TIERS.professional;
            } else if (href.includes('business')) {
                activeCheckoutTier = PADDLE_TIERS.business;
            } else {
                activeCheckoutTier = PADDLE_TIERS.starter;
            }

            const summary = document.getElementById("checkoutTierSummary");
            const errBox = document.getElementById("checkoutError");
            const resultBox = document.getElementById("licenseResultBox");
            if (summary) summary.textContent = activeCheckoutTier.label;
            if (errBox) errBox.classList.add("hidden");
            if (resultBox) resultBox.classList.add("hidden");

            const dlg = document.getElementById("macCheckoutModal");
            if (dlg && typeof dlg.showModal === "function") {
                dlg.showModal();
            }
        });
    });

    const macForm = document.getElementById("macCheckoutForm");
    if (macForm) {
        macForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const org = (document.getElementById("checkoutOrgInput")?.value || "").trim();
            const email = (document.getElementById("checkoutEmailInput")?.value || "").trim();
            const rawMac = (document.getElementById("checkoutMacInput")?.value || "").trim();
            const errBox = document.getElementById("checkoutError");

            const macRegex = /^[0-9A-Fa-f]{2}([:-][0-9A-Fa-f]{2}){5}$/;
            if (!macRegex.test(rawMac)) {
                if (errBox) {
                    errBox.textContent = "Please enter a valid 12-character MAC address (e.g., AA:BB:CC:DD:EE:FF).";
                    errBox.classList.remove("hidden");
                }
                return;
            }
            if (errBox) errBox.classList.add("hidden");

            const normalizedMac = rawMac.replace(/-/g, ":").toUpperCase();
            if (typeof Paddle === "undefined") {
                if (errBox) {
                    errBox.textContent = "Paddle Checkout could not load. Please disable ad-blockers or refresh.";
                    errBox.classList.remove("hidden");
                }
                return;
            }

            const dlg = document.getElementById("macCheckoutModal");
            if (dlg && dlg.open) dlg.close();

            Paddle.Checkout.open({
                items: [{ priceId: activeCheckoutTier.priceId, quantity: 1 }],
                customer: { email },
                customData: {
                    mac_address: normalizedMac,
                    organization: org,
                    email: email,
                    tier: activeCheckoutTier.key
                }
            });
        });
    }

    const copyLicBtn = document.getElementById("copyIssuedLicenseBtn");
    if (copyLicBtn) {
        copyLicBtn.addEventListener("click", () => {
            const ta = document.getElementById("issuedLicenseText");
            if (ta && ta.value) {
                navigator.clipboard.writeText(ta.value);
                copyLicBtn.textContent = "✅ Copied!";
                setTimeout(() => { copyLicBtn.textContent = "📋 Copy License Key"; }, 2000);
            }
        });
    }

    // Track Windows installer downloads
    document.querySelectorAll('a[href*="Aero_LAN_Messenger_Setup.exe"]').forEach(link => {
        link.addEventListener('click', () => {
            if (typeof gtag === 'function') {
                gtag('event', 'download_installer_click', { file_name: 'Aero_LAN_Messenger_Setup.exe', version: '1.7.0' });
            }
        });
    });

    // --- 3. Accessible Dialog / Modal Management (Modern Web Standards) ---
    function openModal(dialogId) {
        const dialog = document.getElementById(dialogId);
        if (dialog && typeof dialog.showModal === 'function') {
            dialog.showModal();
        }
    }

    function closeModal(dialogId) {
        const dialog = document.getElementById(dialogId);
        if (dialog && typeof dialog.close === 'function') {
            dialog.close();
        }
    }

    // Wire open modal buttons
    document.querySelectorAll('[data-open-modal]').forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = trigger.getAttribute('data-open-modal');
            openModal(targetId);
        });
    });

    // Wire close modal buttons
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-close-modal');
            closeModal(targetId);
        });
    });

    // Light-dismiss fallback for browsers lacking native closedby="any"
    if (!('closedBy' in HTMLDialogElement.prototype)) {
        const isOutside = (e, dialog) => {
            const r = dialog.getBoundingClientRect();
            return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        document.querySelectorAll('dialog[closedby="any"]').forEach(dialog => {
            let pressedOutside = false;
            dialog.addEventListener('pointerdown', (e) => { 
                pressedOutside = isOutside(e, dialog); 
            });
            dialog.addEventListener('pointerup', (e) => { 
                if (pressedOutside && isOutside(e, dialog)) {
                    dialog.close();
                } 
            });
        });
    }

    // --- 3. Mockup Showcase: Video Mode vs Interactive Mode Toggle ---
    const btnModeVideo = document.getElementById('btnModeVideo');
    const btnModeInteractive = document.getElementById('btnModeInteractive');
    const btnSwitchToInteractive = document.getElementById('btnSwitchToInteractive');
    const viewModeVideo = document.getElementById('viewModeVideo');
    const viewModeInteractive = document.getElementById('viewModeInteractive');

    function setViewMode(mode) {
        if (mode === 'interactive') {
            if (viewModeVideo) viewModeVideo.classList.add('hidden');
            if (viewModeInteractive) viewModeInteractive.classList.remove('hidden');
            if (btnModeInteractive) {
                btnModeInteractive.classList.add('bg-sky-500', 'text-white', 'shadow');
                btnModeInteractive.classList.remove('text-slate-400');
            }
            if (btnModeVideo) {
                btnModeVideo.classList.remove('bg-sky-500', 'text-white', 'shadow');
                btnModeVideo.classList.add('text-slate-400');
            }
            renderActiveTab();
        } else {
            if (viewModeInteractive) viewModeInteractive.classList.add('hidden');
            if (viewModeVideo) viewModeVideo.classList.remove('hidden');
            if (btnModeVideo) {
                btnModeVideo.classList.add('bg-sky-500', 'text-white', 'shadow');
                btnModeVideo.classList.remove('text-slate-400');
            }
            if (btnModeInteractive) {
                btnModeInteractive.classList.remove('bg-sky-500', 'text-white', 'shadow');
                btnModeInteractive.classList.add('text-slate-400');
            }
        }
    }

    if (btnModeVideo) btnModeVideo.addEventListener('click', () => setViewMode('video'));
    if (btnModeInteractive) btnModeInteractive.addEventListener('click', () => setViewMode('interactive'));
    if (btnSwitchToInteractive) btnSwitchToInteractive.addEventListener('click', () => setViewMode('interactive'));

    // --- 4. Interactive Sidebar Tabs Data & Engine ---
    let currentTab = 'sarah'; // Default active tab in interactive mode

    const TAB_DATA = {
        sarah: {
            title: "Sarah Jenkins (Senior Partner)",
            securityPill: "🔒 View-Once Mode: Active",
            securityClass: "bg-sky-500/10 text-sky-400 border border-sky-500/20",
            subtitle: "Station IP: 192.168.1.104 · AES-256-GCM Direct Peer Socket (Port 45454)",
            messages: [
                {
                    type: "system",
                    text: "🔒 Confidential Direct Peer-to-Peer Session · 100% Offline (Air-Gapped)"
                },
                {
                    type: "incoming",
                    sender: "Sarah Jenkins (Senior Partner)",
                    time: "14:22:04",
                    color: "text-indigo-400",
                    text: "Sending the confidential 2.4 GB M&A Due Diligence archive. Please open inside our View-Once RAM Viewer so zero traces are left on physical storage."
                },
                {
                    type: "file",
                    fileName: "M&A_Agreement_Strictly_Confidential.pdf",
                    fileSize: "2.4 GB",
                    tag: "⚡ Transferred in 1.1s (118.4 MB/s LAN Direct)",
                    viewOnce: true
                },
                {
                    type: "outgoing",
                    time: "14:23:10",
                    text: "Received 2.4 GB in 1.1s over local LAN switch! Zero internet lag. Viewing now in RAM with zero disk footprint."
                }
            ]
        },
        broadcast: {
            title: "📢 All Stations (Broadcast)",
            securityPill: "🚨 Priority Override Active",
            securityClass: "bg-rose-500/10 text-rose-400 border border-rose-500/20",
            subtitle: "Enterprise Priority Broadcast Channel · 200 Stations Connected on LAN",
            messages: [
                {
                    type: "system",
                    text: "🚨 Authenticated Enterprise Priority Broadcast · Overrides Mute/DND across all 200 workstations"
                },
                {
                    type: "incoming",
                    sender: "Chief Director (Executive Ops)",
                    time: "14:15:02",
                    color: "text-sky-400",
                    text: "Attention all workstations: Local server maintenance is scheduled at 18:00. Aero LAN Messenger will remain 100% active and operational on the local network switch with zero external cloud dependencies."
                },
                {
                    type: "voiceNote",
                    sender: "Chief Director (Executive Ops)",
                    time: "14:15:20",
                    duration: "0:10",
                    title: "Executive Voice Note Memo"
                },
                {
                    type: "outgoing",
                    time: "14:16:00",
                    text: "Understood. Our department records vault is operating in full air-gapped mode."
                }
            ]
        },
        legal: {
            title: "👥 Legal & Finance Department",
            securityPill: "AES-256-GCM Multicast",
            securityClass: "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20",
            subtitle: "Encrypted Local Peer-to-Peer Multicast Channel · VLAN 20 Subnet",
            messages: [
                {
                    type: "system",
                    text: "🔒 Authenticated Peer-to-Peer Multicast Channel Established"
                },
                {
                    type: "incoming",
                    sender: "Sarah Jenkins (Desk 4)",
                    time: "14:22:04",
                    color: "text-indigo-400",
                    text: "I've finalized the Q3 audit report. Streaming the encrypted archive directly to this group channel now over our gigabit switch."
                },
                {
                    type: "file",
                    fileName: "Q3_Financial_Audit_Certified.pdf",
                    fileSize: "142.8 MB",
                    tag: "⚡ Streamed in 0.2s (112.5 MB/s)",
                    viewOnce: false
                },
                {
                    type: "outgoing",
                    time: "14:23:10",
                    text: "Received and verified in 0.2 seconds. No internet lag, no cloud storage needed. Excellent work."
                }
            ]
        },
        david: {
            title: "David Miller (IT Security Station)",
            securityPill: "🛡️ Air-Gapped Station",
            securityClass: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
            subtitle: "Station IP: 192.168.1.112 · Zero Open WAN Ports · Port 45454 P2P Datagrams",
            messages: [
                {
                    type: "system",
                    text: "🔒 Air-Gapped Network Audit Verification · Zero Internet Packets Detected"
                },
                {
                    type: "incoming",
                    sender: "David Miller (IT Security)",
                    time: "14:30:12",
                    color: "text-amber-400",
                    text: "Subnet audit complete. Aero LAN Messenger is transmitting pure P2P encrypted datagrams over local switch. Zero packets leaving our perimeter gateway. Total sovereign privacy."
                },
                {
                    type: "outgoing",
                    time: "14:31:00",
                    text: "Confirmed. Offline cryptographic Ed25519 tokens validated across all 200 client workstations."
                }
            ]
        }
    };

    const chatTitle = document.getElementById('chatTitle');
    const chatSubtitle = document.getElementById('chatSubtitle');
    const chatMessages = document.getElementById('chatMessages');

    function renderActiveTab() {
        const data = TAB_DATA[currentTab];
        if (!data || !chatMessages) return;

        // Update Header
        if (chatTitle) {
            chatTitle.innerHTML = `<span>${data.title}</span><span id="chatSecurityPill" class="text-[10px] font-mono px-2 py-0.5 rounded ${data.securityClass}">${data.securityPill}</span>`;
        }
        if (chatSubtitle) chatSubtitle.textContent = data.subtitle;

        // Update Sidebar active button styling
        document.querySelectorAll('.tab-sidebar-btn').forEach(btn => {
            const tabKey = btn.getAttribute('data-tab');
            if (tabKey === currentTab) {
                btn.classList.add('bg-sky-950/50', 'text-sky-300', 'border-sky-500/40');
                btn.classList.remove('bg-slate-900/60', 'text-slate-300', 'border-transparent');
            } else {
                btn.classList.remove('bg-sky-950/50', 'text-sky-300', 'border-sky-500/40');
                btn.classList.add('bg-slate-900/60', 'text-slate-300', 'border-transparent');
            }
        });

        // Render Messages
        let html = '';
        data.messages.forEach(msg => {
            if (msg.type === 'system') {
                html += `
                    <div class="text-center">
                        <span class="text-[11px] font-mono text-slate-400 bg-slate-900/80 px-3 py-1 rounded-full border border-slate-800">
                            ${msg.text}
                        </span>
                    </div>
                `;
            } else if (msg.type === 'incoming') {
                html += `
                    <div class="flex flex-col items-start max-w-[85%]">
                        <div class="flex items-baseline gap-2 mb-1">
                            <span class="text-xs font-bold ${msg.color}">${msg.sender}</span>
                            <span class="text-[10px] text-slate-400">${msg.time}</span>
                        </div>
                        <div class="bg-[#111c38] border border-slate-800 rounded-xl p-3 text-xs text-slate-200 leading-relaxed shadow">
                            ${msg.text}
                        </div>
                    </div>
                `;
            } else if (msg.type === 'file') {
                html += `
                    <div class="flex flex-col items-start max-w-[90%]">
                        <div class="bg-gradient-to-r from-sky-950/60 to-slate-900 border border-sky-500/40 rounded-xl p-3.5 shadow-md w-full">
                            <div class="flex items-center gap-3">
                                <div class="w-10 h-10 rounded-lg bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-400 text-lg">📁</div>
                                <div class="flex-1">
                                    <div class="text-xs font-bold text-white">${msg.fileName}</div>
                                    <div class="text-[11px] text-slate-400 mt-0.5">${msg.fileSize} • <span class="text-emerald-400 font-mono font-medium">${msg.tag}</span></div>
                                </div>
                                <div class="flex items-center gap-2">
                                    ${msg.viewOnce 
                                        ? `<button class="btn-view-once px-3 py-1 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-[11px] rounded shadow transition-all">🔒 View Once in RAM</button>`
                                        : `<button class="px-2.5 py-1 bg-sky-500 hover:bg-sky-400 text-white font-semibold text-[11px] rounded transition-all">Open File</button>`
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            } else if (msg.type === 'voiceNote') {
                html += `
                    <div class="flex flex-col items-start max-w-[85%]">
                        <div class="flex items-baseline gap-2 mb-1">
                            <span class="text-xs font-bold text-sky-400">${msg.sender}</span>
                            <span class="text-[10px] text-slate-400">${msg.time}</span>
                        </div>
                        <div class="bg-[#0f2444] border border-sky-500/40 rounded-xl p-3 text-xs text-slate-200 shadow flex items-center gap-3">
                            <button class="btn-play-voice w-9 h-9 rounded-full bg-sky-500 hover:bg-sky-400 text-white flex items-center justify-center font-bold text-sm shadow transition-all">
                                ▶
                            </button>
                            <div class="flex-1">
                                <div class="text-xs font-bold text-sky-300">🎙️ Broadcast Voice Note (${msg.duration})</div>
                                <div class="voice-wave flex items-center gap-1 mt-1">
                                    <span class="w-1 h-3 bg-sky-400/60 rounded"></span>
                                    <span class="w-1 h-5 bg-sky-400 rounded"></span>
                                    <span class="w-1 h-2 bg-sky-400/60 rounded"></span>
                                    <span class="w-1 h-4 bg-sky-400 rounded"></span>
                                    <span class="w-1 h-6 bg-sky-300 rounded"></span>
                                    <span class="w-1 h-3 bg-sky-400/60 rounded"></span>
                                    <span class="w-1 h-5 bg-sky-400 rounded"></span>
                                    <span class="text-[10px] text-slate-400 font-mono ml-2">Click to Listen</span>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            } else if (msg.type === 'outgoing') {
                html += `
                    <div class="flex flex-col items-end ml-auto max-w-[85%]">
                        <div class="flex items-baseline gap-2 mb-1">
                            <span class="text-[10px] text-slate-400">${msg.time}</span>
                            <span class="text-xs font-bold text-sky-400">Me</span>
                        </div>
                        <div class="bg-sky-600 text-white rounded-xl p-3 text-xs leading-relaxed shadow">
                            ${msg.text}
                        </div>
                    </div>
                `;
            }
        });

        chatMessages.innerHTML = html;
        chatMessages.scrollTop = chatMessages.scrollHeight;

        // Attach listeners to newly rendered interactive widgets
        bindInteractiveWidgets();
    }

    // Sidebar tab buttons click listener
    document.querySelectorAll('.tab-sidebar-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            currentTab = btn.getAttribute('data-tab');
            renderActiveTab();
        });
    });

    // --- 5. Interactive In-App Features Simulation ---
    function bindInteractiveWidgets() {
        // View-Once In-Memory RAM Modal
        document.querySelectorAll('.btn-view-once').forEach(btn => {
            btn.onclick = () => {
                alert("🔒 [View-Once Confidential RAM Mode Active]\n\n" +
                      "Document: M&A_Agreement_Strictly_Confidential.pdf\n" +
                      "Security Level: In-Memory Stream (Zero bytes written to physical storage)\n\n" +
                      "✔ Document is rendered strictly inside workstation RAM.\n" +
                      "✔ Saving, exporting, and disk caching are locked.\n" +
                      "✔ Document memory addresses burn and clear automatically when closed!");
            };
        });

        // Voice Note Player Simulation
        document.querySelectorAll('.btn-play-voice').forEach(btn => {
            btn.onclick = () => {
                if (btn.classList.contains('playing')) return;
                btn.classList.add('playing', 'bg-emerald-500');
                btn.textContent = '🔊';
                const parent = btn.closest('.bg-\\[\\#0f2444\\]');
                const label = parent ? parent.querySelector('.text-\\[10px\\]') : null;
                if (label) label.textContent = 'Playing (0:10)...';

                let count = 10;
                const timer = setInterval(() => {
                    count--;
                    if (label) label.textContent = `Playing (0:0${count})...`;
                    if (count <= 0) {
                        clearInterval(timer);
                        btn.classList.remove('playing', 'bg-emerald-500');
                        btn.textContent = '▶';
                        if (label) label.textContent = 'Finished • Click to Replay';
                    }
                }, 500);
            };
        });
    }

    // Simulate 2.4 GB Gigabit Transfer Button
    const btnSimulateTransfer = document.getElementById('btnSimulateTransfer');
    const transferProgressBox = document.getElementById('transferProgressBox');
    const transferProgressBar = document.getElementById('transferProgressBar');
    const transferPercent = document.getElementById('transferPercent');
    const transferSpeed = document.getElementById('transferSpeed');

    if (btnSimulateTransfer && transferProgressBox) {
        btnSimulateTransfer.addEventListener('click', () => {
            transferProgressBox.classList.remove('hidden');
            let pct = 0;
            transferProgressBar.style.width = '0%';
            transferPercent.textContent = '0%';
            btnSimulateTransfer.disabled = true;

            const interval = setInterval(() => {
                pct += 10;
                if (pct > 100) pct = 100;
                transferProgressBar.style.width = `${pct}%`;
                transferPercent.textContent = `${pct}%`;
                const mb = (pct * 24.57).toFixed(0);
                transferSpeed.textContent = `⚡ 118.4 MB/s (${mb} MB / 2,457 MB)`;

                if (pct >= 100) {
                    clearInterval(interval);
                    setTimeout(() => {
                        transferProgressBox.classList.add('hidden');
                        btnSimulateTransfer.disabled = false;
                        // Add completed file to chat
                        if (TAB_DATA[currentTab]) {
                            TAB_DATA[currentTab].messages.push({
                                type: "file",
                                fileName: "2.4GB_Confidential_LAN_Transfer.enc",
                                fileSize: "2.4 GB",
                                tag: "⚡ Streamed in 1.1s (118.4 MB/s Direct LAN)",
                                viewOnce: true
                            });
                            renderActiveTab();
                        }
                    }, 600);
                }
            }, 100);
        });
    }

    // Snap Chat to Clipboard Button
    const btnSnapChat = document.getElementById('btnSnapChat');
    if (btnSnapChat) {
        btnSnapChat.addEventListener('click', () => {
            const transcript = `[Aero LAN Messenger Snapshot — ${new Date().toLocaleTimeString()}]\nChannel: ${TAB_DATA[currentTab]?.title || 'Direct Chat'}\nSecurity: AES-256-GCM Air-Gapped Local Network\n\nVerified Zero Internet Lag · Gigabit LAN P2P Direct.`;
            navigator.clipboard?.writeText(transcript);
            alert("📸 [Chat Snapshot Captured]\n\n" +
                  "Transcript and verification data copied to clipboard!\n\n" +
                  "You can now paste it directly into WhatsApp, Email, or your case management records.");
        });
    }

    // Interactive message input box
    const chatInputBox = document.getElementById('chatInputBox');
    const btnSendMessage = document.getElementById('btnSendMessage');
    function sendDemoMessage() {
        if (!chatInputBox) return;
        const text = chatInputBox.value.trim();
        if (!text) return;
        if (TAB_DATA[currentTab]) {
            TAB_DATA[currentTab].messages.push({
                type: "outgoing",
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                text: text
            });
            chatInputBox.value = '';
            renderActiveTab();
        }
    }

    if (btnSendMessage) btnSendMessage.addEventListener('click', sendDemoMessage);
    if (chatInputBox) {
        chatInputBox.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') sendDemoMessage();
        });
    }

    // Initialize Default Active Tab
    renderActiveTab();

    // Contact / Feedback Form Handler (Direct Worker + Email + KV Document Log)
    // Pronounced GPU-accelerated parallax + hero depth + top scroll progress bar
    const progressBar = document.getElementById('aeroScrollProgress');
    const heroTextEl = document.querySelector('#hero [data-parallax="-0.03"]');
    const heroImgEl = document.querySelector('#hero [data-parallax="0.08"]');
    const orbEls = Array.from(document.querySelectorAll('.fixed [data-parallax]'));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reducedMotion) {
        let ticking = false;
        const updateScrollFx = () => {
            const y = window.scrollY || window.pageYOffset || 0;
            const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            if (progressBar) {
                progressBar.style.width = `${Math.min(100, (y / maxScroll) * 100).toFixed(2)}%`;
            }
            for (const el of orbEls) {
                const speed = parseFloat(el.getAttribute('data-parallax') || '0');
                const offset = Math.max(-260, Math.min(260, y * speed));
                el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
            }
            if (heroTextEl) {
                const ty = Math.max(-120, y * -0.14);
                const fade = Math.max(0.25, 1 - y / 750);
                heroTextEl.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
                heroTextEl.style.opacity = fade.toFixed(3);
            }
            if (heroImgEl) {
                const ty = Math.min(150, y * 0.22);
                const sc = Math.min(1.06, 1 + y * 0.00012);
                heroImgEl.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
            }
            ticking = false;
        };
        window.addEventListener('scroll', () => {
            if (!ticking) {
                ticking = true;
                window.requestAnimationFrame(updateScrollFx);
            }
        }, { passive: true });
        updateScrollFx();
    }

    // Smooth reversible scroll-reveal transitions on EVERY section (scrolling down AND up)
    if ('IntersectionObserver' in window && !reducedMotion) {
        const revealEls = document.querySelectorAll('body > section:not(#hero), body > footer');
        revealEls.forEach((el) => el.classList.add('aero-reveal'));
        const obs = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                entry.target.classList.toggle('is-visible', entry.isIntersecting);
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
        revealEls.forEach((el) => obs.observe(el));
    }

    const copyFooterEmailBtn = document.getElementById('copyFooterEmailBtn');
    if (copyFooterEmailBtn) {
        copyFooterEmailBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText('aerolanmessenger@gmail.com');
            } catch (_e) {
                const ta = document.createElement('textarea');
                ta.value = 'aerolanmessenger@gmail.com';
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                ta.remove();
            }
            const origTitle = copyFooterEmailBtn.title;
            copyFooterEmailBtn.title = 'Copied!';
            copyFooterEmailBtn.classList.add('text-emerald-400');
            setTimeout(() => {
                copyFooterEmailBtn.title = origTitle;
                copyFooterEmailBtn.classList.remove('text-emerald-400');
            }, 1800);
        });
    }

    document.querySelectorAll('a[href="#review-bonus"]').forEach((link) => {
        link.addEventListener('click', () => {
            const det = document.getElementById('review-bonus');
            if (det && det.tagName === 'DETAILS') det.open = true;
        });
    });

    const reviewBonusForm = document.getElementById('reviewBonusForm');
    const reviewBonusStatus = document.getElementById('reviewBonusStatus');
    if (reviewBonusForm) {
        reviewBonusForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = reviewBonusForm.querySelector('button[type="submit"]');
            if (submitBtn) submitBtn.disabled = true;
            const showStatus = (ok, msg) => {
                if (!reviewBonusStatus) return;
                reviewBonusStatus.classList.remove('hidden', 'bg-rose-950/50', 'border-rose-500/40', 'text-rose-300', 'bg-emerald-950/50', 'border-emerald-500/40', 'text-emerald-300');
                if (ok) {
                    reviewBonusStatus.classList.add('bg-emerald-950/50', 'border-emerald-500/40', 'text-emerald-300');
                } else {
                    reviewBonusStatus.classList.add('bg-rose-950/50', 'border-rose-500/40', 'text-rose-300');
                }
                reviewBonusStatus.textContent = msg;
            };
            showStatus(true, 'Verifying your license key and submitting claim...');
            try {
                const payload = {
                    email: document.getElementById('rbEmail')?.value?.trim() || '',
                    platform: document.getElementById('rbPlatform')?.value || 'Website Testimonial',
                    license_key: document.getElementById('rbLicenseKey')?.value?.trim() || '',
                    reviewer_name: document.getElementById('rbReviewerName')?.value?.trim() || '',
                    review_link: document.getElementById('rbLink')?.value?.trim() || '',
                    review_text: document.getElementById('rbText')?.value?.trim() || '',
                    allow_publish: Boolean(document.getElementById('rbAllowPublish')?.checked),
                    website: document.getElementById('rbWebsite')?.value || '',
                };
                const resp = await fetch('https://aero-paddle-webhook.aerolanmessenger.workers.dev/api/review-bonus/submit', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                });
                const data = await resp.json().catch(() => ({}));
                if (resp.ok && data.ok) {
                    reviewBonusForm.reset();
                    showStatus(true, `Claim received! Once verified (usually within 24 hours), your upgraded key (${data.old_seats} → ${data.new_seats} seats) will be emailed to you.`);
                } else {
                    showStatus(false, data.error || 'Could not submit claim. Please check your license key and try again.');
                }
            } catch (_err) {
                showStatus(false, 'Network error. Please try again or email aerolanmessenger@gmail.com.');
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    }

    const contactForm = document.getElementById('contactForm');
    const contactFormStatus = document.getElementById('contactFormStatus');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = (document.getElementById('contactName')?.value || '').trim();
            const email = (document.getElementById('contactEmail')?.value || '').trim();
            const query = (document.getElementById('contactQuery')?.value || '').trim();
            const website = (document.getElementById('contactWebsite')?.value || '').trim();
            if (!name || !email || !query) return;

            if (typeof gtag === 'function') {
                gtag('event', 'contact_form_submit', { sender_domain: email.split('@')[1] || 'unknown' });
            }

            const submitBtn = contactForm.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Sending...';
            }
            if (contactFormStatus) {
                contactFormStatus.classList.remove('hidden', 'bg-rose-950/50', 'border-rose-500/40', 'text-rose-300');
                contactFormStatus.classList.add('bg-emerald-950/50', 'border-emerald-500/40', 'text-emerald-300');
                contactFormStatus.textContent = 'Submitting your message...';
            }

            try {
                const resp = await fetch('https://aero-paddle-webhook.aerolanmessenger.workers.dev/api/feedback', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, query, website })
                });
                const res = await resp.json().catch(() => ({}));
                if (!resp.ok || !res.ok) {
                    throw new Error(res.error || 'Submission failed');
                }
                contactForm.reset();
                if (contactFormStatus) {
                    contactFormStatus.textContent = 'Thank you! Your message has been submitted directly to our team.';
                }
            } catch (_err) {
                if (contactFormStatus) {
                    contactFormStatus.classList.remove('bg-emerald-950/50', 'border-emerald-500/40', 'text-emerald-300');
                    contactFormStatus.classList.add('bg-rose-950/50', 'border-rose-500/40', 'text-rose-300');
                    contactFormStatus.textContent = 'Could not submit right now. Please try again or email aerolanmessenger@gmail.com.';
                }
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Submit';
                }
            }
        });
    }
});
