import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import "./DEXAChat.css";



// DEXA visitor memory ID
function getOrCreateVisitorId() {
  const storageKey = "dexa_visitor_id";

  let visitorId = localStorage.getItem(storageKey);

  if (!visitorId) {
    visitorId = crypto.randomUUID();
    localStorage.setItem(storageKey, visitorId);
  }

  return visitorId;
}

const STARTER = {
  role: "assistant",
  content: "Hello! I'm DEXA AI by Dtech. How can I help you today?"
};

export default function DEXAChat({
  apiUrl = import.meta.env.VITE_DEXA_API_URL
}) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([STARTER]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [visitorId] = useState(getOrCreateVisitorId);
  const endRef = useRef(null);
  const inputRef = useRef(null);
  useEffect(() => {
  if (!open) return;

  const previousOverflow = document.body.style.overflow;

  document.body.style.overflow = "hidden";

  return () => {
    document.body.style.overflow = previousOverflow;
  };
}, [open]);
const handleMagneticMove = (e) => {
  const button = e.currentTarget;
  const rect = button.getBoundingClientRect();

  const x = e.clientX - rect.left - rect.width / 2;
  const y = e.clientY - rect.top - rect.height / 2;

  button.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
};

const handleMagneticLeave = (e) => {
  e.currentTarget.style.transform = "translate(0, 0)";
};

  // Draggable chatbot positioning
const [position, setPosition] = useState({
    x: window.innerWidth - 105,
    y: window.innerHeight - 105
});

const [dragging, setDragging] = useState(false);
const dragOffset = useRef({ x: 0, y: 0 });
const wasDragged = useRef(false);

const handlePointerDown = (e) => {
  wasDragged.current = false;

  dragOffset.current = {
    x: e.clientX - position.x,
    y: e.clientY - position.y
  };

  e.currentTarget.setPointerCapture(e.pointerId);
};

const handlePointerMove = (e) => {
  if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;

  const dx = Math.abs(e.clientX - (position.x + dragOffset.current.x));
  const dy = Math.abs(e.clientY - (position.y + dragOffset.current.y));

  if (dx > 4 || dy > 4) {
    wasDragged.current = true;
    setDragging(true);
  }

  if (!wasDragged.current) return;

  setPosition({
    x: Math.max(0, Math.min(window.innerWidth - 62, e.clientX - dragOffset.current.x)),
    y: Math.max(0, Math.min(window.innerHeight - 62, e.clientY - dragOffset.current.y))
  });
};

const handlePointerUp = () => {
  setDragging(false);
};

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function sendMessage(event) {
    event?.preventDefault();
    const message = input.trim();
    if (!message || loading) return;
    if (!apiUrl) {
      setError("DEXA AI is not connected. Please configure VITE_DEXA_API_URL.");
      return;
    }

    setError("");
    setInput("");
    setMessages((current) => [...current, { role: "user", content: message }]);
    setLoading(true);

    try {
const baseUrl = apiUrl.replace(/\/+$/, "");

const response = await fetch(`${baseUrl}/api/chat`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    message,
    visitorId
  })
});
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Unable to get a response.");
      setMessages((current) => [...current, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err.message || "Connection failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="dexa-root">
      {open && (
        <section className="dexa-panel" aria-label="DEXA AI chat">
          <header className="dexa-header">
            <div className="dexa-brand-mark">D</div>
            <div className="dexa-brand-copy">
              <strong>DEXA AI</strong>
              <span><i /> By Dtech · Online assistant</span>
            </div>
            <button className="dexa-close" onClick={() => setOpen(false)} aria-label="Close chat">×</button>
          </header>

<div className="dexa-messages" aria-live="polite">
  {messages.map((item, index) => (
    <div
      className={`dexa-message ${item.role}`}
      key={`${item.role}-${index}`}
    >
      {item.role === "assistant" ? (
        <ReactMarkdown
          components={{
            a: ({ children, href }) => {
              const safeHref =
                typeof href === "string" &&
                /^https?:\/\//i.test(href);

              if (!safeHref) return <>{children}</>;

              return (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="dexa-link"
                >
                  {children}
                </a>
              );
            }
          }}
        >
          {item.content}
        </ReactMarkdown>
      ) : (
        item.content
      )}
    </div>
  ))}

  {loading && (
  <div className="dexa-message assistant">
  <div className="dexa-typing">
    <span></span>
    <span></span>
    <span></span>
  </div>
</div>
  )}

  <div ref={endRef} />
</div>

          {error && <p className="dexa-error" role="alert">{error}</p>}
          <form className="dexa-composer" onSubmit={sendMessage}>
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask DEXA anything…"
              maxLength={2000}
              aria-label="Your message"
              disabled={loading}
            />
            <button type="submit" disabled={loading || !input.trim()} aria-label="Send message">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 20 4l-5 16-3-7-8-1Zm8 1 8-9" /></svg>
            </button>
          </form>
          <footer className="dexa-footer">Powered by Dtechcompanies · DEXA AI </footer>
        </section>
      )}
            {/* making my chatbot moveable */}
      
<button
  className={`dexa-launcher ${open ? "is-open" : ""}`}
  style={{
    position: "fixed",
    left: `${position.x}px`,
    top: `${position.y}px`,
    right: "auto",
    bottom: "auto",
    cursor: dragging ? "grabbing" : "grab",
    touchAction: "none"
  }}
  onMouseMove={handleMagneticMove}
onMouseLeave={handleMagneticLeave}
  onPointerDown={handlePointerDown}
  onPointerMove={handlePointerMove}
  onPointerUp={handlePointerUp}
  onPointerCancel={handlePointerUp}
  onClick={() => {
    if (!wasDragged.current) {
      setOpen((value) => !value);
    }
    wasDragged.current = false;
  }}
  aria-label={open ? "Close DEXA AI" : "Open DEXA AI"}
  aria-expanded={open}
>
  {open ? (
    <span className="dexa-launcher-close">×</span>
  ) : (
    <>
      <img
        src={`${import.meta.env.BASE_URL}chatbot.gif`}
        alt="DEXA AI"
        className="dexa-launcher-image"
        draggable="false"
      />
      <span className="dexa-online-indicator"></span>
    </>
  )}
</button>

    </div>
  );
}
