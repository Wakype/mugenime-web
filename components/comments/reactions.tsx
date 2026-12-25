"use client";

import { useAuth } from "@/context/auth-context";
import type { PageReaction } from "@/services/comment-service";

const TYPES = [
  { type: "upvote", emoji: "👍", label: "Mantap" },
  { type: "funny", emoji: "😂", label: "Lucu" },
  { type: "love", emoji: "❤️", label: "Suka" },
  { type: "surprised", emoji: "😲", label: "Kaget" },
  { type: "angry", emoji: "😡", label: "Kesal" },
  { type: "sad", emoji: "😢", label: "Sedih" },
];

interface ReactionsProps {
  prompt: string;
  reactions: PageReaction[];
  onReact: (type: string) => void;
}

export default function Reactions({ prompt, reactions, onReact }: Readonly<ReactionsProps>) {
  const { user } = useAuth();
  const mine = user && reactions.find((reaction) => reaction.user_id === user.id)?.reaction_type;

  return (
    <div className="bg-card rounded-3xl p-4 sm:p-5">
      <h3 className="heading text-lg">{prompt}</h3>
      <p className="text-muted-foreground text-sm">
        {reactions.length > 0 ? `${reactions.length} orang sudah memberi reaksi` : "Jadilah yang pertama memberi reaksi"}
      </p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {TYPES.map(({ type, emoji, label }) => {
          const count = reactions.filter((reaction) => reaction.reaction_type === type).length;
          return (
            <button
              key={type}
              type="button"
              aria-pressed={mine === type}
              onClick={() => onReact(type)}
              className="group bg-background hover:bg-accent aria-pressed:bg-tint aria-pressed:text-primary aria-pressed:ring-link flex min-h-24 w-full flex-col items-center justify-center rounded-2xl py-2.5 transition-[background-color,transform] active:scale-95 aria-pressed:ring-2"
            >
              <span className="text-3xl leading-tight transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-110" aria-hidden>
                {emoji}
              </span>
              <span className="mt-1 font-bold tabular-nums">{count}</span>
              <span className="text-muted-foreground text-[0.8125rem] font-medium">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
