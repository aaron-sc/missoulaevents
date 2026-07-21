type Props = {
  className?: string;
  fill?: string;
};

/** Stylized silhouette echoing Missoula's Sapphire & Rattlesnake ridgelines. */
export default function MountainSkyline({ className, fill = "currentColor" }: Props) {
  return (
    <svg
      viewBox="0 0 1440 160"
      preserveAspectRatio="none"
      className={className}
      fill={fill}
      aria-hidden="true"
    >
      <path d="M0 160V96l120-48 90 40 140-72 110 56 160-64 130 48 100-32 150 56 120-40 140 48 130-24 130 32 120-16V160Z" />
    </svg>
  );
}
