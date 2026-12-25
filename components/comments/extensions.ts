import { Mark, mergeAttributes, Node, type Extensions } from "@tiptap/react";
import Highlight from "@tiptap/extension-highlight";
import ImageExtension from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import StarterKit from "@tiptap/starter-kit";
import { COMMENT_CLASSES } from "@/lib/sanitizeComment";

declare module "@tiptap/react" {
  interface Commands<ReturnType> {
    spoiler: { toggleSpoiler: () => ReturnType };
  }
}

/** Nama orang yang dibalas. Dihapus sekaligus dengan satu backspace. */
const MentionTag = Node.create({
  name: "mentionTag",
  group: "inline",
  inline: true,
  selectable: true,
  atom: true,
  addAttributes: () => ({ label: { default: "" } }),
  parseHTML: () => [
    {
      tag: "span[data-mention]",
      getAttrs: (dom) => ({ label: dom.getAttribute("data-label") }),
    },
  ],
  renderHTML: ({ HTMLAttributes }) => [
    "span",
    mergeAttributes(HTMLAttributes, {
      "data-mention": "true",
      class: COMMENT_CLASSES.mention,
      contenteditable: "false",
    }),
    HTMLAttributes.label,
  ],
});

const Spoiler = Mark.create({
  name: "spoiler",
  parseHTML: () => [{ tag: "span[data-spoiler]" }],
  renderHTML: ({ HTMLAttributes }) => [
    "span",
    mergeAttributes(HTMLAttributes, { "data-spoiler": "true", class: COMMENT_CLASSES.spoiler }),
    0,
  ],
  addCommands() {
    return {
      toggleSpoiler:
        () =>
        ({ commands }) =>
          commands.toggleMark(this.name),
    };
  },
  addKeyboardShortcuts() {
    return { "Mod-Shift-s": () => this.editor.commands.toggleSpoiler() };
  },
});

const CommentImage = ImageExtension.extend({
  renderHTML: ({ HTMLAttributes }) => [
    "span",
    { class: COMMENT_CLASSES.imageWrapper },
    ["img", mergeAttributes(HTMLAttributes, { class: COMMENT_CLASSES.image })],
  ],
});

/**
 * Tag, atribut, atau class baru di sini harus ikut didaftarkan di
 * lib/sanitizeComment.ts, kalau tidak akan dibuang saat ditampilkan.
 */
export const commentExtensions: Extensions = [
  StarterKit.configure({ code: false, codeBlock: false, underline: false }),
  Underline,
  Highlight.configure({ multicolor: true }),
  Spoiler,
  CommentImage.configure({ inline: true, allowBase64: true }),
  MentionTag,
  Placeholder.configure({ placeholder: "Tulis komentarmu…" }),
];

/** Isi awal balasan: menyebut nama orang yang dibalas. */
export const mentionContent = (name: string) => ({
  type: "doc",
  content: [
    {
      type: "paragraph",
      content: [
        { type: "mentionTag", attrs: { label: `@${name}` } },
        { type: "text", text: " " },
      ],
    },
  ],
});
