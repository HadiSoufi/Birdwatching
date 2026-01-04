// Prevent pinch-to-zoom on iOS
document.addEventListener('gesturestart', (e) => e.preventDefault());

// Prevent double-tap to zoom
document.addEventListener('dblclick', (e) => e.preventDefault());

const { useState: u, useEffect: e, useRef: r, createElement: c, useMemo: m } = React, L = window.L;

const ENVS = Object.freeze({
    iOS: "iOS",
    Android: "Android",
    PC: "PC"
});

const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
const isAndroid = /Android/.test(navigator.userAgent);
const isWebApp = window.matchMedia('(display-mode: standalone)').matches || document.referrer.includes('android-app');
const env = isIOS ? ENVS.iOS : isAndroid ? ENVS.Android : ENVS.PC

const escapeHtml = (unsafe) => unsafe.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "\x27");

const getMapLink = (lat, lng) => {
    const d = `${lat},${lng}`;
    switch (env) {
        case ENVS.iOS: return `maps://?daddr=${d}`;
        case ENVS.Android: return `geo:0,0?q=${d}`;
        default: return `https://www.google.com/maps/dir/?api=1&destination=${d}`;
    }
};

const METERS_PER_MILE = 1609.34;
const getMiles = (meters) => (meters / METERS_PER_MILE).toFixed(1);
const getMeters = (miles) => Math.round(miles * METERS_PER_MILE);

const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371000;
    const rad = (deg) => deg * (Math.PI / 180);
    const dLat = rad(lat2 - lat1);
    const dLon = rad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const C = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * C;
};

const Promotion = () => {
    if (isWebApp || env === ENVS.PC) return null;

    const [sM, ssM] = u(false);

    let i = {
        title: '',
        instructions: [],
        icon: ''
    };

    switch (env) {
        case ENVS.iOS: i = { title: 'Install App (iOS)', instructions: ['Tap the <b>Share</b> button (square with arrow).', 'Scroll down and tap <b>Add to Home Screen</b>.', 'Tap <b>Add</b>.'], icon: '⋮' };
        case ENVS.Android: i = { title: 'Install App (Android)', instructions: ['Tap the <b>Menu</b> button (three dots).', 'Select <b>Install app</b> or <b>Add to Home Screen</b>.', 'Confirm installation.'], icon: '⋮' };
        default: i = { title: 'This should never happen', instructions: ['Tap the <b>Menu</b> button (three dots).', 'Select <b>Install app</b> or <b>Add to Home Screen</b>.', 'Confirm installation.'], icon: '⋮' };
    }

    return c(React.Fragment, null,
        c('button', {
            onClick: () => ssM(true),
            className: `fixed top-4 left-4 right-4 p-4 glass rounded-2xl text-gray-800 shadow-2xl z-[1000] flex justify-between items-center cursor-pointer transition-transform hover:scale-[1.02] active:scale-[0.98]`
        },
            c('div', { className: "text-left" },
                c('b', { className: "block text-sm font-bold" }, `Install BirdTracker`),
                c('span', { className: "text-xs text-gray-600" }, 'Get the full screen experience')
            ),
            c('div', { className: "bg-gray-900 text-white rounded-full w-8 h-8 flex items-center justify-center text-lg shadow-lg" }, i.icon)
        ),
        sM && c('div', { className: "fixed inset-0 z-[2000] flex items-end sm:items-center justify-center pointer-events-none" },
            c('div', { className: "absolute inset-0 bg-black/40 backdrop-blur-sm pointer-events-auto transition-opacity", onClick: () => ssM(false) }),
            c('div', { className: "glass w-full max-w-md m-4 p-6 rounded-3xl pointer-events-auto animate-slide-up shadow-2xl" },
                c('div', { className: "flex justify-between items-center mb-4" },
                    c('h3', { className: "text-xl font-bold text-gray-800" }, i.title),
                    c('button', { onClick: () => ssM(false), className: "p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition" }, "✕")
                ),
                c('ol', { className: "list-decimal list-inside text-sm text-gray-600 space-y-3 mb-6" },
                    i.instructions.map((l, i) => c('li', { key: i, dangerouslySetInnerHTML: { __html: l }, className: "leading-relaxed" }))
                ),
                c('button', { onClick: () => ssM(false), className: "w-full bg-gray-900 text-white py-3 rounded-xl font-semibold shadow-lg hover:bg-gray-800 transition" }, "Got it")
            )
        )
    );
};

