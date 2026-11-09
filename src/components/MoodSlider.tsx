"use client";

import * as SliderPrimitive from "@radix-ui/react-slider";
import { clsx } from "clsx";
import { forwardRef } from "react";

const MoodSlider = forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SliderPrimitive.Root
    ref={ref}
    className={clsx(
      "relative flex w-full touch-none select-none items-center",
      className,
    )}
    {...props}
  >
    <SliderPrimitive.Track className="relative h-3 w-full grow overflow-hidden rounded-full border border-white/75 bg-white/65 shadow-inner">
      <SliderPrimitive.Range className="absolute h-full bg-[linear-gradient(90deg,var(--rose),var(--coral))]" />
    </SliderPrimitive.Track>
    <SliderPrimitive.Thumb
      aria-label={props["aria-label"] ?? "Mức độ tâm trạng"}
      className="block h-7 w-7 cursor-grab rounded-full border-[3px] border-white bg-[radial-gradient(circle_at_35%_30%,#fff7f3,var(--coral))] shadow-[0_5px_14px_rgba(174,63,91,0.28)] ring-offset-[var(--cream)] transition-all hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)] focus-visible:ring-offset-2 active:cursor-grabbing active:scale-95 disabled:pointer-events-none disabled:opacity-50"
    />
  </SliderPrimitive.Root>
));
MoodSlider.displayName = SliderPrimitive.Root.displayName;

export { MoodSlider };
