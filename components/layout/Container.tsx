import { cn } from "@/lib/utils";
import React from "react";

interface ContainerProps {
  children: React.ReactNode;
  className?: string;
}

export default function Container({
  children,
  className,
}: ContainerProps) {
  return (
    <div
      className={cn(
        // "mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12",
        "max-w-[100vw] w-[calc(100vw-20px)] min-[570px]:w-[calc(100vw-100px)] md:w-[calc(100vw-100px)] lg:w-231 xl:w-280 my-0 mx-auto",
        className
      )}
    >
      {children}
    </div>
  );
}