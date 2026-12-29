'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/utils/cn';

type Mode = 'edit' | 'view';

interface Props {
  mode?: Mode;
  title?: string;
  mutater?: (value: string) => void | Promise<void>;
  className?: string;
}

function DocumentTitle({
  mode = 'edit',
  mutater,
  title = 'Untitled Document',
  className,
}: Props) {
  const measureRef = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState(96);

  useEffect(() => {
    if (measureRef.current) {
      setWidth(Math.min(240, Math.max(80, measureRef.current.scrollWidth)));
    }
  }, [title]);

  return (
    <div className="relative max-w-60">
      <span
        ref={measureRef}
        className="invisible absolute whitespace-pre px-2 text-[13px] font-medium"
        aria-hidden="true"
      >
        {title || ' '}
      </span>
      <input
        type="text"
        value={title}
        disabled={mode === 'view'}
        aria-label="Document name"
        spellCheck={false}
        autoComplete="off"
        style={{ width }}
        className={cn(
          'block rounded-md border border-transparent bg-transparent px-2 py-1 text-[13px] font-medium outline-none hover:border-[var(--gem-sys-color--outline-variant)] focus:border-[var(--gem-sys-color--primary)] disabled:opacity-70',
          className
        )}
        onChange={(e) => mutater?.(e.target.value)}
      />
    </div>
  );
}

export default DocumentTitle;
