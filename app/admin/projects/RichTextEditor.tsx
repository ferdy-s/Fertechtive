
"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";

import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { LinkPlugin } from "@lexical/react/LexicalLinkPlugin";
import { ListPlugin } from "@lexical/react/LexicalListPlugin";
import { MarkdownShortcutPlugin } from "@lexical/react/LexicalMarkdownShortcutPlugin";
import { TRANSFORMERS } from "@lexical/markdown";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";

import {
  $createParagraphNode,
  $getRoot,
  $getSelection,
  $isRangeSelection,
  FORMAT_TEXT_COMMAND,
  EditorState,
  LexicalEditor,
} from "lexical";

import { HeadingNode, QuoteNode } from "@lexical/rich-text";
import {
  ListNode,
  ListItemNode,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
} from "@lexical/list";
import { CodeNode } from "@lexical/code";
import { LinkNode, TOGGLE_LINK_COMMAND } from "@lexical/link";
import { $generateHtmlFromNodes, $generateNodesFromDOM } from "@lexical/html";
import { $setBlocksType } from "@lexical/selection";

/* =======================================================
   Upload helper
   ======================================================= */

async function uploadImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Upload gambar gagal. Silakan coba kembali.");
  }

  const data = await response.json();

  if (!data.url || typeof data.url !== "string") {
    throw new Error("Server tidak mengembalikan URL gambar yang valid.");
  }

  return data.url;
}

/* =======================================================
   Placeholder
   ======================================================= */

function Placeholder() {
  return (
    <div className="pointer-events-none select-none text-muted-foreground">
      Tulis konten di sini...
    </div>
  );
}

/* =======================================================
   Toolbar
   ======================================================= */

function Toolbar({ editor }: { editor: LexicalEditor }) {
  const [uploading, setUploading] = useState(false);

  const buttonClass =
    "rounded-md px-2 py-1.5 text-xs font-medium transition-colors hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50";

  const promptLink = () => {
    const href = prompt("Masukkan URL");

    if (href === null) return;

    const trimmedUrl = href.trim();

    if (
      trimmedUrl &&
      !/^https?:\/\//i.test(trimmedUrl) &&
      !trimmedUrl.startsWith("/") &&
      !trimmedUrl.startsWith("#") &&
      !trimmedUrl.startsWith("mailto:")
    ) {
      alert("Masukkan URL yang valid.");
      return;
    }

    editor.dispatchCommand(
      TOGGLE_LINK_COMMAND,
      trimmedUrl || null,
    );
  };

  const setHeading = (tag: "paragraph" | "h1" | "h2" | "h3") => {
    editor.update(() => {
      const selection = $getSelection();

      if (!$isRangeSelection(selection)) return;

      if (tag === "paragraph") {
        $setBlocksType(selection, () => $createParagraphNode());
      } else {
        $setBlocksType(selection, () => new HeadingNode(tag));
      }
    });
  };

  const insertImage = () => {
    const input = document.createElement("input");

    input.type = "file";
    input.accept = "image/jpeg,image/png,image/webp";

    input.onchange = async () => {
      const file = input.files?.[0];

      if (!file) return;

      if (file.size > 5 * 1024 * 1024) {
        alert("Ukuran gambar maksimal 5 MB.");
        return;
      }

      setUploading(true);

      try {
        const imageUrl = await uploadImage(file);

        editor.update(() => {
          const paragraph = $createParagraphNode();
          const dom = new DOMParser().parseFromString(
            `<p><img src="${imageUrl}" alt="${file.name.replace(/[&<>"']/g, "")}" /></p>`,
            "text/html",
          );

          const nodes = $generateNodesFromDOM(editor, dom);

          nodes.forEach((node) => {
            paragraph.append(node);
          });

          $getRoot().append(paragraph);
        });
      } catch (error) {
        console.error("Image upload error:", error);
        alert(
          error instanceof Error
            ? error.message
            : "Gagal mengunggah gambar.",
        );
      } finally {
        setUploading(false);
      }
    };

    input.click();
  };

  return (
    <div className="flex flex-wrap items-center gap-1 rounded-lg border bg-muted/30 p-1">
      <button
        type="button"
        className={buttonClass}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "bold")}
        title="Bold"
      >
        <strong>B</strong>
      </button>

      <button
        type="button"
        className={`${buttonClass} italic`}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "italic")}
        title="Italic"
      >
        I
      </button>

      <button
        type="button"
        className={buttonClass}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "code")}
        title="Code"
      >
        Code
      </button>

      <button
        type="button"
        className={buttonClass}
        onClick={promptLink}
        title="Insert link"
      >
        Link
      </button>

      <div className="mx-1 h-5 w-px bg-border" />

      {(["paragraph", "h1", "h2", "h3"] as const).map((tag) => (
        <button
          key={tag}
          type="button"
          className={buttonClass}
          onClick={() => setHeading(tag)}
        >
          {tag === "paragraph" ? "P" : tag.toUpperCase()}
        </button>
      ))}

      <div className="mx-1 h-5 w-px bg-border" />

      <button
        type="button"
        className={buttonClass}
        onClick={() =>
          editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined)
        }
      >
        • List
      </button>

      <button
        type="button"
        className={buttonClass}
        onClick={() =>
          editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined)
        }
      >
        1. List
      </button>

      <button
        type="button"
        className={buttonClass}
        onClick={() =>
          editor.update(() => {
            const selection = $getSelection();

            if ($isRangeSelection(selection)) {
              $setBlocksType(selection, () => new QuoteNode());
            }
          })
        }
      >
        Quote
      </button>

      <div className="mx-1 h-5 w-px bg-border" />

      <button
        type="button"
        className={buttonClass}
        onClick={insertImage}
        disabled={uploading}
      >
        {uploading ? "Uploading..." : "Image"}
      </button>
    </div>
  );
}

