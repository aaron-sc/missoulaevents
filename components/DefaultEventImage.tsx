import { categoryStyle } from "@/lib/eventDisplay";
import MountainSkyline from "./MountainSkyline";

/** Illustrated placeholder shown whenever an event has no photo (or its photo fails to load). */
export default function DefaultEventImage({
  categorySlug,
  className = "",
}: {
  categorySlug?: string | null;
  className?: string;
}) {
  const style = categoryStyle(categorySlug);
  const Icon = style.icon;

  return (
    <div
      className={`overflow-hidden ${className}`}
      style={{ backgroundColor: `${style.hex}17` }}
    >
      <MountainSkyline
        className="absolute bottom-0 left-0 h-2/3 w-full"
        fill={`${style.hex}30`}
      />
      <div className="absolute inset-0 grid place-items-center">
        <Icon size={26} style={{ color: style.hex }} strokeWidth={1.5} />
      </div>
    </div>
  );
}
