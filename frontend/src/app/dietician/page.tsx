"use client";

import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Navigation from "../../components/Navigation";
import ChatMessageContent from "../../components/ChatMessageContent";
import DietPlan from "../../components/DietPlan";
import { api, errorMessage, getToken } from "../../lib/api";
import styles from "../../styles/dietician.module.css";
import { Send, Trash2 } from "lucide-react";

interface Message {
  id?: number;
  role: "user" | "assistant";
  content: string;
}

export default function DieticianPage() {
  const router = useRouter();

  const [messages, setMessages] =
    useState<Message[]>([]);

  const [input, setInput] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [sending, setSending] =
    useState(false);

  const messagesEndRef =
    useRef<HTMLDivElement | null>(null);

  const [tab, setTab] =
    useState<"chat" | "plan">("chat");

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }

    const fetchChatHistory = async () => {
      try {
        setMessages(await api<Message[]>("/dietician/history"));
      } catch (err) {
        setMessages([
          { role: "assistant", content: `⚠️ ${errorMessage(err)}` },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchChatHistory();
  }, [router]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, sending]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();

    const content = input.trim();
    if (!content || sending) return;

    // Show the user's message immediately
    setMessages((prev) => [...prev, { role: "user", content }]);
    setInput("");
    setSending(true);

    try {
      const reply = await api<Message>("/dietician/chat", {
        method: "POST",
        json: { content },
      });
      setMessages((prev) => [...prev, reply]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `⚠️ ${errorMessage(err)}` },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleClearChat = async () => {
    if (!window.confirm("Are you sure you want to clear all chat history?")) {
      return;
    }

    try {
      await api("/dietician/history", { method: "DELETE" });
      setMessages([]);
    } catch (err) {
      alert(errorMessage(err));
    }
  };

return (
  <div className={styles.container}>
    <Navigation />

    <main className={styles.mainContent + " fade-in"}>
      <div className={styles.pageHeader}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <h1 className={styles.pageTitle}>
            AI Dietician
          </h1>

          {tab === "chat" && <button
            onClick={handleClearChat}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              backgroundColor: "#ef4444",
              color: "white",
              border: "none",
              borderRadius: "8px",
              padding: "10px 16px",
              cursor: "pointer",
              fontWeight: 600,
              transition: "0.2s",
            }}
          >
            <Trash2 size={18} />
            Clear Chat
          </button>}
        </div>

        <p className={styles.subtitle}>
          Personalized sports nutrition powered by Deep Ignite AI.
        </p>

        <div className={styles.tabs}>
          <button
            className={tab === "chat" ? styles.activeTab : styles.tab}
            aria-pressed={tab === "chat"}
            onClick={() => setTab("chat")}
          >
            Chat
          </button>
          <button
            className={tab === "plan" ? styles.activeTab : styles.tab}
            aria-pressed={tab === "plan"}
            onClick={() => setTab("plan")}
          >
            Diet Plan
          </button>
        </div>
      </div>

      {tab === "plan" && <DietPlan />}

      {/* Chat Card */}
      {tab === "chat" && <div className={styles.chatCard}>
        <div className={styles.messageArea}>
          {loading ? (
            <div
              style={{
                textAlign: "center",
                color: "var(--text-muted)",
                margin: "auto",
              }}
            >
              Loading conversation history...
            </div>
          ) : messages.length > 0 ? (
            messages.map((msg, index) => (
              <div
                key={index}
                className={`${styles.messageWrapper} ${
                  msg.role === "user"
                    ? styles.userWrapper
                    : styles.assistantWrapper
                }`}
              >
                <div
                  className={`${styles.messageBubble} ${
                    msg.role === "user"
                      ? styles.userBubble
                      : styles.assistantBubble
                  }`}
                >
                  <ChatMessageContent content={msg.content} />
                </div>
              </div>
            ))
          ) : (
            <div
              style={{
                textAlign: "center",
                color: "var(--text-muted)",
                margin: "auto",
                maxWidth: "500px",
                lineHeight: "1.8",
              }}
            >
              <h2 style={{ marginBottom: "15px" }}>
                👋 Welcome to <span style={{ color: "#ff7b00" }}>Deep Ignite AI Dietician</span>
              </h2>

              <p>
                Your intelligent nutrition coach designed to help you
                achieve your fitness goals through personalized,
                science-backed dietary guidance.
              </p>

              <br />

              <strong>I can help you with:</strong>

              <br /><br />

              🥗 Personalized Meal Plans

              <br />

              💪 Muscle Gain Nutrition

              <br />

              🔥 Fat Loss Diets

              <br />

              🍗 Protein & Macronutrient Planning

              <br />

              💧 Hydration Guidance

              <br />

              🏋️ Pre & Post Workout Nutrition

              <br />

              🍎 Healthy Food Recommendations

              <br />

              📈 Calorie Calculations

              <br /><br />

              Start by asking any nutrition or fitness question below.
              🚀
            </div>
          )}

          {sending && (
            <div
              className={`${styles.messageWrapper} ${styles.assistantWrapper}`}
            >
              <div
                className={`${styles.messageBubble} ${styles.assistantBubble}`}
              >
                <div className={styles.loadingBubble}>
                  <span className={styles.dot}></span>
                  <span className={styles.dot}></span>
                  <span className={styles.dot}></span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Form input */}
        <form
  className={styles.inputForm}
  onSubmit={handleSend}
>
  <input
    className={styles.input}
    type="text"
    placeholder="Ask about calories, meal plans, macros, supplements..."
    value={input}
    onChange={(e) =>
      setInput(e.target.value)
    }
    maxLength={4000}
    disabled={sending}
    required
  />

  <button
    className={styles.sendButton}
    type="submit"
    disabled={
      sending || !input.trim()
    }
  >
    <Send size={18} />
    Send
  </button>
</form>
      </div>}
    </main>
  </div>
);
}
