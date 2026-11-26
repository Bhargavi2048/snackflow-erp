// ============================================================================
// REDESIGNED MODERN AI COPILOT CHATBOT (CONNECTED TO BACKEND GEMINI PROXY)
// ============================================================================

function ChatbotWidget({ stockBalances, orders, invoices, productionRuns, parties, lang, t }) {
    const isTa = lang === 'ta';
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState(() => [
        {
            id: 1,
            sender: 'ai',
            text: isTa 
                ? 'வணக்கம்! நான் உங்கள் ஸ்நாக்ஃப்ளோ ERP AI உதவியாளர். இருப்பு நிலவரம், உற்பத்தி மாறுபாடு, ஜிஎஸ்டி கணக்கீடு மற்றும் வாடிக்கையாளர் நிலுவைகளை நான் உடனடியாகக் கூறுவேன்.'
                : 'Hello! I am your SnackFlow ERP AI Copilot. I have real-time access to your live factory inventory, batch yield variances, GST invoices, and customer balances. How can I assist you today?',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (isOpen && messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, isOpen, loading]);

    // Clear Conversation
    const handleClearChat = () => {
        setMessages([
            {
                id: Date.now(),
                sender: 'ai',
                text: isTa 
                    ? 'உரையாடல் மீட்டமைக்கப்பட்டது. புதிய வினவல்களை கேட்கலாம்.' 
                    : 'Chat history cleared. How can I assist your operations now?',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
        ]);
    };

    // Copy Message to Clipboard
    const handleCopy = (text) => {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text);
            alert(isTa ? '✓ நகலெடுக்கப்பட்டது!' : '✓ Copied to clipboard!');
        }
    };

    // Main Send Handler: Calls Backend /api/ai/chat (Connected to Deployment Env Gemini Key)
    const handleSend = async (textToSend) => {
        const text = textToSend || input;
        if (!text.trim()) return;

        const userMsg = {
            id: Date.now(),
            sender: 'user',
            text: text,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const response = await fetch('/api/ai/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: text,
                    lang: lang
                })
            });

            const data = await response.json();
            const reply = data.reply || (data.error ? `Error: ${data.error}` : 'No response received.');

            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                sender: 'ai',
                text: reply,
                source: data.source || 'gemini',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }]);
        } catch (err) {
            console.error('Failed to communicate with AI endpoint:', err);
            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                sender: 'ai',
                text: isTa 
                    ? 'சேவையகத்தை தொடர்பு கொள்ள முடியவில்லை. தயவுசெய்து சிறிது நேரம் கழித்து முயற்சிக்கவும்.' 
                    : 'Could not connect to the ERP AI server. Please verify network connection.',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Sleek Floating Trigger Button (Bottom-Right) */}
            <div className="fixed bottom-6 right-6 z-50">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="relative group w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-indigo-600 to-purple-600 text-white shadow-2xl shadow-indigo-500/40 flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition-all duration-300 ring-4 ring-indigo-500/20"
                    title={t.aiTitle}
                >
                    <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-amber-400 to-purple-500 opacity-40 blur group-hover:opacity-75 transition duration-500"></div>
                    <div className="relative flex items-center justify-center">
                        <i className={`fa-solid ${isOpen ? 'fa-xmark text-xl' : 'fa-wand-magic-sparkles text-xl'} group-hover:rotate-12 transition-transform duration-300`}></i>
                    </div>
                    {/* Live Online Badge */}
                    <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-slate-900"></span>
                    </span>
                </button>
            </div>

            {/* Redesigned Modern Chatbot Window */}
            {isOpen && (
                <div className="fixed bottom-24 right-6 w-[410px] max-w-[calc(100vw-1.5rem)] h-[570px] max-h-[85vh] bg-slate-900/95 backdrop-blur-2xl text-slate-100 rounded-3xl shadow-2xl border border-slate-800 flex flex-col z-50 overflow-hidden font-sans animate-in fade-in zoom-in-95 duration-200">
                    
                    {/* Modern Gradient Header */}
                    <div className="px-4 py-3.5 bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 border-b border-slate-800/80 flex items-center justify-between shrink-0">
                        <div className="flex items-center space-x-3">
                            <div className="relative">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-purple-600 p-[1.5px] shadow-lg shadow-indigo-500/20">
                                    <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center text-amber-400">
                                        <i className="fa-solid fa-sparkles text-sm"></i>
                                    </div>
                                </div>
                                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-slate-950"></span>
                            </div>
                            <div>
                                <div className="font-extrabold text-sm text-white flex items-center gap-2">
                                    <span>{t.aiTitle}</span>
                                    <span className="text-[9px] bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border border-emerald-500/40 text-emerald-300 font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                                        Gemini 1.5
                                    </span>
                                </div>
                                <div className="text-[10px] text-slate-400 font-medium">{t.aiOnline}</div>
                            </div>
                        </div>

                        {/* Header Actions (Clean: No API Key Input) */}
                        <div className="flex items-center space-x-1">
                            <button
                                onClick={handleClearChat}
                                className="w-8 h-8 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 flex items-center justify-center text-xs transition"
                                title={isTa ? 'உரையாடலை மீட்டமை' : 'Clear chat history'}
                            >
                                <i className="fa-solid fa-rotate-left"></i>
                            </button>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="w-8 h-8 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 flex items-center justify-center text-xs transition"
                                title="Minimize"
                            >
                                <i className="fa-solid fa-chevron-down"></i>
                            </button>
                        </div>
                    </div>

                    {/* Messages Body */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs bg-slate-950/60 custom-scrollbar">
                        {messages.map(m => (
                            <div
                                key={m.id}
                                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'} group`}
                            >
                                <div className="flex items-start gap-2 max-w-[88%]">
                                    {m.sender === 'ai' && (
                                        <div className="w-6 h-6 rounded-lg bg-indigo-900/60 border border-indigo-700/50 flex items-center justify-center text-amber-400 shrink-0 mt-0.5 text-[10px]">
                                            <i className="fa-solid fa-robot"></i>
                                        </div>
                                    )}
                                    <div
                                        className={`p-3.5 rounded-2xl whitespace-pre-line leading-relaxed shadow-md relative ${
                                            m.sender === 'user'
                                                ? 'bg-gradient-to-r from-indigo-600 via-indigo-600 to-purple-600 text-white font-medium rounded-tr-xs'
                                                : 'bg-slate-850 bg-slate-800/90 border border-slate-700/70 text-slate-200 rounded-tl-xs'
                                        }`}
                                    >
                                        {m.text}

                                        {/* Quick Copy Button on AI messages */}
                                        {m.sender === 'ai' && (
                                            <button
                                                onClick={() => handleCopy(m.text)}
                                                className="opacity-0 group-hover:opacity-100 transition absolute top-2 right-2 text-slate-400 hover:text-white p-1 text-[10px]"
                                                title="Copy reply"
                                            >
                                                <i className="fa-regular fa-copy"></i>
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <span className={`text-[9px] text-slate-500 mt-1 px-1 ${m.sender === 'user' ? 'mr-1' : 'ml-8'}`}>
                                    {m.time}
                                </span>
                            </div>
                        ))}

                        {/* Modern Typing Wave Indicator */}
                        {loading && (
                            <div className="flex items-center gap-2 text-slate-400 text-xs pl-1">
                                <div className="w-6 h-6 rounded-lg bg-indigo-900/60 border border-indigo-700/50 flex items-center justify-center text-amber-400 shrink-0 text-[10px]">
                                    <i className="fa-solid fa-spinner fa-spin"></i>
                                </div>
                                <div className="bg-slate-800/80 border border-slate-700/50 px-3.5 py-2.5 rounded-2xl rounded-tl-xs flex items-center gap-1.5 shadow">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce"></span>
                                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:0.2s]"></span>
                                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce [animation-delay:0.4s]"></span>
                                    <span className="text-[10px] text-slate-400 ml-1.5 font-medium">
                                        {isTa ? 'Gemini சிந்திக்கிறது...' : 'Gemini is querying ERP ledger...'}
                                    </span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Quick ERP Prompt Chips */}
                    <div className="px-3 py-2 bg-slate-900/90 border-t border-slate-800/80 flex gap-1.5 overflow-x-auto text-[10px] shrink-0 custom-scrollbar">
                        <button
                            onClick={() => handleSend(t.aiPromptStock)}
                            className="bg-slate-800/90 hover:bg-indigo-950 text-slate-300 hover:text-amber-300 border border-slate-700/80 hover:border-indigo-600 px-3 py-1 rounded-full whitespace-nowrap transition flex items-center gap-1 shadow-sm"
                        >
                            <span>📦</span>
                            <span>{t.aiPromptStock}</span>
                        </button>
                        <button
                            onClick={() => handleSend(t.aiPromptVariance)}
                            className="bg-slate-800/90 hover:bg-indigo-950 text-slate-300 hover:text-amber-300 border border-slate-700/80 hover:border-indigo-600 px-3 py-1 rounded-full whitespace-nowrap transition flex items-center gap-1 shadow-sm"
                        >
                            <span>⚠️</span>
                            <span>{t.aiPromptVariance}</span>
                        </button>
                        <button
                            onClick={() => handleSend(t.aiPromptRetailerA)}
                            className="bg-slate-800/90 hover:bg-indigo-950 text-slate-300 hover:text-amber-300 border border-slate-700/80 hover:border-indigo-600 px-3 py-1 rounded-full whitespace-nowrap transition flex items-center gap-1 shadow-sm"
                        >
                            <span>💰</span>
                            <span>{t.aiPromptRetailerA}</span>
                        </button>
                        <button
                            onClick={() => handleSend(t.aiPromptCost)}
                            className="bg-slate-800/90 hover:bg-indigo-950 text-slate-300 hover:text-amber-300 border border-slate-700/80 hover:border-indigo-600 px-3 py-1 rounded-full whitespace-nowrap transition flex items-center gap-1 shadow-sm"
                        >
                            <span>🏷️</span>
                            <span>{t.aiPromptCost}</span>
                        </button>
                    </div>

                    {/* Input Area with Gradient Glow on Focus */}
                    <div className="p-3 bg-slate-950/90 border-t border-slate-800 shrink-0">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                handleSend();
                            }}
                            className="flex items-center space-x-2 relative"
                        >
                            <input
                                type="text"
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                placeholder={t.aiAskPlaceholder}
                                className="flex-1 bg-slate-900 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim() || loading}
                                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-40 text-slate-950 font-black w-10 h-10 rounded-xl flex items-center justify-center transition shadow-md shrink-0"
                            >
                                <i className="fa-solid fa-arrow-up text-xs"></i>
                            </button>
                        </form>
                        <div className="text-[9px] text-center text-slate-500 mt-1.5 font-medium flex items-center justify-center gap-1">
                            <i className="fa-solid fa-bolt text-amber-400 text-[8px]"></i>
                            <span>Connected to Deployment Environment &bull; Real-time ERP Grounded</span>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
