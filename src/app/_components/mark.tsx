// The Ocularis mark: a Ocularis bead seen head on. Cobalt, white, light blue, then the black pupil.
export function Mark({
  size = 22,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 32 32'
      aria-hidden
      className={className}
    >
      <circle cx='16' cy='16' r='15.5' fill='#2463eb' />
      <circle cx='16' cy='16' r='10.5' fill='#ffffff' />
      <circle cx='16' cy='16' r='7' fill='#8ec5ff' />
      <circle cx='16' cy='16' r='4' fill='#0b1020' />
      <circle cx='14.6' cy='14.4' r='1.2' fill='#ffffff' opacity='0.9' />
    </svg>
  );
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Mark />
      <span className='text-[1.3rem] font-semibold leading-none tracking-[-0.03em]'>
        Ocularis
      </span>
    </span>
  );
}
