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
    <div className="bg-card rounded-3xl p-4">
      <h3 className="heading text-lg">{prompt}</h3>
      <div className="mt-2 grid grid-cols-6 gap-1 lg:grid-cols-3">
        {TYPES.map(({ type, emoji, label }) => {
          const count = reactions.filter((reaction) => reaction.reaction_type === type).length;
          return (
            <button
              key={type}
              type="button"
              aria-pressed={mine === type}
              onClick={() => onReact(type)}
              className="hover:bg-accent aria-pressed:bg-tint aria-pressed:text-primary flex min-h-20 w-full flex-col items-center justify-center rounded-2xl py-2 transition-[background-color,transform] active:scale-95"
            >
              <span className="text-2xl leading-tight" aria-hidden>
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
