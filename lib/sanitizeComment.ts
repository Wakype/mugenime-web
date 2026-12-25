import sanitizeHtml from "sanitize-html";

// Class yang dihasilkan commentEditor. Dipakai bersama oleh editor dan filter:
// class di luar daftar ini dibuang, supaya komentar tidak bisa memakai utility
// Tailwind (mis. "fixed inset-0") untuk menutupi halaman.
export const COMMENT_CLASSES = {
  mention:
    "bg-primary/15 text-primary border border-primary/20 px-1.5 py-0.5 rounded-md font-bold mr-1 inline-block select-none pointer-events-none",
  spoiler: "spoiler-text",
  imageWrapper:
    "uc-image-wrapper relative inline-block group cursor-zoom-in my-1 align-top w-max max-w-full after:content-[attr(data-label)] after:absolute after:bottom-2 after:left-2 after:bg-black/80 after:text-white after:text-[10px] after:font-bold after:px-2 after:py-1 after:rounded after:pointer-events-none after:opacity-0 hover:after:opacity-100 after:transition-opacity",
  image:
    "uc-image max-h-[250px] w-auto rounded-lg object-contain transition-all duration-300 m-0 block",
};

const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "hr", "strong", "b", "em", "i", "u", "s", "mark", "a",
    "ul", "ol", "li", "blockquote", "code", "pre",
    "h1", "h2", "h3", "h4", "h5", "h6", "span", "img",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    img: ["src", "alt", "title"],
    span: ["data-mention", "data-spoiler", "data-label", "label"],
    mark: ["data-color", "style"],
    ol: ["start"],
  },
  allowedClasses: {
    span: [
      COMMENT_CLASSES.mention,
      COMMENT_CLASSES.spoiler,
      COMMENT_CLASSES.imageWrapper,
    ].flatMap((classes) => classes.split(" ")),
    img: COMMENT_CLASSES.image.split(" "),
  },
  allowedStyles: {
    mark: {
      "background-color": [
        /^#[0-9a-f]{3,8}$/i,
        /^rgba?\([\d\s.,%]+\)$/i,
        /^[a-z]+$/i,
      ],
      color: [/^inherit$/],
    },
  },
  allowedSchemes: ["http", "https", "mailto"],
  // Gambar yang diunggah disimpan sebagai base64 (data:).
  allowedSchemesByTag: { img: ["http", "https", "data"] },
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", {
      target: "_blank",
      rel: "noopener noreferrer nofollow",
    }),
    img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, alt: attribs.alt || "Gambar di komentar" } }),
  },
};

/**
 * Komentar ditulis langsung dari browser ke Supabase, jadi isinya tidak bisa
 * dipercaya. Panggil ini setiap kali HTML komentar dirender.
 */
export function sanitizeCommentHtml(html: string | null | undefined): string {
  return sanitizeHtml(html ?? "", OPTIONS);
}
