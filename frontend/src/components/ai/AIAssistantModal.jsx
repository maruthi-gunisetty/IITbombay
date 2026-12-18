import React, { useState, useEffect, useRef } from 'react';
import { Bot, X, Send, Sparkles, Key, AlertCircle, RefreshCw, ShieldCheck, Building2 } from 'lucide-react';
import { aiAPI, propertiesAPI, transparencyAPI } from '../../services/api';

const AIAssistantModal = ({ contextType = 'general', referenceId = null }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'assistant',
      content: 'Welcome to Gruha Anwesh House AI. I assist strictly with our website\'s houses — buying, selling, house mortgages, current land cost, and approximate 10-year value projections. Select a house below or say "Hi" to begin.'
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [byokStatus, setByokStatus] = useState(null);
  const [houses, setHouses] = useState([]);
  const [selectedHouseId, setSelectedHouseId] = useState(referenceId ? String(referenceId) : '');
  const [houseForecast, setHouseForecast] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      fetchBYOKStatus();
      if (!referenceId && houses.length === 0) {
        propertiesAPI.list().then(r => setHouses(r.data || [])).catch(() => {});
      }
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchBYOKStatus = async () => {
    try {
      const res = await aiAPI.getKeyStatus();
      setByokStatus(res.data);
    } catch (e) {
      console.error("BYOK status error:", e);
    }
  };

  const handleSelectHouse = async (houseIdStr) => {
    setSelectedHouseId(houseIdStr);
    if (!houseIdStr) {
      setHouseForecast(null);
      return;
    }
    try {
      const res = await transparencyAPI.getLandForecast(houseIdStr);
      const data = res.data;
      setHouseForecast(data);
      if (data) {
        setMessages(prev => [
          ...prev,
          {
            sender: 'assistant',
            content:
              `Selected House: ${data.property_name}\n` +
              `Price Now: ${data.current_total_formatted}\n` +
              `Current Land Cost Now: ${data.current_land_formatted} (INR ${Number(data.land_rate_sqft || 0).toLocaleString()}/sq.ft)\n` +
              `Approx. Value After 10 Years: ${data.projected_10yr_total_formatted} (+${data.projected_10yr_gain_pct}%)\n` +
              `Mortgage Status: ${data.mortgage_status || 'Check Mortgage tab'}`,
            provider_used: 'Gruha Anwesh Property & Land Projection Engine'
          }
        ]);
      }
    } catch (e) {
      console.error('Failed to load land forecast:', e);
    }
  };

  const handleSendMessage = async (customPrompt = null) => {
    const textToSend = customPrompt || inputMessage;
    if (!textToSend.trim() || loading) return;

    const userMsg = { sender: 'user', content: textToSend };
    setMessages(prev => [...prev, userMsg]);
    if (!customPrompt) setInputMessage('');
    setLoading(true);

    const activeRefId = referenceId ? String(referenceId) : (selectedHouseId || null);
    const activeCtxType = activeRefId && contextType === 'general' ? 'property' : contextType;

    try {
      const res = await aiAPI.chat({
        message: textToSend,
        conversation_id: conversationId,
        context_type: activeCtxType,
        reference_id: activeRefId
      });

      if (res.data?.conversation_id) {
        setConversationId(res.data.conversation_id);
      }

      setMessages(prev => [
        ...prev,
        {
          sender: 'assistant',
          content: res.data.message,
          provider_used: res.data.provider_used
        }
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          sender: 'assistant',
          content: 'Notice: Unable to reach the AI gateway. If you have a personal AI API key, please configure it under Settings to activate direct BYOK completions.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    "Hi",
    "Current land cost & 10-year value",
    "Houses available to buy",
    "Check mortgage & home loan EMI"
  ];

  return (
    <>
      {/* Floating Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 p-3.5 rounded-full bg-gradient-to-tr from-[#636B2F] to-[#3D4127] text-white shadow-2xl hover:shadow-[#636B2F]/40 transition-all duration-300 hover:scale-105 flex items-center space-x-2 border border-[#D4DE95]/40"
        title="Open Gruha Anwesh Intelligence Assistant"
      >
        <Bot className="w-5 h-5 text-white" />
        <span className="text-xs font-bold tracking-wide pr-1 hidden sm:inline">Gruha Anwesh Intelligence</span>
      </button>

      {/* Slide-out Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-20 right-6 z-50 w-[420px] max-w-[calc(100vw-2rem)] h-[600px] bg-[#FAFBF7] border border-[#E2E6D5] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          
          {/* Header */}
          <div className="p-4 bg-[#FFFFFF] border-b border-[#E2E6D5] flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-[#D4DE95]/40 border border-[#BAC095] flex items-center justify-center">
                <Bot className="w-5 h-5 text-[#3D4127]" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#3D4127] leading-none">Gruha Anwesh Intelligence</h3>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="w-2 h-2 rounded-full bg-[#636B2F] animate-pulse"></span>
                  <span className="text-[10px] text-[#636B2F]">
                    Active Provider: <strong className="text-[#3D4127]">{byokStatus?.active_provider || 'Platform'}</strong>
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-[#636B2F] hover:text-[#3D4127] hover:bg-[#FAFBF7] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* BYOK Status Banner */}
          <div className="px-4 py-2 bg-[#FAFBF7] border-b border-[#E2E6D5] space-y-2 text-[11px] text-[#636B2F]">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#636B2F]" />
                <span>House &amp; Mortgage Domain AI</span>
              </div>
              {byokStatus?.masked_key && (
                <span className="text-[10px] text-[#3D4127] font-mono font-semibold">
                  BYOK: {byokStatus.masked_key}
                </span>
              )}
            </div>

            {!referenceId && houses.length > 0 && (
              <div className="space-y-1.5">
                <select
                  value={selectedHouseId}
                  onChange={(e) => handleSelectHouse(e.target.value)}
                  className="w-full bg-white border border-[#E2E6D5] rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-[#3D4127] focus:outline-none focus:border-[#636B2F]"
                >
                  <option value="">-- Select a House (Land Cost &amp; 10-Yr Value) --</option>
                  {houses.map(h => (
                    <option key={h.id} value={String(h.id)}>
                      {h.name} ({h.city})
                    </option>
                  ))}
                </select>
                {houseForecast && (
                  <div className="grid grid-cols-2 gap-1.5 text-[10px] bg-white p-2 rounded-lg border border-[#E2E6D5]">
                    <div>
                      <span className="text-[#5A613A] block">Land Cost Now</span>
                      <span className="font-bold text-[#0284C7]">{houseForecast.current_land_formatted}</span>
                    </div>
                    <div>
                      <span className="text-[#5A613A] block">10-Year Est. Value</span>
                      <span className="font-bold text-[#3D4127]">{houseForecast.projected_10yr_total_formatted}</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 leading-relaxed whitespace-pre-wrap ${
                    m.sender === 'user'
                      ? 'bg-[#636B2F] text-white rounded-br-none shadow-md'
                      : 'bg-[#FFFFFF] text-[#3D4127] border border-[#E2E6D5] rounded-bl-none shadow-sm'
                  }`}
                >
                  <p>{m.content}</p>
                  {m.provider_used && (
                    <div className="mt-2 pt-1 border-t border-[#E2E6D5]/60 text-[9px] text-[#636B2F] flex items-center justify-between">
                      <span>Source: {m.provider_used}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-[#FFFFFF] border border-[#E2E6D5] rounded-xl px-3.5 py-2 text-xs text-[#636B2F] flex items-center space-x-2 shadow-sm">
                  <RefreshCw className="w-3.5 h-3.5 text-[#636B2F] animate-spin" />
                  <span>Synthesizing institutional context...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts */}
          <div className="px-4 py-2 bg-[#FAFBF7] border-t border-[#E2E6D5] flex items-center space-x-2 overflow-x-auto no-scrollbar">
            {quickPrompts.map((p, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(p)}
                className="whitespace-nowrap px-2.5 py-1 rounded-md bg-[#FFFFFF] hover:bg-[#D4DE95]/40 border border-[#E2E6D5] text-[10px] text-[#636B2F] hover:text-[#3D4127] transition-colors"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Input Footer */}
          <div className="p-3 bg-[#FFFFFF] border-t border-[#E2E6D5]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center space-x-2"
            >
              <input
                type="text"
                placeholder="Ask about valuation factors, DTI, LTV, risk..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                disabled={loading}
                className="flex-1 bg-[#FAFBF7] border border-[#E2E6D5] rounded-xl px-3.5 py-2 text-xs text-[#3D4127] placeholder-[#636B2F]/60 focus:outline-none focus:border-[#636B2F] transition-colors disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={loading || !inputMessage.trim()}
                className="p-2 rounded-xl bg-[#636B2F] hover:bg-[#3D4127] text-white disabled:opacity-40 transition-colors shadow-md"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>
      )}
    </>
  );
};

export default AIAssistantModal;
