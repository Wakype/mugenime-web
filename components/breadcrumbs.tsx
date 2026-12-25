import Link from "next/link";
import { Fragment } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

/** Jejak ke halaman induk. Halaman yang sedang dibuka sudah tertulis di judulnya. */
export default function Breadcrumbs({
  items,
  className,
}: Readonly<{ items: { name: string; href: string }[]; className?: string }>) {
  return (
    <Breadcrumb className={className}>
      <BreadcrumbList className="justify-center lg:-ml-1 lg:justify-start">
        {items.map((item, index) => (
          <Fragment key={item.href}>
            {index > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={item.href} prefetch={false} className="inline-flex min-h-11 items-center px-1">
                  {item.name}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