const BirdDetailCard = ({ bird, onClose }) => {
    const [d, sD] = u(null);
    const [v, sV] = u(false);

    e(() => {
        if (bird) {
            sD(bird);
            sV(false);
            const t = setTimeout(() => sV(true), 50);
            return () => clearTimeout(t);
        } else {
            sV(false);
        }
    }, [bird]);

    if (!d) return null;

    const mL = getMapLink(d.lat, d.lng);

    // Calculate exact font size: clamps between 0.9rem and 1.3rem based on length
    const fS = Math.max(0.7, Math.min(1.3, 25 / d.desc.length));

    return c('div', { className: "absolute bottom-24 left-1/2 transform -translate-x-1/2 w-80 max-w-[90vw] pointer-events-auto z-[1000]" },
        c('div', {
            className: `bg-white/60 p-5 rounded-3xl border border-white/50 shadow-2xl backdrop-blur-xl transition-all duration-500 ease-out transform
      ${v ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-8 opacity-0 scale-95'}`
        },
            // Close Button (Absolute)
            c('button', {
                onClick: onClose,
                className: "absolute top-4 right-4 p-1.5 text-gray-500 hover:bg-white/50 hover:text-gray-800 rounded-full transition z-10"
            },
                c('svg', { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2 },
                    c('path', { d: "M18 6L6 18M6 6l12 12" })
                )
            ),

            // Description
            c('div', { className: "mb-4 pr-10" },
                c('h4', {
                    className: "font-bold text-gray-900 leading-tight pr-6 break-words",
                    style: { fontSize: `${fS}rem`, lineHeight: '1.1', letterSpacing: '-0.02em' } // Added tight leading/tracking
                }, escapeHtml(d.desc)),
            ),

            // Distance & Expiry
            c('div', { className: "flex justify-between items-center mb-5" },
                c('span', { className: "text-xs font-mono font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg" }, `${d.distanceMi}mi`),
                c('div', { className: "text-xs text-gray-500 flex items-center gap-1" },
                    c('span', {}, "Expires"),
                    c('span', { className: "font-medium text-gray-700" }, new Date(d.exp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
                )
            ),

            // Footer Action
            c('a', {
                href: mL, target: "_blank",
                className: "block w-full text-center bg-gray-900 text-white py-3 rounded-xl text-sm font-bold shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all"
            }, "Navigate")
        )
    );
};

const AdminPanel = ({ isOpen, onClose, isLoggedIn, onLogin, onLogout, onSearch, onSubmit, pinPos, searchStatus, address, setAddress, desc, setDesc, dur, setDur, pass, setPass, error }) => {
    // Add Escape key listener
    e(() => {
        const h = e => e.key === 'Escape' && onClose();
        if (isOpen) window.addEventListener('keydown', h);
        return () => window.removeEventListener('keydown', h);
    }, [isOpen, onClose]);

    return c('div', {
        className: `fixed bottom-28 right-6 w-80 max-w-[90vw] glass rounded-3xl px-5 pb-5 pt-4 shadow-2xl z-[2000] transition-all duration-300 origin-bottom-right transform 
    ${isOpen ? 'translate-y-0 opacity-100 scale-100 pointer-events-auto' : 'translate-y-4 opacity-0 scale-95 pointer-events-none'}`
    },
        // Header
        c('div', { className: "mb-1" },
            c('h2', { className: "text-lg font-bold text-gray-800" }, isLoggedIn ? "SUBMIT SIGHTING" : "ADMIN ACCESS")
        ),

        !isLoggedIn ?
            // Login View
            c('div', { className: "space-y-3" },
                c('input', {
                    type: "password", placeholder: "Password", value: pass, onChange: e => setPass(e.target.value),
                    className: "w-full glass-input p-2 rounded-lg text-sm",
                    onKeyDown: e => e.key === 'Enter' && onLogin()
                }),
                error && c('div', { className: "text-xs text-red-600 bg-red-50 p-2 rounded-lg" }, error),
                c('button', { onClick: onLogin, className: "w-full bg-gray-900 text-white py-2 rounded-lg font-semibold text-sm shadow-lg hover:bg-gray-800 transition" }, "Login")
            ) :
            // Submit View
            c('div', { className: "space-y-3" },

                // Location Section
                c('div', { className: "space-y-1" },
                    c('label', { className: "text-[10px] font-bold text-gray-500 uppercase" }, "Location"),
                    c('div', { className: "flex gap-1" },
                        c('input', {
                            placeholder: "Search address...", value: address, onChange: e => setAddress(e.target.value),
                            className: "flex-1 glass-input p-2 rounded-lg text-xs",
                            onKeyDown: e => e.key === 'Enter' && onSearch()
                        }),
                        c('button', {
                            onClick: onSearch,
                            disabled: searchStatus === 'searching',
                            tabIndex: -1,
                            className: "bg-blue-600 text-white px-2 rounded-lg text-xs"
                        }, "Find")
                    ),
                    c('div', { className: `p-1.5 rounded-lg text-[10px] border ${pinPos ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}` },
                        pinPos ? "Pin set" : "Tap map to set pin"
                    )
                ),

                // Details Section
                c('div', { className: "space-y-1" },
                    c('label', { className: "text-[10px] font-bold text-gray-500 uppercase" }, "Details"),
                    c('input', {
                        placeholder: "Description",
                        maxLength: 40,
                        value: desc,
                        onChange: e => setDesc(e.target.value),
                        onKeyDown: e => (e.key === 'Enter' && pinPos && desc) && onSubmit(),
                        className: "w-full glass-input p-2 rounded-lg text-xs"
                    }),
                    c('div', { className: "flex items-center gap-2" },
                        c('span', { className: "text-xs text-gray-500 ml-1" }, "Expires in"),
                        c('input', {
                            type: "number",
                            min: "10",
                            value: dur,
                            onChange: e => setDur(Number(e.target.value)),
                            onBlur: () => { if (dur < 10) setDur(10); },
                            className: "w-16 glass-input p-1.5 rounded-lg text-center text-xs"
                        }),
                        c('span', { className: "text-xs text-gray-500" }, "minutes")
                    )
                ),

                // Submit Button
                c('button', {
                    onClick: onSubmit, disabled: !pinPos || !desc,
                    className: "w-full bg-blue-600 text-white py-2 rounded-lg font-semibold text-sm shadow-lg disabled:opacity-50 hover:bg-blue-700 transition"
                }, "Submit")
            )
    );
};

const App = () => {
    const [iA, sIA] = u(localStorage.getItem('isAdmin') === 'true');
    const [mD, smD] = u('map'); // 'map', 'list', 'admin'
    const [pW, sPW] = u(''), [aE, sAE] = u('');

    const iM = parseFloat(localStorage.getItem('radMiles') || '1.0');
    const [rM, srM] = u(iM);
    const [rMET, srMET] = u(getMeters(iM));

    const [p, sP] = u(null), [b, sB] = u([]), [nP, sNP] = u(null), [selB, setSelB] = u(null);
    const [d, sD] = u(''), [du, sDu] = u(10);
    const [a, sA] = u(''), [aS, sAS] = u('ready');

    const mR = r(null), lR = r(null), uR = r(null), rR = r(null), tMR = r(null);

    const [rS, srS] = u(false); // radiusSliding state

    const getBirds = async () => {
        try {
            const res = await fetch('/api/sightings');
            const data = await res.json();
            const pB = data.map(x => ({ ...x, lat: parseFloat(x.lat), lng: parseFloat(x.lng), exp: parseFloat(x.exp) }))
                .filter(x => !isNaN(x.lat) && !isNaN(x.lng) && !isNaN(x.exp));

            console.log("Filtered Data:", pB); // <--- If this is empty, keys are wrong
            sB(pB);
        } catch (e) { console.error("API GET Error:", e); }
    };

    const pBIRAD = m(() => {
        if (!p) return [];
        return b.map(x => {
            const dM = getDistance(p[0], p[1], x.lat, x.lng);
            return { ...x, distanceM: dM, distanceMi: getMiles(dM) };
        })
    }, [b, p]);

    e(() => {
        let m;
        // Delay init by one frame to allow immediate state updates (cached geo/data) to resolve first
        const raf = requestAnimationFrame(() => {
            m = L.map('map-container', { zoomControl: false }).setView([0, 0], 3);

            L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
                attribution: '&copy; OpenStreetMap &copy; CARTO',
                subdomains: 'abcd', maxZoom: 20
            }).addTo(m);

            mR.current = m;
            lR.current = L.layerGroup().addTo(m);

            if (navigator.geolocation) {
                navigator.geolocation.watchPosition(pos => {
                    if (!mR.current) return; // Guard against unmounted updates
                    const ll = [pos.coords.latitude, pos.coords.longitude];
                    sP(ll);
                    const cM = mR.current;
                    if (cM && !uR.current) {
                        cM.setView(ll, 14);
                        uR.current = L.marker(ll, { icon: L.divIcon({ html: '<div class="w-4 h-4 rounded-full bg-blue-600 border-2 border-white shadow-lg pulse-ring"></div>', className: 'leaflet-div-icon' }) }).addTo(cM);
                        rR.current = L.circle(ll, { radius: rMET, color: '#3b82f6', fillOpacity: 0.05, weight: 1 }).addTo(cM);
                    } else if (cM) {
                        uR.current.setLatLng(ll); rR.current.setLatLng(ll);
                    }
                }, null, { enableHighAccuracy: true });
            }

            getBirds();
        });

        const i = setInterval(getBirds, 15000);

        return () => {
            cancelAnimationFrame(raf);
            clearInterval(i);
            if (m) { m.remove(); mR.current = null; }
        };
    }, []);

    e(() => { if (rR.current) rR.current.setRadius(rMET); localStorage.setItem('radMiles', rM); }, [rMET]);

    e(() => {
        const m = mR.current;
        const h = e => (mD === 'admin') && sNP(e.latlng);
        if (m) { m.on('click', h); return () => m.off('click', h); }
    }, [mD, mR.current]);

    e(() => {
        if (!mR.current) return;
        if (tMR.current) { mR.current.removeLayer(tMR.current); tMR.current = null; }
        if (nP && mD === 'admin') {
            const iH = `<svg width="30" height="30" viewBox="0 0 24 24" fill="#374151" stroke="white" stroke-width="2" class="drop-shadow-lg"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5" fill="white"/></svg>`;
            tMR.current = L.marker(nP, { icon: L.divIcon({ html: iH, iconSize: [30, 30], iconAnchor: [15, 30] }) }).addTo(mR.current);
        }
    }, [nP, mD]);

    e(() => {
        if (!lR.current) return;
        lR.current.clearLayers();
        pBIRAD.forEach(bird => {
            const iH = `<div class="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md border-2 border-red-500 text-lg font-bold text-red-600">!</div>`;
            const marker = L.marker([bird.lat, bird.lng], { icon: L.divIcon({ html: iH, className: 'leaflet-div-icon', iconSize: [32, 32], iconAnchor: [16, 16] }) })
                .addTo(lR.current)
                .on('click', () => {
                    setSelB(bird);
                });
        });
    }, [pBIRAD]);

    const hRC = (e) => {
        const nM = parseFloat(e.target.value);
        srM(nM);
        srMET(getMeters(nM));
    };

    const gA = async () => {
        if (!a) return;
        sAS('searching');
        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(a)}`);
            const data = await res.json();
            if (data[0]) {
                const ll = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
                sNP(ll);
                mR.current.setView(ll, 16);
                sAS('success');
            } else { sAS('error'); }
        } catch (e) { sAS('error'); }
    };

    const login = async () => {
        sAE('');
        try {
            const res = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pW }) });
            if (res.status === 200) {
                localStorage.setItem('isAdmin', 'true');
                sIA(true);
                sAE('');
            } else { sAE('Invalid password'); }
        } catch (e) { sAE('Connection error'); }
    };

    const logout = () => {
        localStorage.removeItem('isAdmin');
        sIA(false);
    };

    const sS = async () => {
        if (!nP || !d) return;
        const data = { id: Date.now(), lat: nP.lat, lng: nP.lng, desc: d, exp: Date.now() + du * 6e4, created: new Date() };
        try {
            const res = await fetch('/api/sightings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
            if (res.status === 201) {
                getBirds(); sNP(null); sD('');
            } else { sAE('Error submitting'); }
        } catch (e) { sAE('Error submitting'); }
    };

    return c('div', { className: "h-screen w-screen relative overflow-hidden" },
        // Map container
        c('div', { id: 'map-container', className: "absolute inset-0 z-0" }),

        // UI layer
        c('div', { className: "relative z-10 h-full pointer-events-none" },

            // Bottom Bar
            c('div', { className: "absolute bottom-4 left-4 right-4 p-4 flex justify-center items-start pointer-events-auto" },
                // Phone Button
                c('a', { href: "tel:7047407737", className: "absolute left-4 top-1/2 -translate-y-1/2 glass p-3 rounded-full shadow-lg hover:bg-white/80 transition-all active:scale-95 text-gray-800 flex items-center justify-center" },
                    c('svg', { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2 }, c('path', { d: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" }))
                ),

                // Radius Slider Container (Centered)
                c('div', { className: "relative flex flex-col items-center mb-0" },

                    // Floating Tooltip Capsule (Visible only when sliding)
                    c('div', {
                        className: `absolute bottom-full mb-4 w-20 h-10 flex items-center justify-center glass rounded-full text-xs font-bold text-gray-700 shadow-md transition-all duration-200
      ${rS ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-2 scale-95 pointer-events-none'}`
                    }, `${Number(rM).toFixed(1)} mi`),

                    // Slider Capsule
                    c('div', { className: "glass rounded-full p-4 flex items-center shadow-lg transition-all hover:shadow-xl" },
                        c('input', {
                            type: "range", min: 0.1, max: 5.0, step: 0.1, value: rM, onChange: hRC,
                            // Interaction Handlers
                            onMouseDown: () => srS(true),
                            onTouchStart: () => srS(true),
                            onMouseUp: () => srS(false),
                            onTouchEnd: () => srS(false),
                            className: "w-32 accent-blue-600 h-1.5 bg-gray-300 rounded-lg focus:outline-none appearance-none cursor-pointer"
                        })
                    )
                ),

                // Add/Admin Button (Plus Icon)
                c('button', {
                    onClick: () => smD(mD === 'admin' ? 'map' : 'admin'),
                    // Added rotate-45 so it turns into an X when open
                    className: `absolute right-4 top-1/2 -translate-y-1/2 glass p-3 rounded-full shadow-lg hover:bg-white/80 transition-all active:scale-95 text-gray-800 ${mD === 'admin' ? 'bg-blue-50 ring-2 ring-blue-500 rotate-45' : ''}`
                },
                    c('svg', { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2 },
                        c('path', { d: "M12 5v14M5 12h14" }) // Path for Plus icon
                    )
                )
            ),

            // Bird Detail Card
            c('div', { className: "pointer-events-none" },
                c(BirdDetailCard, { bird: selB, onClose: () => setSelB(null) })
            ),

            // Modals (Previously Drawers)
            c('div', { className: "pointer-events-auto" },
                c(AdminPanel, { // Changed from AdminDrawer
                    isOpen: mD === 'admin', onClose: () => smD('map'),
                    isLoggedIn: iA, onLogin: login, onLogout: logout,
                    onSearch: gA, onSubmit: sS,
                    pinPos: nP, searchStatus: aS,
                    address: a, setAddress: sA,
                    desc: d, setDesc: sD,
                    dur: du, setDur: sDu,
                    pass: pW, setPass: sPW,
                    error: aE
                })
            ),

            // Promotion Banner
            c('div', { className: "pointer-events-auto" }, c(Promotion))
        )
    );
};

try {
    const root = ReactDOM.createRoot(document.getElementById('root'));
    root.render(c(App));
} catch (e) { console.error("Render Error:", e); }