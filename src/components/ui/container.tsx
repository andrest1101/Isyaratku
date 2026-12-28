import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/utils";

type ContainerTag = "div" | "section" | "main" | "article" | "header" | "footer" | "nav";

interface ContainerProps extends ComponentPropsWithoutRef<"div"> {
  as?: ContainerTag;
}

export function Container({ as: Tag = "div", className, ...props }: ContainerProps) {
  return <Tag className={cn("mx-auto w-full max-w-7xl px-gutter md:px-8", className)} {...props} />;
}
