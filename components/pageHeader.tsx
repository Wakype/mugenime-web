import type { ReactNode } from "react";

interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  /** Kontrol di kanan judul, misalnya pilihan urutan. */
  children?: ReactNode;
}

export default function PageHeader({ title, description, children }: Readonly<PageHeaderProps>) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 pt-6 pb-6 lg:pt-10 lg:pb-8">
      <div className="min-w-0">
        <h1 className="heading text-[2rem] font-black lg:text-5xl">{title}</h1>
        {description ? (
          <p className="text-muted-foreground mt-2 max-w-[62ch] text-base lg:text-lg">{description}</p>
        ) : null}
      </div>
      {children}
    </header>
  );
}
