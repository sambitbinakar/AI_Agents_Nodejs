"use client";

import { FormEvent, useState } from "react";
import {
  ArrowUp,
  Check,
  ChevronDown,
  Copy,
  FileText,
  Menu,
  MessageSquarePlus,
  MoreHorizontal,
  Paperclip,
  PenLine,
  Search,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  UserRound,
} from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
  confidence?: number;
};

const starterPrompts = [
  { title: "Explain a concept", text: "Explain quantum computing in simple terms" },
  { title: "Write something", text: "Write a friendly follow-up email after a meeting" },
  { title: "Help me decide", text: "Compare working from home and working from an office" },
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function sendMessage(event?: FormEvent) {
    event?.preventDefault();
    const query = input.trim();
    if (!query || isLoading) return;

    setMessages((current) => [...current, { role: "user", content: query }]);
    setInput("");
    setIsLoading(true);
    try {
      const response = await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Something went wrong");
      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.summary, confidence: data.confidence },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        { role: "assistant", content: "I couldn't reach the assistant right now. Please check that the backend is running and try again." },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function copyResponse(content: string) {
    navigator.clipboard.writeText(content);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <main className="chat-app">
      <aside className="sidebar">
        <div className="sidebar-top">
          <button className="brand" aria-label="Open workspace menu">
            <span className="brand-mark"><Sparkles size={15} /></span>
            <span>clarity</span>
            <ChevronDown size={14} />
          </button>
          <button className="icon-button sidebar-menu" aria-label="Collapse sidebar"><Menu size={18} /></button>
        </div>

        <button className="new-chat" onClick={() => { setMessages([]); setInput(""); }}>
          <MessageSquarePlus size={17} />
          <span>New conversation</span>
          <span className="shortcut">⌘ K</span>
        </button>
        <label className="search-field">
          <Search size={16} />
          <input placeholder="Search conversations" aria-label="Search conversations" />
          <span className="shortcut">⌘ K</span>
        </label>

        <nav className="conversation-list" aria-label="Recent conversations">
          <p className="nav-label">Today</p>
          <button className="conversation active"><MessageSquarePlus size={15} /><span>Getting started with clarity</span><MoreHorizontal size={15} /></button>
          <button className="conversation"><MessageSquarePlus size={15} /><span>Ideas for a weekend project</span></button>
          <button className="conversation"><MessageSquarePlus size={15} /><span>Planning a better morning</span></button>
          <p className="nav-label older">Previous 7 days</p>
          <button className="conversation"><MessageSquarePlus size={15} /><span>Notes from the book club</span></button>
          <button className="conversation"><MessageSquarePlus size={15} /><span>Simple dinner recipes</span></button>
        </nav>

        <div className="sidebar-bottom">
          <button className="upgrade"><span className="upgrade-icon"><Sparkles size={14} /></span><span><strong>Try Pro</strong><small>More capable, more often</small></span></button>
          <button className="profile"><span className="avatar">JD</span><span>Jordan Davis</span><MoreHorizontal size={16} /></button>
        </div>
      </aside>

      <section className="conversation-pane">
        <header className="topbar">
          <button className="mobile-menu icon-button" aria-label="Open sidebar"><Menu size={18} /></button>
          <button className="model-picker">Clarity <span className="model-tag">Standard</span><ChevronDown size={15} /></button>
          <div className="topbar-actions"><button className="icon-button" aria-label="Edit conversation"><PenLine size={17} /></button><button className="icon-button" aria-label="More options"><MoreHorizontal size={18} /></button></div>
        </header>

        <div className={`message-scroll ${messages.length ? "has-messages" : ""}`}>
          {!messages.length ? (
            <div className="welcome">
              <div className="welcome-mark"><Sparkles size={20} /></div>
              <p className="eyebrow">Your thoughtful assistant</p>
              <h1>What can I help you<br /><em>make clear?</em></h1>
              <p className="welcome-copy">Ask anything, explore an idea, or turn a rough thought into something useful.</p>
              <div className="prompt-grid">
                {starterPrompts.map((prompt) => <button key={prompt.title} className="prompt-card" onClick={() => setInput(prompt.text)}><span>{prompt.title}</span><strong>{prompt.text}</strong><ArrowUp size={15} /></button>)}
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((message, index) => message.role === "user" ? (
                <div className="message user-message" key={`${message.role}-${index}`}><div className="message-avatar user-avatar"><UserRound size={15} /></div><p>{message.content}</p></div>
              ) : (
                <div className="message assistant-message" key={`${message.role}-${index}`}><div className="message-avatar assistant-avatar"><Sparkles size={15} /></div><div className="assistant-body"><p>{message.content}</p>{message.confidence !== undefined && <span className="confidence"><Check size={12} /> {Math.round(message.confidence * 100)}% confidence</span>}<div className="message-actions"><button onClick={() => copyResponse(message.content)} aria-label="Copy response">{copied ? <Check size={14} /> : <Copy size={14} />}</button><button aria-label="Good response"><ThumbsUp size={14} /></button><button aria-label="Bad response"><ThumbsDown size={14} /></button></div></div></div>
              ))}
              {isLoading && <div className="message assistant-message"><div className="message-avatar assistant-avatar"><Sparkles size={15} /></div><div className="typing"><i></i><i></i><i></i></div></div>}
            </div>
          )}
        </div>

        <div className="composer-wrap">
          <form className="composer" onSubmit={sendMessage}>
            <textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} placeholder="Message clarity..." rows={1} aria-label="Message clarity" />
            <div className="composer-tools"><button type="button" className="icon-button" aria-label="Attach file"><Paperclip size={18} /></button><span className="composer-hint">Shift + Enter for new line</span><button className="send-button" type="submit" disabled={!input.trim() || isLoading} aria-label="Send message"><ArrowUp size={17} /></button></div>
          </form>
          <p className="disclaimer"><FileText size={12} /> Clarity can make mistakes. Check important information.</p>
        </div>
      </section>
    </main>
  );
}
