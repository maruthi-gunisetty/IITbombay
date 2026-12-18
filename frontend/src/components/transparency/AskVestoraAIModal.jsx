import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Send,
  X,
  MessageSquare,
  ShieldCheck,
  Building,
  HelpCircle,
  FileText,
  AlertTriangle,
  RotateCcw,
  Key
} from 'lucide-react';
import { transparencyAPI } from '../../services/api';

const PROMPT_SHORTCUTS = [
  'Is this property RERA approved?',
  'Does this property have an active mortgage or bank loan?',
  'What is the difference between the carpet area and super built-up area?',
  'What is my Undivided Share of Land (UDS) for this flat?',
  'Is the architectural blueprint available and legally approved?',
  'What legal risks should I know before buying this property?',
  'What documents are still missing or unverified?',
  'What should I verify with the builder or seller before paying an advance?'
];

export default function AskVestoraAIModal({ isOpen, onClose, property, transparencyData }) {
  const [messages, setMessages] = useState([
    {
      sender: 'assistant',
      text: `Welcome. I am VESTORA AI Property Due Diligence Assistant. I analyze verified legal disclosures, RERA filings, CERSAI bank charges, and area calculations for "${property?.name || 'this property'}". What would you like to verify?`
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSend = async (questionText) => {
    const q = (questionText || inputValue).trim();
    if (!q || !property?.id) return;

    const userMessage = { sender: 'user', text: q };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await transparencyAPI.askAI(property.id, q);
      const answer = response.data?.answer || 'No authoritative response received from VESTORA AI.';
      const provider = response.data?.provider || 'VESTORA Intelligence Engine';
      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: answer,
          provider
        }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: 'Error consulting VESTORA legal engine. Please check backend connection.'
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([
      {
        sender: 'assistant',
        text: `Consultation reset. Ask any legal or physical transparency question about "${property?.name}".`
      }
    ]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-3xl h-[85vh] flex flex-col bg-[#0f1218] border border-[#232b38] rounded-2xl shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#141822] border-b border-[#232b38]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                Ask VESTORA AI – Grounded Property Counsel
              </h3>
              <p className="text-[11px] text-gray-400">
                Grounded in verified records for {property?.name || 'Current Asset'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/dashboard/settings"
              onClick={onClose}
              className="px-2.5 py-1.5 rounded-lg bg-[#19202c] hover:bg-[#222c3d] border border-[#2b3547] text-[11px] font-semibold text-emerald-300 flex items-center gap-1.5 transition-all"
              title="Configure Personal AI API Key"
            >
              <Key className="w-3.5 h-3.5" />
              <span>Add / Manage AI Key</span>
            </Link>
            <button
              onClick={handleReset}
              title="Reset Consultation"
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#1f2633] transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#1f2633] transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Prompt Shortcut Chips */}
        <div className="px-6 py-3 bg-[#11141c] border-b border-[#1f2635] overflow-x-auto">
          <div className="text-[10px] font-mono uppercase tracking-wider text-gray-400 mb-2">
            Recommended Due Diligence Inquiries:
          </div>
          <div className="flex gap-2 pb-1 no-scrollbar overflow-x-auto">
            {PROMPT_SHORTCUTS.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(prompt)}
                disabled={isLoading}
                className="shrink-0 px-3 py-1.5 rounded-full text-xs bg-[#19202c] hover:bg-[#222c3d] text-gray-300 hover:text-white border border-[#273244] transition-all disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Messages Body */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-emerald-600 text-white font-medium rounded-tr-none'
                    : 'bg-[#161b24] text-gray-200 border border-[#232b38] rounded-tl-none whitespace-pre-line'
                }`}
              >
                {m.text}
                {m.provider && (
                  <div className="mt-2 pt-1.5 border-t border-white/10 text-[10px] text-emerald-400/90 font-medium">
                    Source: {m.provider}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-[#161b24] border border-[#232b38] rounded-2xl rounded-tl-none p-4 text-xs text-gray-400 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400 animate-spin" />
                Querying verified land records, RERA gazette, and bank charge ledger...
              </div>
            </div>
          )}
        </div>

        {/* Modal Input Footer */}
        <div className="p-4 bg-[#141822] border-t border-[#232b38]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask any legal, area, or encumbrance question about this property..."
              className="flex-1 bg-[#1a202c] border border-[#2b3547] rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-medium text-xs flex items-center gap-1.5 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              Send
            </button>
          </form>
          <div className="text-[10px] text-gray-500 mt-2 text-center">
            VESTORA AI synthesizes official disclosures. Always obtain advocate title search before financial execution.
          </div>
        </div>
      </div>
    </div>
  );
}
