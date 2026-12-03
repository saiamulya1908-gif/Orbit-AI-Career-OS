"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, MessageSquarePlus, Send, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageTransition } from "@/components/ui/motion-primitives";
import { useOrbit } from "@/components/providers/orbit-provider";
import { buildAgentContext } from "@/lib/ai/context-builder";
import { createClientId } from "@/lib/utils";
import { getCareerById } from "@/data/career-catalog";
import { ChatMessage } from "@/types/orbit";

const QUICK_PROMPTS = [
  "Analyze my biggest skill gaps right now",
  "Should I pick Intermediate MPC or Polytechnic in Telangana?",
  "Review my current project readiness and next build",
  "Generate my weekly progress check-in",
  "Give me honest resume and interview feedback",
];

export default function OrbitAiAgentPage() {
  const {
    state,
    appendChatMessages,
    createConversation,
    setActiveConversation,
  } = useOrbit();

  const [input, setInput] = React.useState("");
  const [sending, setSending] = React.useState(false);

  const activeConv =
    state.conversations.find((c) => c.id === state.activeConversationId) ??
    state.conversations[0];
  const activeCareer = getCareerById(state.profile.primaryCareerGoalId);

  const sendMessage = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || sending || !activeConv) return;

    const userMsg: ChatMessage = {
      id: createClientId("u"),
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    appendChatMessages(activeConv.id, [userMsg]);
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: activeConv.messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          context: buildAgentContext(state),
        }),
      });

      const data = await res.json();
      const assistantMsg: ChatMessage = {
        id: createClientId("a"),
        role: "assistant",
        content:
          data.reply ??
          data.error ??
          "Unable to reach ORBIT intelligence right now. Please try again.",
        createdAt: new Date().toISOString(),
        provider: data.provider ?? "fallback",
        structuredCard: data.structuredCard,
      };
      appendChatMessages(activeConv.id, [assistantMsg]);
    } catch {
      appendChatMessages(activeConv.id, [
        {
          id: createClientId("err"),
          role: "assistant",
          content:
            "A temporary network error occurred while reaching ORBIT AI. Your workspace context remains safe.",
          createdAt: new Date().toISOString(),
          provider: "fallback",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <PageTransition className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono-num text-xs uppercase tracking-[0.14em] text-[#A99B83]">
            Personal Career Intelligence · Server-Side Gemini + Transparent Fallback
          </span>
          <h1 className="mt-1 font-heading text-2xl font-semibold sm:text-3xl">
            ORBIT AI Personal Agent
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="darkMuted">{state.profile.currentClassOrDegree}</Badge>
          <Badge variant="bronze">Goal: {activeCareer.title}</Badge>
          <Badge variant="sage">{state.profile.weeklyStudyHours}h/wk Context</Badge>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Conversation History Sidebar */}
        <Card tone="charcoal" className="lg:col-span-3 p-4 space-y-3 h-fit">
          <Button
            variant="primary"
            size="sm"
            className="w-full"
            onClick={() => createConversation(`Session ${state.conversations.length + 1}`)}
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            New Conversation
          </Button>

          <div className="space-y-1.5">
            <div className="px-1 text-[11px] font-mono-num uppercase tracking-wider text-[#85837E]">
              History
            </div>
            {state.conversations.map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => setActiveConversation(conv.id)}
                className={`w-full rounded-lg px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                  conv.id === activeConv?.id
                    ? "bg-[#2B2B2B] text-[#F5F4F0] font-medium"
                    : "text-[#B8B6B0] hover:bg-white/5"
                }`}
              >
                <div className="truncate">{conv.title}</div>
                <div className="mt-0.5 font-mono-num text-[10px] text-[#85837E]">
                  {conv.messages.length} messages
                </div>
              </button>
            ))}
          </div>
        </Card>

        {/* Main Chat Surface */}
        <Card tone="charcoal" className="lg:col-span-9 flex flex-col min-h-[600px]">
          <div className="border-b border-white/10 p-4 flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendMessage(qp)}
                className="rounded-full border border-white/12 bg-[#101010] px-3 py-1 text-[11px] text-[#B8B6B0] hover:border-[#A99B83] hover:text-[#F5F4F0] transition-colors cursor-pointer"
              >
                {qp}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {activeConv?.messages.length === 0 && (
              <div className="rounded-xl border border-white/10 bg-[#101010] p-6 text-center">
                <Sparkles className="mx-auto h-5 w-5 text-[#A99B83]" />
                <h2 className="mt-3 font-heading text-base font-semibold">
                  Context Linked for {state.profile.fullName}
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-xs text-[#85837E]">
                  Ask anything about career roadmaps, Telangana education choices, skill gaps, projects, resume clarity, or weekly planning.
                </p>
              </div>
            )}

            {activeConv?.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl p-4 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#F5F4F0] text-[#171717]"
                      : "border border-white/12 bg-[#101010] text-[#F5F4F0]"
                  }`}
                >
                  {msg.role === "assistant" && (
                    <div className="mb-2 flex items-center justify-between gap-4 text-[11px]">
                      <span className="font-mono-num text-[#A99B83]">
                        ORBIT AI MENTOR
                      </span>
                      <Badge variant="darkMuted">
                        {msg.provider === "gemini"
                          ? "Gemini API"
                          : "Context Fallback"}
                      </Badge>
                    </div>
                  )}

                  <div className="whitespace-pre-line">{msg.content}</div>

                  {msg.structuredCard && (
                    <div className="mt-4 rounded-xl border border-white/10 bg-[#191919] p-3.5 text-xs">
                      <div className="font-heading font-semibold text-[#F5F4F0]">
                        {msg.structuredCard.title}
                      </div>
                      <ul className="mt-2 space-y-1 text-[#B8B6B0]">
                        {msg.structuredCard.bullets.map((b) => (
                          <li key={b}>• {b}</li>
                        ))}
                      </ul>
                      {msg.structuredCard.recommendedAction && (
                        <Link
                          href={msg.structuredCard.recommendedAction.href}
                          className="mt-3 inline-flex items-center gap-1 font-medium text-[#A99B83] hover:underline"
                        >
                          {msg.structuredCard.recommendedAction.label}
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {sending && (
              <div className="rounded-2xl border border-white/10 bg-[#101010] p-4 text-xs text-[#85837E] max-w-xs">
                Synthesizing response against your Career OS context...
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="border-t border-white/10 p-4 flex gap-2.5"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask ORBIT AI about your roadmap, Telangana pathways, projects, or interviews..."
            />
            <Button type="submit" disabled={sending || !input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </Card>
      </div>
    </PageTransition>
  );
}
