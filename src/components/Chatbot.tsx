import { useState, useEffect, useRef } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface Message {
    role: "user" | "bot";
    content: string;
}

export default function Chatbot() {
    const [useRag, setUseRag] = useState(false);
    const [messages, setMessages] = useState<Message[]>(() => {
        const saved = localStorage.getItem("chat_messages");
        return saved ? JSON.parse(saved) : [
            {
                role: "bot",
                content: "Hi! I'm your chatbot. How can I help you today?",
            },
        ]
    });
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);

    const endpoint  = useRag ? "http://localhost:8000/ask" : "http://localhost:8000/ask-llm";

    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        localStorage.setItem("chat_messages", JSON.stringify(messages));
    }, [messages]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, [messages]);

    const sendMessage = async () => {
        if (!input.trim()) return;

        const userMessage: Message = { role: "user", content: input };
        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setLoading(true);

        // Mock bot response (replace with real API call later)
        const res = await fetch(endpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question: input
            })
        });

        const data = await res.json();
        console.log(data);

        setTimeout(() => {
            const botMessage: Message = {
                role: "bot",
                content: `[${useRag ? "RAG" : "LLM"}]: ${data.answer}`,
            };
            setMessages((prev) => [...prev, botMessage]);
            setLoading(false);
        }, 800);
    };

    const clearChat = () => {
        localStorage.removeItem("chat_messages");
        setMessages([
            {
                role: "bot",
                content: "Hi! I'm your chatbot. How can I help you today?",
            },
        ]);
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <Card className="w-full max-w-xl shadow-lg rounded-2xl">
                <CardContent className="flex flex-col h-125 p-4">
                    <h1 className="text-xl font-semibold mb-4 text-center">
                        Chatbot - Graph Theory
                    </h1>
                    <div className="flex items-center justify-center gap-3 mb-2">
                        <Label>LLM</Label>

                        <Switch
                            checked={useRag}
                            onCheckedChange={setUseRag}
                        />

                        <Label>LLM + RAG</Label>
                    </div>

                    <div className="text-xs text-center text-gray-500 mb-2">
                        Mode: {useRag ? "LLM + RAG" : "LLM Only"}
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-2 mb-4">
                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                className={`max-w-[80%] p-2 rounded-xl text-sm whitespace-pre-wrap ${
                                    msg.role === "user"
                                        ? "ml-auto bg-blue-500 text-white"
                                        : "mr-auto bg-gray-200 text-gray-800"
                                }`}
                            >
                                {msg.content}
                            </div>
                        ))}
                        {loading && (
                            <div className="mr-auto bg-gray-200 text-gray-800 p-2 rounded-xl text-sm">
                                Typing...
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    <div className="flex gap-2">
                        <Input
                            placeholder="Type a message..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) =>
                                e.key === "Enter" && sendMessage()
                            }
                        />
                        <Button onClick={sendMessage} disabled={loading}>
                            Send
                        </Button>
                        <Button variant="outline" onClick={clearChat}>
                            Clear
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
