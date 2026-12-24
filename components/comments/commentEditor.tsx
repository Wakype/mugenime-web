"use client";

import { EditorContent, useEditor, useEditorState, type Content, type Editor } from "@tiptap/react";
import {
  Bold,
  EyeOff,
  Highlighter,
  ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Loader2,
  Send,
  Strikethrough,
  Underline as UnderlineIcon,
  type LucideIcon,
} from "lucide-react";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import { commentExtensions, mentionContent } from "@/components/comments/extensions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

interface CommentEditorProps {
  /** Kembalikan true kalau terkirim. Kalau gagal, tulisan tetap di editor. */
  onSubmit: (html: string) => Promise<boolean>;
  onCancel?: () => void;
  initialHtml?: string;
  replyTo?: string;
  submitLabel?: string;
}

export default function CommentEditor({
  onSubmit,
  onCancel,
  initialHtml = "",
  replyTo,
  submitLabel = "Kirim",
}: Readonly<CommentEditorProps>) {
  const [isSending, setIsSending] = useState(false);
  const content: Content = replyTo ? mentionContent(replyTo) : initialHtml;
  const editor = useEditor({
    immediatelyRender: false,
    autofocus: "end",
    extensions: commentExtensions,
    content,
    editorProps: {
      attributes: {
        "aria-label": replyTo ? `Balasan untuk ${replyTo}` : "Isi komentar",
        role: "textbox",
        "aria-multiline": "true",
        class:
          "comment-body custom-scrollbar min-h-24 max-h-[40dvh] overflow-y-auto px-4 py-3.5 text-base outline-none",
      },
    },
  });
  const isEmpty = useEditorState({
    editor,
    selector: ({ editor: current }) => !current || !hasContent(current),
  });

  if (!editor) return <div className="bg-card h-44 animate-pulse rounded-2xl" />;

  const submit = async () => {
    if (isSending || !hasContent(editor)) return;
    setIsSending(true);
    const sent = await onSubmit(editor.getHTML());
    setIsSending(false);
    if (sent && !editor.isDestroyed) editor.commands.clearContent();
  };

  return (
    <div
      className="bg-background focus-within:border-link overflow-hidden rounded-2xl border-2 transition-colors"
      onKeyDown={(event) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
          event.preventDefault();
          void submit();
        }
      }}
    >
      <EditorContent editor={editor} />
      <Toolbar editor={editor} />
      <div className="flex justify-end gap-2 px-3 pb-3">
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel} disabled={isSending}>
            Batal
          </Button>
        )}
        <Button type="button" onClick={submit} disabled={isSending || (isEmpty ?? true)}>
          {isSending ? <Loader2 className="animate-spin" /> : <Send />}
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}

/** Menyebut nama saja belum dianggap berisi. */
function hasContent(editor: Editor): boolean {
  if (editor.getText().trim()) return true;
  let hasImage = false;
  editor.state.doc.descendants((node) => {
    if (node.type.name === "image") hasImage = true;
  });
  return hasImage;
}

function Toolbar({ editor }: Readonly<{ editor: Editor }>) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [isLinkOpen, setIsLinkOpen] = useState(false);
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      underline: current.isActive("underline"),
      strike: current.isActive("strike"),
      highlight: current.isActive("highlight"),
      spoiler: current.isActive("spoiler"),
      bulletList: current.isActive("bulletList"),
      orderedList: current.isActive("orderedList"),
    }),
  });

  const insertImage = (src: string) => editor.chain().focus().setImage({ src }).run();
  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return void toast.error("Pilih berkas gambar.");
    if (file.size > MAX_IMAGE_BYTES) return void toast.error("Ukuran gambar maksimal 2 MB.");
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" && insertImage(reader.result);
    reader.readAsDataURL(file);
  };

  const chain = () => editor.chain().focus();
  const formats: { label: string; icon: LucideIcon; isActive: boolean; run: () => void }[] = [
    { label: "Tebal", icon: Bold, isActive: active.bold, run: () => chain().toggleBold().run() },
    { label: "Miring", icon: Italic, isActive: active.italic, run: () => chain().toggleItalic().run() },
    { label: "Spoiler", icon: EyeOff, isActive: active.spoiler, run: () => chain().toggleSpoiler().run() },
    { label: "Garis bawah", icon: UnderlineIcon, isActive: active.underline, run: () => chain().toggleUnderline().run() },
    { label: "Coret", icon: Strikethrough, isActive: active.strike, run: () => chain().toggleStrike().run() },
    { label: "Sorot", icon: Highlighter, isActive: active.highlight, run: () => chain().toggleHighlight().run() },
    { label: "Daftar", icon: List, isActive: active.bulletList, run: () => chain().toggleBulletList().run() },
    { label: "Daftar bernomor", icon: ListOrdered, isActive: active.orderedList, run: () => chain().toggleOrderedList().run() },
  ];
  const tool = "grid size-11 shrink-0 place-items-center rounded-xl transition-colors";

  return (
    <div role="toolbar" aria-label="Format tulisan" className="no-scrollbar flex overflow-x-auto px-2 py-1">
      {formats.map(({ label, icon: Icon, isActive, run }) => (
        <button
          key={label}
          type="button"
          aria-label={label}
          aria-pressed={isActive}
          title={label}
          // Fokus tetap di editor, jadi keyboard di layar tidak menutup.
          onMouseDown={(event) => event.preventDefault()}
          onClick={run}
          className={cn(
            tool,
            isActive ? "bg-tint text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground",
          )}
        >
          <Icon className="size-4.5" aria-hidden />
        </button>
      ))}
      <input ref={fileInput} type="file" accept="image/*" onChange={onFile} className="hidden" tabIndex={-1} />
      <button
        type="button"
        aria-label="Unggah gambar"
        title="Unggah gambar"
        onClick={() => fileInput.current?.click()}
        className={cn(tool, "text-muted-foreground hover:bg-accent hover:text-foreground")}
      >
        <ImageIcon className="size-4.5" aria-hidden />
      </button>
      <button
        type="button"
        aria-label="Gambar dari tautan"
        title="Gambar dari tautan"
        onClick={() => setIsLinkOpen(true)}
        className={cn(tool, "text-muted-foreground hover:bg-accent hover:text-foreground")}
      >
        <LinkIcon className="size-4.5" aria-hidden />
      </button>
      <ImageLinkDialog open={isLinkOpen} onOpenChange={setIsLinkOpen} onInsert={insertImage} />
    </div>
  );
}

function ImageLinkDialog({
  open,
  onOpenChange,
  onInsert,
}: Readonly<{ open: boolean; onOpenChange: (open: boolean) => void; onInsert: (src: string) => void }>) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Dialog dirender lewat portal, tapi event React tetap naik ke form induk.
    event.stopPropagation();
    const url = String(new FormData(event.currentTarget).get("url") ?? "").trim();
    if (!/^https?:\/\//i.test(url)) return void toast.error("Tautan harus diawali https://");
    onInsert(url);
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Gambar dari tautan</DialogTitle>
        <DialogDescription>Tempel alamat gambar atau GIF.</DialogDescription>
        <form onSubmit={submit} className="grid gap-4">
          <Input name="url" type="url" required aria-label="Alamat gambar" placeholder="https://contoh.com/gambar.jpg" />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit">Sisipkan</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
