import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot, Send, Plus, RefreshCw, Key, ShieldCheck, Sparkles, MessageSquare, Building2, TrendingUp, MapPin
} from 'lucide-react';
import { aiAPI, propertiesAPI, transparencyAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const AIChatPage = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [byokStatus, setByokStatus] = useState(null);
  const [houses, setHouses] = useState([]);
  const [selectedHouseId, setSelectedHouseId] = useState('');
  const [houseForecast, setHouseForecast] = useState(null);
  const [loadingForecast, setLoadingForecast] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchConversations();
    fetchBYOK();
    fetchHouses();
  }, []);

  useEffect(() => {
    if (activeConvId) {
      loadMessages(activeConvId);
    }
  }, [activeConvId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchHouses = async () => {
    try {
      const res = await propertiesAPI.list();
      setHouses(res.data || []);
    } catch (e) {
      console.error('Failed to load houses list:', e);
    }
  };

  const fetchBYOK = async () => {
    try {
      const res = await aiAPI.getKeyStatus();
      setByokStatus(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchConversations = async () => {
    try {
      const res = await aiAPI.listConversations();
      setConversations(res.data || []);
      if (res.data?.length > 0 && !activeConvId) {
        setActiveConvId(res.data[0].id);
      } else if (res.data?.length === 0) {
        startNewConversation();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const loadMessages = async (id) => {
    try {
      const res = await aiAPI.getMessages(id);
      setMessages(res.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const startNewConversation = () => {
    setActiveConvId(null);
    setMessages([
      {
        sender: 'assistant',
        content:
          'Welcome to Gruha Anwesh House Intelligence AI ("House is the dream of every person we help us in searching it").\n\n' +
          'I assist strictly with topics related to our website\'s houses: buying a house, selling/valuing your home, checking house mortgages, and estimating current land cost plus approximate 10-year future value.\n\n' +
          'Select any house from the dropdown above or say "Hi" to get started.'
      }
    ]);
  };

  const handleSelectHouse = async (houseIdStr) => {
    setSelectedHouseId(houseIdStr);
    if (!houseIdStr) {
      setHouseForecast(null);
      return;
    }

    setLoadingForecast(true);
    try {
      const res = await transparencyAPI.getLandForecast(houseIdStr);
      const data = res.data;
      setHouseForecast(data);

      // Proactively present the selected house's current land cost and approx 10-year value in chat
      if (data) {
        const autoSummary =
          `Selected House: ${data.property_name}\n\n` +
          `1. Current House Value Now: ${data.current_total_formatted}\n` +
          `2. Current Underlying Land Cost Now: ${data.current_land_formatted} (INR ${Number(data.land_rate_sqft || 0).toLocaleString()}/sq.ft — ${data.land_basis})\n` +
          `3. Approx. Value After 10 Years (Provisional): ${data.projected_10yr_total_formatted} (+${data.projected_10yr_gain_pct}% at ~${data.blended_cagr_pct}% p.a. regional benchmark)\n` +
          `4. Approx. Land Value After 10 Years: ${data.projected_10yr_land_formatted}\n` +
          `5. Mortgage & RERA Status: ${data.mortgage_status || 'Check Mortgage tab'} | ${data.rera_status || 'Check RERA tab'}\n\n` +
          `${data.methodology_note} Ask me anything about buying, financing/mortgage, or evaluating this house.`;

        setMessages(prev => [
          ...prev,
          {
            sender: 'assistant',
            content: autoSummary,
            provider_used: 'Gruha Anwesh Property & Land Projection Engine'
          }
        ]);
      }
    } catch (e) {
      console.error('Failed to fetch house land forecast:', e);
    } finally {
      setLoadingForecast(false);
    }
  };

  const handleSend = async (customPrompt = null) => {
    const text = customPrompt || inputMessage;
    if (!text.trim() || loading) return;

    const userMsg = { sender: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    if (!customPrompt) setInputMessage('');
    setLoading(true);

    try {
      const res = await aiAPI.chat({
        message: text,
        conversation_id: activeConvId,
        context_type: selectedHouseId ? 'property' : 'general',
        reference_id: selectedHouseId ? String(selectedHouseId) : null
      });

      if (!activeConvId && res.data?.conversation_id) {
        setActiveConvId(res.data.conversation_id);
        fetchConversations();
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
          content: 'Notice: AI gateway communication error. You can verify your BYOK settings under Settings.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const samplePrompts = selectedHouseId
    ? [
        "What is the current land cost and approx value after 10 years?",
        "Check mortgage status and home loan EMI for this house",
        "Should I buy this house? Summarize RERA & legal risks",
        "How can I sell or list a property on this website?"
      ]
    : [
        "Hi",
        "Show me houses available to buy on this website",
        "How do I sell or value my house here?",
        "Explain house mortgages, EMI, LTV and DTI limits"
      ];

  return (
    <div className="space-y-5">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#3D4127] tracking-tight">Gruha Anwesh House Intelligence AI</h2>
          <p className="text-xs text-[#5A613A]">
            Dedicated real estate assistant for buying, selling, house mortgages, current land cost &amp; 10-year projections.
          </p>
        </div>
        <div className="flex items-center space-x-3 text-xs">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#636B2F] animate-pulse"></span>
            <span className="text-[#5A613A]">Active Gateway: <strong className="text-[#3D4127]">{byokStatus?.active_provider || 'Platform'}</strong></span>
          </div>
          <Link
            to="/dashboard/settings"
            className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#FAFBF7] border border-[#E2E6D5] text-[#3D4127] font-semibold flex items-center space-x-1.5 shadow-sm transition-colors"
          >
            <Key className="w-3.5 h-3.5 text-[#636B2F]" />
            <span>{byokStatus?.masked_key ? 'Manage Personal Key' : 'Add Personal Key'}</span>
          </Link>
        </div>
      </div>

      {/* House Selector & Instant Land Cost / 10-Year Projection Card */}
      <div className="bg-[#FFFFFF] border border-[#E2E6D5] rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#D4DE95]/40 border border-[#BAC095] flex items-center justify-center">
              <Building2 className="w-4 h-4 text-[#3D4127]" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-[#3D4127]">Select Any House for Land Cost Now &amp; 10-Year Projection</h3>
              <p className="text-[11px] text-[#5A613A]">Pick a property below and the AI will focus specifically on that house.</p>
            </div>
          </div>

          <div className="flex items-center space-x-2 min-w-[280px] sm:min-w-[360px]">
            <select
              value={selectedHouseId}
              onChange={(e) => handleSelectHouse(e.target.value)}
              className="w-full bg-[#FAFBF7] border border-[#E2E6D5] rounded-xl px-3 py-2 text-xs font-semibold text-[#3D4127] focus:outline-none focus:border-[#636B2F] cursor-pointer"
            >
              <option value="">-- Select a House on Website (All Properties) --</option>
              {houses.map(h => (
                <option key={h.id} value={String(h.id)}>
                  {h.name} — {h.locality}, {h.city} (INR {(Number(h.estimated_value || 0) / 10000000).toFixed(2)} Cr)
                </option>
              ))}
            </select>
          </div>
        </div>

        {loadingForecast && (
          <div className="text-xs text-[#636B2F] flex items-center space-x-2 pt-1">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>Calculating current land value and 10-year appreciation forecast...</span>
          </div>
        )}

        {houseForecast && !loadingForecast && (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-[#E2E6D5]">
            <div className="p-3 rounded-xl bg-[#FAFBF7] border border-[#E2E6D5]">
              <span className="text-[10px] font-semibold text-[#5A613A] uppercase block">Total Price Now</span>
              <span className="text-sm font-extrabold text-[#3D4127]">{houseForecast.current_total_formatted}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFBF7] border border-[#E2E6D5]">
              <span className="text-[10px] font-semibold text-[#5A613A] uppercase block">Current Land Cost Now</span>
              <span className="text-sm font-extrabold text-[#0284C7]">{houseForecast.current_land_formatted}</span>
              <span className="text-[10px] text-[#5A613A] block">INR {Number(houseForecast.land_rate_sqft || 0).toLocaleString()}/sq.ft</span>
            </div>
            <div className="p-3 rounded-xl bg-[#D4DE95]/25 border border-[#BAC095]">
              <span className="text-[10px] font-semibold text-[#3D4127] uppercase flex items-center space-x-1">
                <TrendingUp className="w-3 h-3 text-[#636B2F]" />
                <span>Approx. 10-Year Value</span>
              </span>
              <span className="text-sm font-extrabold text-[#3D4127]">{houseForecast.projected_10yr_total_formatted}</span>
              <span className="text-[10px] text-[#636B2F] font-semibold block">Est. +{houseForecast.projected_10yr_gain_pct}% (~{houseForecast.blended_cagr_pct}% p.a.)</span>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFBF7] border border-[#E2E6D5]">
              <span className="text-[10px] font-semibold text-[#5A613A] uppercase block">Mortgage &amp; RERA</span>
              <span className="text-xs font-bold text-[#3D4127] block truncate">{houseForecast.mortgage_status || 'Check Mortgage'}</span>
              <span className="text-[10px] text-[#636B2F] block truncate">{houseForecast.rera_status || 'Check RERA'}</span>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[580px]">
        
        {/* Sessions Sidebar (3 cols) */}
        <div className="lg:col-span-3 bg-[#FFFFFF] border border-[#E2E6D5] rounded-2xl p-4 shadow-xl flex flex-col justify-between">
          <div className="space-y-3">
            <button
              onClick={startNewConversation}
              className="w-full py-2.5 rounded-xl bg-[#636B2F] hover:bg-[#3D4127] text-white text-xs font-semibold flex items-center justify-center space-x-1.5 shadow-md transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New House Chat</span>
            </button>

            <div className="pt-2">
              <span className="text-[10px] text-[#5A613A] uppercase tracking-wider font-semibold block px-1 mb-2">
                Previous Sessions
              </span>
              <div className="space-y-1 max-h-[400px] overflow-y-auto">
                {conversations.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setActiveConvId(c.id)}
                    className={`w-full text-left p-2.5 rounded-xl text-xs transition-colors flex items-center space-x-2 cursor-pointer ${
                      activeConvId === c.id
                        ? 'bg-[#D4DE95]/30 text-[#3D4127] border border-[#BAC095]/60 font-semibold'
                        : 'text-[#5A613A] hover:text-[#3D4127] hover:bg-[#FAFBF7]'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5 flex-shrink-0 text-[#636B2F]" />
                    <span className="truncate">{c.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-3 bg-[#FAFBF7] rounded-xl border border-[#E2E6D5] text-[10px] text-[#5A613A]">
            Houses, Buying, Selling &amp; Mortgage Domain Only
          </div>
        </div>

        {/* Chat Conversation Canvas (9 cols) */}
        <div className="lg:col-span-9 bg-[#FFFFFF] border border-[#E2E6D5] rounded-2xl shadow-xl flex flex-col overflow-hidden">
          
          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 leading-relaxed whitespace-pre-wrap ${
                    m.sender === 'user'
                      ? 'bg-[#636B2F] text-white rounded-br-none shadow-md'
                      : 'bg-[#FAFBF7] text-[#3D4127] border border-[#E2E6D5] rounded-bl-none shadow-sm'
                  }`}
                >
                  <p>{m.content}</p>
                  {m.provider_used && (
                    <div className="mt-2 pt-1 border-t border-[#BAC095]/40 text-[9px] text-[#5A613A]">
                      Source Engine: {m.provider_used}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-[#FAFBF7] border border-[#E2E6D5] rounded-xl px-4 py-2.5 text-xs text-[#5A613A] flex items-center space-x-2">
                  <RefreshCw className="w-4 h-4 text-[#636B2F] animate-spin" />
                  <span>Analyzing house prices, land cost, and 10-year projections...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Row */}
          <div className="px-5 py-2.5 bg-[#FAFBF7] border-t border-[#E2E6D5] flex items-center space-x-2 overflow-x-auto no-scrollbar">
            {samplePrompts.map((p, i) => (
              <button
                key={i}
                onClick={() => handleSend(p)}
                className="whitespace-nowrap px-3 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#D4DE95]/30 border border-[#E2E6D5] text-[11px] text-[#5A613A] hover:text-[#3D4127] transition-colors cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Input Footer */}
          <div className="p-4 bg-[#FFFFFF] border-t border-[#E2E6D5]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center space-x-3"
            >
              <input
                type="text"
                placeholder={selectedHouseId ? "Ask about this house's land cost, 10-year value, buying, or mortgage..." : "Say 'Hi', ask to buy/sell a house, or check mortgage & land cost..."}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                disabled={loading}
                className="flex-1 bg-[#FAFBF7] border border-[#E2E6D5] rounded-xl px-4 py-2.5 text-xs text-[#3D4127] placeholder-[#5A613A]/70 focus:outline-none focus:border-[#636B2F] transition-colors disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={loading || !inputMessage.trim()}
                className="p-2.5 rounded-xl bg-[#636B2F] hover:bg-[#3D4127] text-white disabled:opacity-40 transition-colors shadow-md cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
};

export default AIChatPage;
