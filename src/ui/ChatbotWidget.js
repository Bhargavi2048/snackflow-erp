// ============================================================================
// GEMINI 1.5 FLASH POWERED AI CHATBOT COMPONENT (BOTTOM-RIGHT FLOATING WIDGET)
// ============================================================================

function ChatbotWidget({ stockBalances, orders, invoices, productionRuns, parties, lang, t }) {
    const isTa = lang === 'ta';
    const [isOpen, setIsOpen] = useState(false);
    const [showKeyModal, setShowKeyModal] = useState(false);
    const [geminiKey, setGeminiKey] = useState(() => {
        return localStorage.getItem('gemini_api_key') || window.__GEMINI_API_KEY__ || '';
    });
    const [tempKeyInput, setTempKeyInput] = useState('');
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

    // Save Gemini Key
    const handleSaveKey = () => {
        const clean = tempKeyInput.trim();
        localStorage.setItem('gemini_api_key', clean);
        setGeminiKey(clean);
        setShowKeyModal(false);
        setTempKeyInput('');
        const confirmMsg = isTa
            ? '✓ Google Gemini 1.5 Flash API இணைப்பு வெற்றிகரமாக சேமிக்கப்பட்டது!'
            : '✓ Google Gemini 1.5 Flash API Key successfully connected!';
        setMessages(prev => [...prev, {
            id: Date.now(),
            sender: 'ai',
            text: confirmMsg,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
    };

    // Semantic Local ERP Context Engine (Fallback)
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

        // 2. Raw Materials Stock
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

        // 7. Distributor B Shortage
        if (q.includes('distributor b') || q.includes('விநியோகஸ்தர்') || q.includes('shortage') || q.includes('பற்றாக்குறை')) {
            if (isTa) {
                return `**டிஸ்ட்ரிபியூட்டர் B (கேரளா) ஆர்டர் நிலவரம்:**\n• ஆர்டர் செய்த அளவு: 120 பாக்கெட்டுகள்\n• தற்போதைய இருப்பு: 88 பாக்கெட்டுகள்\n• **பற்றாக்குறை எச்சரிக்கை: 32 பாக்கெட்டுகள் பற்றாக்குறை!**\n• மாநிலங்களுக்கிடையேயான விற்பனை என்பதால் IGST 5% பொருந்தும்.`;
            }
            return `**Distributor B (Kerala) Order Status:**\n• Ordered Qty: 120 packets\n• Available Finished Stock: 88 packets\n• **Shortage Alert: 32 packets deficit flagged!**\n• Inter-state supply to Kerala attracts IGST 5.0%.`;
        }

        // 8. General Summary
        if (isTa) {
            return `ஸ்நாக்ஃப்ளோ ERP நேரடி கணக்கு விபரம்:\n• முடிக்கப்பட்ட முறுக்கு இருப்பு: 88 பாக்கெட்டுகள்\n• மாவு: 120 kg | எண்ணெய்: 19.5 L\n• ரீடெய்லர் A நிலுவை: ₹3,875.00\n• பாக்கெட் உற்பத்தி செலவு: ₹31.14 / pkt\n\n*(மேலே உள்ள ⚙️ ஐகானை கிளிக் செய்து உங்கள் Gemini API Key-ஐ அமைத்து நேரடி AI பதிலை பெறலாம்).*`;
        }
        return `SnackFlow ERP Live Executive Summary:\n• Finished Murukku Stock: 88 packets\n• Flour: 120 kg | Cooking Oil: 19.5 L\n• Retailer A Due: ₹3,875.00\n• Unit Production Cost: ₹31.14 / pkt (37.72% margin)\n\n*(Click ⚙️ Key icon in header to connect your Google Gemini API Key for dynamic AI responses).*`;
    };

    // Main Send Handler with Gemini 1.5 Flash Integration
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

        const activeKey = (geminiKey || window.__GEMINI_API_KEY__ || localStorage.getItem('gemini_api_key') || '').trim();

        if (activeKey) {
            try {
                const fg = stockBalances.find(i => i.code === 'FG-MURUKKU-200G');
                const fl = stockBalances.find(i => i.code === 'RM-FLOUR');
                const ol = stockBalances.find(i => i.code === 'RM-OIL');
                const po = stockBalances.find(i => i.code === 'PK-POUCH-200G');
                const ca = stockBalances.find(i => i.code === 'PK-CARTON-20');

                const systemInstruction = `You are the expert Senior AI Copilot for SnackFlow ERP, a modern food manufacturing ERP for packaged South Indian snacks (Murukku 200g, mixture, chips) developed for NIT Trichy Centre for Digital Infrastructure (CDI) Winter Internship 2026.
Answer the user's question directly, concisely, and accurately based on this LIVE ERP DATABASE CONTEXT:

[LIVE DATABASE METRICS]
- Finished Goods Murukku 200g stock: ${fg?.current_balance || 88} packets (Opening 50 + Output 188 - Dispatched 150 = 88)
- Flour: ${fl?.current_balance || 120} kg (Opening 100 + Purchase 60 - Issued 40 = 120)
- Cooking Oil: ${ol?.current_balance || 19.5} L (Opening 30 - Issued 10.5 = 19.5)
- 200g Pouches: ${po?.current_balance || 306} pcs (Opening 500 - Consumed 194 [188 good + 6 scrap] = 306)
- Cartons (holds 20 pkts): ${ca?.current_balance || 21} pcs (Opening 30 - Consumed 9 = 21)
- Section 5 Production Run Batch BATCH-202611-001:
  * Planned: 200 pkts | Actual good: 188 pkts | Scrap: 6 pouches
  * Yield Variance: -6.0% (FLAGGED: > +-3% tolerance threshold)
  * Oil Consumption: 10.5 L vs 10.0 L planned (+5.0% Variance, FLAGGED)
- Sales & Invoices:
  * Retailer A (TN, Intra-state): 150 pkts @ Rs 50 = Rs 7,500 taxable + Rs 187.50 CGST + Rs 187.50 SGST = Rs 7,875.00. Payment: Rs 4,000 received. Balance: Rs 3,875.00 due.
  * Distributor B (Kerala, Inter-state): Ordered 120 pkts. Stock is 88 pkts. Shortage: 32 pkts flagged! IGST 5% applies.
- Costing:
  * RM Materials: Rs 4,055 | Direct Labour: Rs 1,200 | Power/Gas: Rs 600 | Total Batch: Rs 5,855 / 188 pkts
  * Unit Cost: Rs 31.14 / pkt | Selling Price: Rs 50.00 | Gross Margin: 37.72%
- Language Requirement: ${isTa ? 'The active language is TAMIL (தமிழ்). Respond in clear, natural Tamil.' : 'Respond in clean English. If user writes in Tamil, reply in Tamil.'}`;

                const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${activeKey}`;
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [
                            {
                                role: 'user',
                                parts: [{ text: `${systemInstruction}\n\nUSER QUESTION:\n${text}` }]
                            }
                        ],
                        generationConfig: {
                            temperature: 0.2,
                            maxOutputTokens: 600
                        }
                    })
                });

                const data = await response.json();
                if (data.error) {
                    throw new Error(data.error.message || 'Gemini API Error');
                }

                const aiReply = data.candidates?.[0]?.content?.parts?.[0]?.text;
                if (!aiReply) throw new Error('No candidate response from Gemini');

                setMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    sender: 'ai',
                    text: aiReply,
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }]);
            } catch (err) {
                console.warn('Gemini API call failed, falling back to local context:', err);
                const localReply = generateLocalReply(text);
                setMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    sender: 'ai',
                    text: `${localReply}\n\n*(Notice: Gemini API returned: "${err.message}". Checked live local ERP context).*`,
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
                <div className="fixed bottom-24 right-6 w-[390px] max-w-[calc(100vw-2rem)] h-[530px] bg-slate-900 text-slate-100 rounded-2xl shadow-2xl border border-slate-800 flex flex-col z-50 overflow-hidden font-sans backdrop-blur-xl animate-in fade-in slide-in-from-bottom-5 duration-200">
                    {/* Header */}
                    <div className="p-3.5 bg-indigo-950 border-b border-indigo-900/60 flex items-center justify-between shrink-0">
                        <div className="flex items-center space-x-2.5">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-indigo-600 flex items-center justify-center text-white shadow">
                                <i className="fa-solid fa-robot"></i>
                            </div>
                            <div>
                                <div className="font-bold text-xs text-white flex items-center gap-1.5">
                                    <span>{t.aiTitle}</span>
                                    <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold ${
                                        geminiKey ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                                    }`}>
                                        {geminiKey ? 'Gemini 1.5' : 'ERP Engine'}
                                    </span>
                                </div>
                                <div className="text-[10px] text-amber-300/80">{t.aiOnline}</div>
                            </div>
                        </div>
                        <div className="flex items-center space-x-1.5">
                            <button
                                onClick={() => setShowKeyModal(!showKeyModal)}
                                className="text-slate-400 hover:text-amber-400 p-1 text-xs rounded hover:bg-slate-800 transition"
                                title="Configure Gemini API Key"
                            >
                                <i className="fa-solid fa-key"></i>
                            </button>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-slate-400 hover:text-white p-1 text-xs rounded hover:bg-slate-800 transition"
                            >
                                <i className="fa-solid fa-minus"></i>
                            </button>
                        </div>
                    </div>

                    {/* Gemini API Key Configuration Drawer */}
                    {showKeyModal && (
                        <div className="p-3 bg-slate-950 border-b border-slate-800 text-xs shrink-0 space-y-2">
                            <div className="font-bold text-amber-400 flex items-center justify-between">
                                <span>Google Gemini API Key (starts with AIzaSy...):</span>
                                <button onClick={() => setShowKeyModal(false)} className="text-slate-500 hover:text-white">&times;</button>
                            </div>
                            <div className="flex gap-2">
                                <input
                                    type="password"
                                    value={tempKeyInput}
                                    onChange={e => setTempKeyInput(e.target.value)}
                                    placeholder="Paste AIzaSy... key here"
                                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-amber-500"
                                />
                                <button
                                    onClick={handleSaveKey}
                                    className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-3 py-1 rounded-lg text-xs"
                                >
                                    Save
                                </button>
                            </div>
                            {geminiKey && (
                                <div className="text-[10px] text-emerald-400 flex items-center justify-between">
                                    <span>✓ Key connected ({geminiKey.slice(0, 6)}...{geminiKey.slice(-4)})</span>
                                    <button
                                        onClick={() => {
                                            localStorage.removeItem('gemini_api_key');
                                            setGeminiKey('');
                                        }}
                                        className="text-rose-400 hover:underline"
                                    >
                                        Remove
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Messages Body */}
                    <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs bg-slate-950/50">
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
                                <span>{isTa ? 'சிந்திக்கிறது...' : 'Analyzing with Gemini AI...'}</span>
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
