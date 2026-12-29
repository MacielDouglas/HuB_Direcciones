"use client";

import * as React from "react";

interface SlotProps extends React.ComponentProps<"button"> {
  asChild?: boolean;
  className?: string;
}

function Slot({ asChild = false, className, children, ...props }: SlotProps) {
  if (asChild) {
    const child = React.Children.only(children);
    if (!React.isValidElement(child)) {
      return null;
    }
    return React.cloneElement(child as React.ReactElement, {
      ...props,
    });
  }

  return (
    <button data-slot="slot" className={className} {...props}>
      {children}
    </button>
  );
}

export { Slot };
export type { SlotProps };
