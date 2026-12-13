/**
 * A soft, asymmetric shoreline that joins two sections. `fill` is the colour
 * of the section it leads into. Decorative only.
 */
export function Wave({
  fill,
  flip = false,
  className = "",
}: {
  fill: string;
  flip?: boolean;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      className={`block h-[48px] w-full md:h-[90px] ${flip ? "-scale-x-100" : ""} ${className}`}
    >
      <path
        fill={fill}
        d="M0 120V64c118-28 236-46 380-38 176 10 272 58 448 62 168 4 290-40 412-58 74-11 140-8 200 2v88Z"
      />
    </svg>
  );
}

/** A single hand-drawn horizon line, used as a quiet flourish. */
export function Horizon({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 240 24" className={className} fill="none">
      <path
        d="M2 14c26-9 46-9 70-2s44 9 70 0 50-10 96 2"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
