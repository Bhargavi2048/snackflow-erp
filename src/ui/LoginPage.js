// ============================================================================
// DEDICATED MULTI-ROLE LOGIN PAGE COMPONENT
// ============================================================================
function LoginPage({ onLogin, lang, setLang, t }) {
    const [username, setUsername] = useState('admin');
    const [password, setPassword] = useState('admin123');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const demoAccounts = [
        { role: 'ROLE_OWNER', user: 'admin', pass: 'admin123', name: 'Karthik Raman (Factory Admin)', label: t.adminRole, desc: t.adminDesc, icon: 'fa-user-tie', color: 'from-amber-500 to-amber-600' },
        { role: 'ROLE_SALESMAN', user: 'salesman', pass: 'sales123', name: 'Senthil Kumar (Sales Rep)', label: t.salesRole, desc: t.salesDesc, icon: 'fa-mobile-screen-button', color: 'from-blue-500 to-indigo-600' },
        { role: 'ROLE_PRODUCTION', user: 'production', pass: 'prod123', name: 'Murugan (Floor Sup.)', label: t.prodRole, desc: t.prodDesc, icon: 'fa-industry', color: 'from-emerald-500 to-teal-600' },
        { role: 'ROLE_AUDITOR', user: 'auditor', pass: 'audit123', name: 'CA Meenakshi S. (Auditor)', label: t.auditRole, desc: t.auditDesc, icon: 'fa-calculator', color: 'from-purple-500 to-pink-600' }
    ];

    const handleSignIn = (e) => {
        if (e) e.preventDefault();
        setLoading(true);
        setError('');
        setTimeout(() => {
            const found = demoAccounts.find(a => a.user.toLowerCase() === username.trim().toLowerCase() && a.pass === password);
            if (found) {
                onLogin({ username: found.user, role: found.role, name: found.name });
            } else {
                setError(t.invalidCreds);
                setLoading(false);
            }
        }, 300);
    };

    const handleQuickLogin = (acc) => {
        setUsername(acc.user);
        setPassword(acc.pass);
        onLogin({ username: acc.user, role: acc.role, name: acc.name });
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-hidden font-sans">
            {/* Ambient Background Glows */}
            <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none"></div>

            {/* Top Bar with Language Toggle */}
            <div className="p-6 flex justify-between items-center z-10">
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center text-slate-950 font-black text-xl shadow-lg shadow-amber-500/20">
                        <i className="fa-solid fa-bowl-food"></i>
                    </div>
                    <div>
                        <div className="font-extrabold text-lg tracking-tight text-white">{t.appName}</div>
                        <div className="text-[11px] text-amber-400 font-semibold">{t.tagline}</div>
                    </div>
                </div>
                <button
                    onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}
                    className="bg-slate-900/90 border border-slate-700 hover:border-amber-500/50 text-amber-400 px-4 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-2 shadow"
                >
                    <i className="fa-solid fa-language"></i>
                    <span>{t.langToggle}</span>
                </button>
            </div>

            {/* Main Login Card */}
            <div className="flex-1 flex items-center justify-center p-4 z-10">
                <div className="bg-slate-900/90 border border-slate-800 backdrop-blur-xl rounded-2xl shadow-2xl p-8 max-w-md w-full">
                    <div className="text-center mb-6">
                        <h2 className="text-2xl font-black text-white tracking-tight">{t.loginTitle}</h2>
                        <p className="text-xs text-slate-400 mt-1">{t.loginSubtitle}</p>
                    </div>

                    {error && (
                        <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs rounded-xl flex items-center gap-2">
                            <i className="fa-solid fa-circle-exclamation text-rose-400"></i>
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSignIn} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-300 mb-1">{t.username}</label>
                            <div className="relative">
                                <i className="fa-solid fa-user absolute left-3 top-3 text-slate-500 text-xs"></i>
                                <input
                                    type="text"
                                    value={username}
                                    onChange={e => setUsername(e.target.value)}
                                    className="w-full bg-slate-950/80 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-medium"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-300 mb-1">{t.password}</label>
                            <div className="relative">
                                <i className="fa-solid fa-lock absolute left-3 top-3 text-slate-500 text-xs"></i>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    className="w-full bg-slate-950/80 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-medium"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black py-3 rounded-xl text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <i className="fa-solid fa-spinner fa-spin"></i>
                                    <span>{t.signingIn}</span>
                                </>
                            ) : (
                                <>
                                    <i className="fa-solid fa-right-to-bracket"></i>
                                    <span>{t.signIn}</span>
                                </>
                            )}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="relative my-6 text-center">
                        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-800"></div></div>
                        <span className="relative bg-slate-900 px-3 text-[11px] text-slate-500 uppercase tracking-wider font-semibold">{t.demoRolesTitle}</span>
                    </div>

                    {/* Quick Access Demo Buttons */}
                    <div className="grid grid-cols-2 gap-2.5">
                        {demoAccounts.map(acc => (
                            <button
                                key={acc.role}
                                type="button"
                                onClick={() => handleQuickLogin(acc)}
                                className="text-left p-2.5 rounded-xl border border-slate-800 hover:border-amber-500/40 bg-slate-950/50 hover:bg-slate-800/80 transition flex items-center gap-2.5 group"
                            >
                                <div className={`w-8 h-8 rounded-lg bg-gradient-to-tr ${acc.color} flex items-center justify-center text-white text-xs shrink-0 shadow`}>
                                    <i className={`fa-solid ${acc.icon}`}></i>
                                </div>
                                <div className="overflow-hidden">
                                    <div className="font-bold text-xs text-slate-200 group-hover:text-amber-400 truncate">{acc.label}</div>
                                    <div className="text-[10px] text-slate-500 truncate">{acc.user}</div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="p-4 text-center text-[11px] text-slate-600 z-10 border-t border-slate-900">
                NIT Trichy Centre for Digital Infrastructure (CDI) &bull; Winter Internship 2026 Problem Statement
            </div>
        </div>
    );
}