/* =======================================================
   Main Component
   ======================================================= */

export default function RichTextEditor({
  name,
  label = "Content",
  initialHTML = "",
}: {
  name: string;
  label?: string;
  initialHTML?: string;
}) {
  const id = useId();
  const hiddenRef = useRef<HTMLTextAreaElement | null>(null);

  const initialConfig = {
    namespace: "RichTextEditor",
    editable: true,
    onError(error: Error) {
      console.error("Lexical editor error:", error);
    },
    theme: {
      paragraph: "mb-2",
      quote: "border-l-4 border-border pl-3 italic text-muted-foreground",
      heading: {
        h1: "mb-2 mt-4 text-2xl font-bold",
        h2: "mb-2 mt-4 text-xl font-semibold",
        h3: "mb-2 mt-3 text-lg font-semibold",
      },
      code: "rounded bg-muted px-1 py-0.5 font-mono",
      list: {
        ul: "ml-6 list-disc",
        ol: "ml-6 list-decimal",
        listitem: "my-1",
      },
      link: "text-primary underline underline-offset-4",
    },
    nodes: [
      HeadingNode,
      QuoteNode,
      ListNode,
      ListItemNode,
      CodeNode,
      LinkNode,
    ],
  };

const handleChange = useCallback(
  (editorState: EditorState, editor: LexicalEditor) => {
    editorState.read(() => {
      const html = $generateHtmlFromNodes(editor);

      if (hiddenRef.current) {
        hiddenRef.current.value = html;
      }
    });
  },
  [],
);

  return (
    <div className="grid gap-2 text-sm">
      <label className="font-medium text-foreground">{label}</label>

      <LexicalComposer initialConfig={initialConfig}>
        <EditorShell
  id={id}
  initialHTML={initialHTML}
  onChange={handleChange}
/>
      </LexicalComposer>

      <textarea
        name={name}
        ref={hiddenRef}
        defaultValue={initialHTML}
        className="hidden"
        readOnly
        aria-hidden="true"
      />
    </div>
  );
}

/* =======================================================
   Editor Shell
   ======================================================= */

function EditorShell({
  id,
  initialHTML,
  onChange,
}: {
  id: string;
  initialHTML: string;
  onChange: (editorState: EditorState, editor: LexicalEditor) => void;
}) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    editor.update(() => {
      const root = $getRoot();
      root.clear();

      if (!initialHTML) {
        root.append($createParagraphNode());
        return;
      }

      const dom = new DOMParser().parseFromString(
        initialHTML,
        "text/html",
      );

      const nodes = $generateNodesFromDOM(editor, dom);

      if (nodes.length > 0) {
        nodes.forEach((node) => root.append(node));
      } else {
        root.append($createParagraphNode());
      }
    });
  }, [editor, initialHTML]);

  return (
    <div className="grid gap-2">
      <Toolbar editor={editor} />

      <div className="relative rounded-lg border bg-background text-foreground">
        <RichTextPlugin
          contentEditable={
            <ContentEditable
              id={id}
              className="prose min-h-[12rem] max-w-none px-3 py-3 text-foreground outline-none dark:prose-invert"
            />
          }
          placeholder={<Placeholder />}
          ErrorBoundary={() => (
            <div className="p-3 text-xs text-destructive">
              Terjadi kesalahan pada editor.
            </div>
          )}
        />

        <HistoryPlugin />
        <ListPlugin />
        <LinkPlugin />
        <MarkdownShortcutPlugin transformers={TRANSFORMERS} />
        <OnChangePlugin onChange={onChange} />
      </div>
    </div>
  );
}
