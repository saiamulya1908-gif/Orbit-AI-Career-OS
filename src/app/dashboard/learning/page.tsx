"use client";

import * as React from "react";
import { Bookmark, BookOpen, ExternalLink, Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { PageTransition } from "@/components/ui/motion-primitives";
import { useOrbit } from "@/components/providers/orbit-provider";
import { LEARNING_RESOURCES } from "@/data/demo-student";

export default function LearningHubPage() {
  const {
    state,
    toggleSavedResource,
    addStudyNote,
    deleteStudyNote,
  } = useOrbit();

  const [filterType, setFilterType] = React.useState<"All" | "Course" | "Challenge" | "Documentation" | "Saved">("All");
  const [noteTitle, setNoteTitle] = React.useState("");
  const [noteTopic, setNoteTopic] = React.useState("");
  const [noteContent, setNoteContent] = React.useState("");

  const resources = LEARNING_RESOURCES.filter((res) => {
    if (filterType === "Saved") return state.savedResourceIds.includes(res.id);
    if (filterType === "All") return true;
    return res.type === filterType;
  });

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    addStudyNote({
      title: noteTitle.trim(),
      topic: noteTopic.trim() || "General Study",
      content: noteContent.trim(),
    });
    setNoteTitle("");
    setNoteTopic("");
    setNoteContent("");
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono-num text-xs uppercase tracking-[0.14em] text-[#A99B83]">
            Courses, Coding Challenges &amp; Personal Notes
          </span>
          <h1 className="mt-1 font-heading text-2xl font-semibold sm:text-3xl">
            Learning Hub
          </h1>
          <p className="mt-1 text-sm text-[#B8B6B0]">
            Curated open-access learning materials, practical challenges, saved bookmarks, and reflection notes.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["All", "Course", "Challenge", "Documentation", "Saved"] as const).map(
            (tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterType(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-ui cursor-pointer transition-colors ${
                  filterType === tab
                    ? "bg-[#F5F4F0] text-[#171717] font-medium"
                    : "bg-[#191919] text-[#B8B6B0] border border-white/10 hover:text-[#F5F4F0]"
                }`}
              >
                {tab}
              </button>
            )
          )}
        </div>
      </div>

      {/* Curated Resources Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {resources.map((res) => {
          const saved = state.savedResourceIds.includes(res.id);
          return (
            <Card key={res.id} tone="charcoal" interactive className="flex flex-col justify-between">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant={res.type === "Challenge" ? "bronze" : "darkMuted"}>
                    {res.type}
                  </Badge>
                  <button
                    type="button"
                    aria-label={`Bookmark ${res.title}`}
                    onClick={() => toggleSavedResource(res.id)}
                    className={`rounded-md p-1.5 cursor-pointer ${
                      saved ? "text-[#A99B83]" : "text-[#85837E] hover:text-[#F5F4F0]"
                    }`}
                  >
                    <Bookmark className="h-4 w-4" fill={saved ? "currentColor" : "none"} />
                  </button>
                </div>
                <div>
                  <div className="text-[11px] text-[#85837E]">
                    {res.provider} · {res.level} · {res.duration}
                  </div>
                  <h2 className="mt-1 font-heading text-base font-semibold text-[#F5F4F0]">
                    {res.title}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#B8B6B0]">
                    {res.summary}
                  </p>
                </div>
                <div className="pt-2">
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F5F4F0] hover:text-[#A99B83]"
                  >
                    Open Resource <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Personal Study Notes */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card tone="ivory" className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-[#171717]">Capture Study Note</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveNote} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs text-[#62615D]">Title</label>
                <Input
                  surface="light"
                  required
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="e.g., How dot products measure similarity"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#62615D]">Topic</label>
                <Input
                  surface="light"
                  value={noteTopic}
                  onChange={(e) => setNoteTopic(e.target.value)}
                  placeholder="e.g., Linear Algebra"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#62615D]">Key Takeaways</label>
                <Textarea
                  surface="light"
                  required
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Summarize what clicked in your own words..."
                />
              </div>
              <Button type="submit" variant="dark" className="w-full">
                <Plus className="h-4 w-4" />
                Save Note
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card tone="charcoal" className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#A99B83]" />
              Saved Notes ({state.studyNotes.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {state.studyNotes.map((note) => (
              <div
                key={note.id}
                className="rounded-xl border border-white/10 bg-[#101010] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="darkMuted">{note.topic}</Badge>
                      <span className="font-mono-num text-[11px] text-[#85837E]">
                        {note.updatedAt}
                      </span>
                    </div>
                    <h3 className="mt-2 font-heading text-sm font-semibold">
                      {note.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete ${note.title}`}
                    onClick={() => deleteStudyNote(note.id)}
                    className="rounded-md p-1.5 text-[#85837E] hover:bg-white/5 hover:text-[#F5F4F0] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#B8B6B0]">
                  {note.content}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
