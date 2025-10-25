import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import type { ChatMessage } from '../types';

// Renders a code block with a "Copy" button
const CodeBlock: React.FC<{ language: string; code: string }> = ({ language, code }) => {
  const [isCopied, setIsCopied] = useState(false);

  const copyToClipboard = () => {
    if (!code) return;
    navigator.clipboard.writeText(code).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  return (
    <div className="bg-gray-900 rounded-lg overflow-hidden my-2 text-left">
      <div className="flex items-center justify-between bg-gray-800 px-4 py-1.5">
        <span className="text-xs font-sans text-gray-400">{language}</span>
        <button
          onClick={copyToClipboard}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors"
        >
          {isCopied ? (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              Copied!
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Copy code
            </>
          )}
        </button>
      </div>
      <pre className="p-4 text-sm text-gray-200 overflow-x-auto"><code>{code}</code></pre>
    </div>
  );
};

// Renders a single chat message, parsing markdown for code blocks
const Message: React.FC<{ message: ChatMessage }> = ({ message }) => {
  const { role, text } = message;
  const isModel = role === 'model';

  // User messages are simple text bubbles
  if (!isModel) {
    return (
      <div className="flex justify-end">
        <div className="max-w-xs md:max-w-md rounded-lg px-3 py-2 bg-sky-500 text-white">
          <p className="text-sm whitespace-pre-wrap">{text}</p>
        </div>
      </div>
    );
  }

  // Model messages can contain both text and code, which are split and rendered separately
  const parts = text.split(/(```(?:\w+)?\n[\s\S]*?\n```)/g).filter(Boolean);

  return (
    <div className="flex justify-start">
      <div className="max-w-xs md:max-w-md w-full space-y-2">
        {parts.map((part, index) => {
          const codeBlockMatch = part.match(/^```(\w+)?\n([\s\S]*?)\n```$/);
          if (codeBlockMatch) {
            const language = codeBlockMatch[1] || 'code';
            const code = codeBlockMatch[2].trim();
            return <CodeBlock key={index} language={language} code={code} />;
          }
          // Wrap text parts in their own bubbles
          return (
            <div key={index} className="rounded-lg px-3 py-2 bg-gray-200 text-gray-800 text-sm text-left">
              <p className="whitespace-pre-wrap">{part.trim()}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatSessionRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  const initializeChat = () => {
    if (!process.env.API_KEY) {
      console.error("API_KEY is not set.");
      setMessages([{ role: 'model', text: 'Error: API key is not configured. Please contact support.' }]);
      return;
    }
    if (!chatSessionRef.current) {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      chatSessionRef.current = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction:
            'You are NexziChatbot, a friendly and expert coding assistant created, trained, and developed by Shashwat Ranjan Jha. You specialize in HTML, CSS, and JavaScript. Provide clear explanations, offer code snippets, and help users debug their code. Always format code examples using markdown code fences.',
        },
      });
      setMessages([
        { role: 'model', text: "Hello! I'm NexziChatbot. How can I help you with your code today?" }
      ]);
    }
  };

  const handleToggle = () => {
    setIsOpen(!isOpen);
    if (!isOpen && messages.length === 0) {
      initializeChat();
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage, { role: 'model', text: '' }]);
    setInput('');
    setIsLoading(true);

    try {
      if (!chatSessionRef.current) {
        throw new Error("Chat session not initialized.");
      }
      const stream = await chatSessionRef.current.sendMessageStream({ message: input });

      for await (const chunk of stream) {
        const chunkText = chunk.text;
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].text += chunkText;
          return newMessages;
        });
      }

    } catch (error) {
      console.error("Error sending message to Gemini:", error);
      setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].text = 'Sorry, I encountered an error. Please try again.';
          return newMessages;
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <>
      <button
        onClick={handleToggle}
        title="Open NexziChatbot"
        className="fixed bottom-6 right-6 w-14 h-14 bg-sky-600 text-white rounded-full shadow-lg hover:bg-sky-500 transition-all flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 z-50"
      >
        {isOpen ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        )}
      </button>
      
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-full max-w-sm h-full max-h-[60vh] bg-white rounded-lg shadow-2xl flex flex-col z-40 border border-gray-200">
          <header className="p-4 bg-gray-100 border-b border-gray-200 rounded-t-lg">
            <h3 className="font-bold text-gray-800">NexziChatbot</h3>
            <p className="text-xs text-gray-500">By Shashwat Ranjan Jha</p>
          </header>
          
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {messages.map((msg, index) => (
              <Message key={index} message={msg} />
            ))}
             {isLoading && messages[messages.length - 1]?.text === '' && (
              <div className="flex justify-start">
                  <div className="bg-gray-200 text-gray-800 rounded-lg px-3 py-2">
                      <div className="flex items-center space-x-1">
                          <span className="h-2 w-2 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                          <span className="h-2 w-2 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                          <span className="h-2 w-2 bg-gray-500 rounded-full animate-bounce"></span>
                      </div>
                  </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSend} className="p-3 border-t border-gray-200 bg-gray-50 rounded-b-lg">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a coding question..."
                className="flex-1 w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="p-2 bg-sky-600 text-white rounded-md hover:bg-sky-500 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.428A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                </svg>
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};

export default Chatbot;
