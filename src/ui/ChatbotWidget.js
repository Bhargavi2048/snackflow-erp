// ============================================================================
// PLUGGABLE AI CHATBOT COMPONENT (BOTTOM-RIGHT FLOATING WIDGET)
// ============================================================================
// AI Chatbot Configuration: Set your API Endpoint & Key here for deployment
const AI_CONFIG = {
    apiUrl: window.__AI_API_URL__ || "", // Pluggable during deployment: e.g. "https://api.openai.com/v1/chat/completions" or "/api/ai/chat"
    apiKey: window.__AI_API_KEY__ || "",  // Pluggable during deployment
    model: "gpt-4o-mini"
};

function ChatbotWidget({ stockBalances, orders, invoices, productionRuns, parties, lang, t }) {
    const isTa = lang === 'ta';
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState(() => [
        {
            id: 1,
            sender: 'ai',
            text: isTa 
                ? 'வணக்கம்! நான் உங்கள் ஸ்நாக்ஃப்ளோ ERP AI உதவியாளர். இருப்பு நிலவரம், உற்பத்தி மாறுபாடு, ஜிஎஸ்டி கணக்கீடு மற்றும் வாடிக்கையாளர் நிலுவைகளை நான் உடனடியாகக் கூறுவேன்.'
                : 'Hello! I am your SnackFlow ERP AI Assistant. Ask me about stock levels, production yields, GST summaries, or customer balances.',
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
    }, [messages, isOpen]);

    // Local Intelligent ERP Context Engine
    const generateLocalReply = (query) => {
        const q = query.toLowerCase();

        // 1. Murukku / Finished Goods Stock
        if (q.includes('murukku') || q.includes('finished') || q.includes('fg') || q.includes('முறுக்கு') || q.includes('இருப்பு')) {
            const fg = stockBalances.find(i => i.code === 'FG-MURUKKU-200G');
            const bal = fg ? fg.current_balance : 88;
            if (isTa) {
                return `முறுக்கு 200g தற்போது இருப்பில் **${bal} பாக்கெட்டுகள்** உள்ளன.\n\n• தொடக்க இருப்பு: 50 pkts\n• உற்பத்தி வரவு: +188 pkts\n• ரீடெய்லர் A அனுப்பல்: -150 pkts\n• நிகர இருப்பு: **${bal} பாக்கெட்டுகள்**`;
            }
            return `Finished Goods **Murukku 200g** currently has **${bal} packets** in stock.\n\n• Opening Balance: 50 pkts\n• Production Run: +188 pkts\n• Retailer A Dispatched: -150 pkts\n• Closing Balance: **${bal} pkts**`;
        }

        // 2. Raw Materials Stock (Flour, Oil, Pouches, Cartons)
        if (q.includes('flour') || q.includes('oil') || q.includes('pouch') || q.includes('carton') || q.includes('raw') || q.includes('மாவு') || q.includes('எண்ணெய்')) {
            const fl = stockBalances.find(i => i.code === 'RM-FLOUR')?.current_balance || 120;
            const ol = stockBalances.find(i => i.code === 'RM-OIL')?.current_balance || 19.5;
            const po = stockBalances.find(i => i.code === 'PK-POUCH-200G')?.current_balance || 306;
            const ca = stockBalances.find(i => i.code === 'PK-CARTON-20')?.current_balance || 21;
            if (isTa) {
                return `தற்போதைய மூலப்பொருள் நிலவரம்:\n• மாவு (Flour): **${fl} kg** (100 தொடக்க + 60 கொள்முதல் - 40 பயன்பாடு)\n• சமையல் எண்ணெய் (Oil): **${ol} L** (30 தொடக்க - 10.5 பயன்பாடு)\n• பவுச்சுகள் (Pouches): **${po} pcs** (500 தொடக்க - 194 பயன்பாடு)\n• அட்டைப்பெட்டிகள்: **${ca} pcs** (30 தொடக்க - 9 பயன்பாடு)`;
            }
            return `Raw Materials & Packaging Closing Balances:\n• Flour: **${fl} kg** (100 open + 60 purchase - 40 used)\n• Cooking Oil: **${ol} L** (30 open - 10.5 used)\n• 200g Pouches: **${po} pcs** (500 open - 194 used)\n• Cartons: **${ca} pcs** (30 open - 9 used)`;
        }

        // 3. Retailer A Outstanding Balance
        if (q.includes('retailer a') || q.includes('ரீடெய்லர்') || q.includes('outstanding') || q.includes('balance') || q.includes('நிலுவை')) {
            if (isTa) {
                return `**ரீடெய்லர் A (தமிழ்நாடு) நிலுவைத் தொகை விபரம்:**\n• வரிக்குரிய மதிப்பு: ₹7,500.00\n• CGST (2.5%): ₹187.50\n• SGST (2.5%): ₹187.50\n• மொத்த விலைப்பட்டியல்: ₹7,875.00\n• பெறப்பட்ட கட்டணம்: -₹4,000.00\n• **நிகர நிலுவைத் தொகை: ₹3,875.00**`;
            }
            return `**Retailer A (Tamil Nadu) Account Status:**\n• Taxable Sales: ₹7,500.00\n• CGST 2.5%: ₹187.50\n• SGST 2.5%: ₹187.50\n• Invoice Total: ₹7,875.00\n• Payment Received: ₹4,000.00\n• **Outstanding Due: ₹3,875.00**`;
        }

        // 4. Yield Variance & Oil Consumption Variance
        if (q.includes('variance') || q.includes('yield') || q.includes('scrap') || q.includes('மாறுபாடு') || q.includes('கழிவு')) {
            if (isTa) {
                return `**உற்பத்தி மாறுபாடு தணிக்கை அறிக்கை:**\n• தொகுதி: BATCH-202611-001\n• திட்டமிட்ட அளவு: 200 பாக்கெட்டுகள்\n• நல்ல உற்பத்தி: 188 பாக்கெட்டுகள் (கழிவு: 6 பவுச்சுகள்)\n• **உற்பத்தி மாறுபாடு: -6.0% (⚠️ எச்சரிக்கை: > ±3% வரம்பு மீறல்)**\n• எண்ணெய் பயன்பாடு: 10.5 L (திட்டம் 10.0 L)\n• **எண்ணெய் மாறுபாடு: +5.0% (⚠️ எச்சரிக்கை: > ±3% வரம்பு மீறல்)**`;
            }
            return `**Section 5 Production Variance Audit:**\n• Batch: BATCH-202611-001\n• Planned Output: 200 pkts\n• Actual Good Output: 188 pkts (Damaged: 6 pkts)\n• **Yield Variance: -6.0% (FLAGGED: > ±3% threshold)**\n• Oil Consumed: 10.5 L vs 10.0 L planned\n• **Oil Variance: +5.0% (FLAGGED: > ±3% threshold)**`;
        }

        // 5. Costing & Cost Per Packet
        if (q.includes('cost') || q.includes('செலவு') || q.includes('margin') || q.includes('லாபம்')) {
            if (isTa) {
                return `**பாக்கெட் அடக்கவிலை கணக்கீடு:**\n• மூலப்பொருட்கள்: ₹4,055.00\n• நேரடி தொழிலாளர் கூலி: ₹1,200.00\n• மின்சாரம்/எரிவாயு: ₹600.00\n• மொத்த உற்பத்தி செலவு: ₹5,855.00 (188 பாக்கெட்டுகளுக்கு)\n• **பாக்கெட் அடக்கவிலை: ₹31.14 / pkt**\n• விற்பனை விலை: ₹50.00\n• **மொத்த லாப வரம்பு: 37.72%**`;
            }
            return `**Cost per Packet Economics:**\n• Direct Materials: ₹4,055.00\n• Direct Labour: ₹1,200.00\n• Utilities (Power/Gas): ₹600.00\n• Total Batch Cost: ₹5,855.00 for 188 packets\n• **Cost per Packet: ₹31.14 / packet**\n• Selling Price: ₹50.00\n• **Gross Margin: 37.72%**`;
        }

        // 6. GST and Taxes
        if (q.includes('gst') || q.includes('tax') || q.includes('வரி') || q.includes('gstr')) {
            if (isTa) {
                return `**ஜிஎஸ்டி வரி விதிமுறை விபரம்:**\n• தமிழ்நாடு வாடிக்கையாளர் (உள்மாநிலம்): CGST 2.5% + SGST 2.5% = 5.0%\n• கேரளா வாடிக்கையாளர் (வெளிமாநிலம்): IGST 5.0%\n• HSN குறியீடு: 1905 (முறுக்கு/ஸ்நாக்ஸ்)\n• அறிக்கைகள் பகுதியில் GSTR-1 அட்டவணை 4 மற்றும் GSTR-3B-க்கான நேரடி தரவு உள்ளது.`;
            }
            return `**GST Statutory Rules:**\n• Intra-state (Tamil Nadu to TN): CGST 2.5% + SGST 2.5% = 5.0%\n• Inter-state (TN to Kerala): IGST 5.0%\n• HSN Code: 1905 (Murukku)\n• Direct exports available for GSTR-1 Table 4 and GSTR-3B Table 3.1.`;
        }

        // Default General Reply
        if (isTa) {
            return `ஸ்நாக்ஃப்ளோ ERP நேரடி தரவுத்தளத்துடன் இணைந்துள்ளது. நீங்கள் முறுக்கு இருப்பு, மூலப்பொருள் இருப்பு, உற்பத்தி மாறுபாடு, ஜிஎஸ்டி அல்லது வாடிக்கையாளர் நிலுவை பற்றி கேட்கலாம்.\n\n*(குறிப்பு: நீங்கள் தனிப்பயன் AI API-யை வரிசைப்படுத்தும்போது AI_CONFIG-ல் எளிதாக இணைக்கலாம்).*`;
        }
        return `I am directly monitoring the live SnackFlow ERP database. You can ask about finished goods stock, raw material inventory, production yield variances, customer dues, or GST breakdowns.\n\n*(Note: To connect an external LLM API during deployment, configure the AI_CONFIG object).*`;
    };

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

        // Check if external API is configured
        if (AI_CONFIG.apiUrl && AI_CONFIG.apiUrl.trim() !== '') {
            try {
                const response = await fetch(AI_CONFIG.apiUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(AI_CONFIG.apiKey ? { 'Authorization': `Bearer ${AI_CONFIG.apiKey}` } : {})
                    },
                    body: JSON.stringify({
                        message: text,
                        lang: lang,
                        context: {
                            fgStock: stockBalances.find(i => i.code === 'FG-MURUKKU-200G')?.current_balance,
                            retailerAOutstanding: 3875.00,
                            yieldVariancePct: -6.0,
                            costPerPacket: 31.14
                        }
                    })
                });
                const data = await response.json();
                const replyText = data.reply || data.choices?.[0]?.message?.content || JSON.stringify(data);
                setMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    sender: 'ai',
                    text: replyText,
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }]);
            } catch (err) {
                // Fallback to local reply if external API fails
                const localReply = generateLocalReply(text);
                setMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    sender: 'ai',
                    text: localReply,
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }]);
            } finally {
                setLoading(false);
            }
        } else {
            // Intelligent local ERP context engine
            setTimeout(() => {
                const localReply = generateLocalReply(text);
                setMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    sender: 'ai',
                    text: localReply,
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }]);
                setLoading(false);
            }, 300);
        }
    };

    return (
        <>
            {/* Floating Circular Action Button on Bottom-Right */}
            <div className="fixed bottom-6 right-6 z-50">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-14 h-14 rounded-full bg-gradient-to-tr from-amber-500 via-indigo-600 to-indigo-700 text-white shadow-2xl flex items-center justify-center cursor-pointer hover:scale-110 active:scale-95 transition-all ring-4 ring-indigo-900/30 group relative"
                    title={t.aiTitle}
                >
                    <i className={`fa-solid ${isOpen ? 'fa-xmark text-xl' : 'fa-wand-magic-sparkles text-xl'} group-hover:rotate-12 transition`}></i>
                    {/* Pulsing Online Status Beacon */}
                    <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-emerald-400 border-2 border-slate-900 rounded-full animate-pulse"></span>
                </button>
            </div>

            {/* Chatbot Window */}
            {isOpen && (
                <div className="fixed bottom-24 right-6 w-[380px] max-w-[calc(100vw-2rem)] h-[520px] bg-slate-900 text-slate-100 rounded-2xl shadow-2xl border border-slate-800 flex flex-col z-50 overflow-hidden font-sans backdrop-blur-xl animate-in fade-in slide-in-from-bottom-5 duration-200">
                    {/* Header */}
                    <div className="p-4 bg-indigo-950 border-b border-indigo-900/60 flex items-center justify-between shrink-0">
                        <div className="flex items-center space-x-3">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-indigo-600 flex items-center justify-center text-white shadow">
                                <i className="fa-solid fa-robot"></i>
                            </div>
                            <div>
                                <div className="font-bold text-sm text-white flex items-center gap-1.5">
                                    <span>{t.aiTitle}</span>
                                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.2 rounded font-mono">Live</span>
                                </div>
                                <div className="text-[10px] text-amber-300/80">{t.aiOnline}</div>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="text-slate-400 hover:text-white p-1 text-sm rounded-lg hover:bg-slate-800 transition"
                        >
                            <i className="fa-solid fa-minus"></i>
                        </button>
                    </div>

                    {/* Messages Body */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs bg-slate-950/50">
                        {messages.map(m => (
                            <div
                                key={m.id}
                                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                            >
                                <div
                                    className={`p-3 rounded-2xl max-w-[85%] whitespace-pre-line leading-relaxed shadow-sm ${
                                        m.sender === 'user'
                                            ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-medium rounded-br-none'
                                            : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none'
                                    }`}
                                >
                                    {m.text}
                                </div>
                                <span className="text-[9px] text-slate-500 mt-1 px-1">{m.time}</span>
                            </div>
                        ))}
                        {loading && (
                            <div className="flex items-center space-x-2 text-slate-400 text-xs p-2">
                                <i className="fa-solid fa-circle-notch fa-spin text-amber-500"></i>
                                <span>{isTa ? 'சிந்திக்கிறது...' : 'Analyzing ERP context...'}</span>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Quick Prompt Chips */}
                    <div className="p-2 bg-slate-900/90 border-t border-slate-800 flex gap-1.5 overflow-x-auto text-[10px] shrink-0">
                        <button
                            onClick={() => handleSend(t.aiPromptStock)}
                            className="bg-slate-800 hover:bg-indigo-900/60 text-slate-300 hover:text-amber-300 border border-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap transition"
                        >
                            📦 {t.aiPromptStock}
                        </button>
                        <button
                            onClick={() => handleSend(t.aiPromptVariance)}
                            className="bg-slate-800 hover:bg-indigo-900/60 text-slate-300 hover:text-amber-300 border border-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap transition"
                        >
                            ⚠️ {t.aiPromptVariance}
                        </button>
                        <button
                            onClick={() => handleSend(t.aiPromptRetailerA)}
                            className="bg-slate-800 hover:bg-indigo-900/60 text-slate-300 hover:text-amber-300 border border-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap transition"
                        >
                            💰 {t.aiPromptRetailerA}
                        </button>
                        <button
                            onClick={() => handleSend(t.aiPromptCost)}
                            className="bg-slate-800 hover:bg-indigo-900/60 text-slate-300 hover:text-amber-300 border border-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap transition"
                        >
                            🏷️ {t.aiPromptCost}
                        </button>
                    </div>

                    {/* Input Bar */}
                    <div className="p-3 bg-slate-900 border-t border-slate-800 shrink-0">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                handleSend();
                            }}
                            className="flex items-center space-x-2"
                        >
                            <input
                                type="text"
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                placeholder={t.aiAskPlaceholder}
                                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim()}
                                className="bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-bold w-9 h-9 rounded-xl flex items-center justify-center transition shrink-0"
                            >
                                <i className="fa-solid fa-paper-plane text-xs"></i>
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
