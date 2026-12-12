'use client';

import { useRef, useState } from 'react';

// The film with a real play button over its poster. Native controls appear only once it plays,
// so the poster stays clean and the one thing to press is obvious.
export function DemoVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  const play = () => {
    setStarted(true);
    void video.current?.play();
  };

  return (
    <div className='relative'>
      {/* preload="none": the film is about 4 MB, so nothing loads until someone presses play */}
      <video
        ref={video}
        className='aspect-video w-full rounded-xl border border-line bg-white shadow-xl shadow-black/10'
        src='/ocularis.mp4'
        poster='/ocularis-poster.jpg'
        controls={started}
        playsInline
        preload='none'
        onPlay={() => setStarted(true)}
      >
        <track kind='captions' src='/ocularis.vtt' srcLang='en' label='English' />
      </video>
      {!started && (
        <button
          type='button'
          onClick={play}
          aria-label='Play the two-minute demo'
          className='group absolute inset-0 flex items-center justify-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand'
        >
          <span className='flex items-center gap-3 rounded-full bg-fg py-3 pr-6 pl-3 text-white shadow-2xl shadow-black/30 ring-8 ring-white/70 transition group-hover:scale-105 group-active:scale-100'>
            <span className='flex size-11 items-center justify-center rounded-full bg-white text-fg'>
              <svg width='16' height='18' viewBox='0 0 16 18' aria-hidden='true'>
                <path d='M2 1.5v15L15 9z' fill='currentColor' />
              </svg>
            </span>
            <span className='text-[15px] font-medium'>
              Watch the demo <span className='font-mono text-xs text-white/60'>2:00</span>
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
