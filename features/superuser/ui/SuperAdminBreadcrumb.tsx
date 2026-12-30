import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { getServerDictionary } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Fragment } from "react";

export interface SuperAdminBreadcrumbItem {
  label: string;
  href?: string;
}

interface SuperAdminBreadcrumbProps {
  items: SuperAdminBreadcrumbItem[];
  className?: string;
}

/**
 * Trilha de navegação exibida apenas no mobile (abaixo de lg), onde a sidebar
 * não existe. Permite voltar rapidamente para a Visão Geral e subpáginas.
 */
export async function SuperAdminBreadcrumb({ items, className }: SuperAdminBreadcrumbProps) {
  const t = await getServerDictionary();

  return (
    <Breadcrumb
      aria-label={t.superuser.breadcrumbAria}
      className={cn("min-w-0 lg:hidden", className)}
    >
      <BreadcrumbList className="flex-nowrap gap-0.5 text-sm sm:gap-1">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <Fragment key={`${item.href ?? item.label}-${index}`}>
              <BreadcrumbItem className="min-w-0">
                {isLast || !item.href ? (
                  <BreadcrumbPage className="truncate px-1 font-medium">
                    {item.label}
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-11 min-w-0 max-w-[11rem] items-center rounded-full px-1 text-muted-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {!isLast ? (
                <BreadcrumbSeparator className="shrink-0 text-muted-foreground/70" />
              ) : null}
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
