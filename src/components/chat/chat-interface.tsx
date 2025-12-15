"use client";

import { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface ChatInterfaceProps {
  journeyId?: string;
  conversationId?: string;
  initialMessages?: Message[];
  topic?: string;
}

export function ChatInterface({
  journeyId,
  conversationId: initialConversationId,
  initialMessages = [],
  topic,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(initialConversationId);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage.content,
          journeyId,
          conversationId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to send message");
      }

      const data = await response.json();

      const assistantMessage: Message = {
        role: "assistant",
        content: data.response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (data.conversationId) {
        setConversationId(data.conversationId);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I encountered an error. Please try again.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 rounded-lg shadow-lg">
      {/* Header */}
      {topic && (
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Learning: {topic}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Ask questions, explore concepts, and build understanding
          </p>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 dark:text-gray-400 py-12">
            <div className="text-4xl mb-4">🎓</div>
            <h3 className="text-lg font-medium mb-2">Welcome to Deepwell</h3>
            <p className="max-w-md mx-auto">
              I&apos;m your learning companion. Tell me what you&apos;d like to
              learn, and I&apos;ll guide you through a personalized journey of
              discovery.
            </p>
          </div>
        )}

        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                message.role === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
              }`}
            >
              <div className="whitespace-pre-wrap">{message.content}</div>
              <div
                className={`text-xs mt-1 ${
                  message.role === "user"
                    ? "text-blue-200"
                    : "text-gray-500 dark:text-gray-400"
                }`}
              >
                {message.timestamp.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-3">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100" />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200" />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={sendMessage}
        className="p-4 border-t border-gray-200 dark:border-gray-700"
      >
        <div className="flex space-x-4">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question or share what you want to learn..."
            className="flex-1 px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 
                     bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                     focus:ring-2 focus:ring-blue-500 focus:border-transparent
                     placeholder-gray-500 dark:placeholder-gray-400"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium
                     hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed
                     transition-colors duration-200"
          >
            Send
          </button>
        </div>

        {/* Quick actions */}
        <div className="flex flex-wrap gap-2 mt-3">
          <button
            type="button"
            onClick={() => setInput("I'm confused about this concept")}
            className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-800 
                     text-gray-700 dark:text-gray-300 rounded-lg
                     hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            🤔 I&apos;m confused
          </button>
          <button
            type="button"
            onClick={() => setInput("Can you explain that differently?")}
            className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-800 
                     text-gray-700 dark:text-gray-300 rounded-lg
                     hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            🔄 Explain differently
          </button>
          <button
            type="button"
            onClick={() => setInput("Give me a practice problem")}
            className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-800 
                     text-gray-700 dark:text-gray-300 rounded-lg
                     hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            ✏️ Practice problem
          </button>
          <button
            type="button"
            onClick={() => setInput("Quiz me on what we've covered")}
            className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-800 
                     text-gray-700 dark:text-gray-300 rounded-lg
                     hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            📝 Quiz me
          </button>
        </div>
      </form>
    </div>
  );
}
