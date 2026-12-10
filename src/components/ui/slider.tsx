"use client";
import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

export const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SliderPrimitive.Root
    ref={ref}
    className={cn("relative flex w-full touch-none select-none items-center py-3", className)}
    {...props}
  >
    <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-[#bfe0d5]">
      <SliderPrimitive.Range className="absolute h-full rounded-full bg-accent" />
    </SliderPrimitive.Track>
    <SliderPrimitive.Thumb className="block h-6 w-6 cursor-grab rounded-full border-[3px] border-accent bg-paper shadow-[0_2px_6px_rgba(16,43,63,0.25)] transition-transform hover:scale-110 active:cursor-grabbing focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/30" />
  </SliderPrimitive.Root>
));
Slider.displayName = "Slider";
