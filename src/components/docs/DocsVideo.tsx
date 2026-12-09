import clsx from 'clsx';
import { useEffect, useState } from 'react';
import Player, { type ReactPlayerProps } from 'react-player';
import styles from '../utils/MediaFrame.module.css';

type DocsVideoProps = Omit<ReactPlayerProps, 'playing' | 'loop' | 'controls' | 'muted' | 'playsinline'> & {
  framed?: boolean;
};

export default function DocsVideo({ className, framed, ...props }: DocsVideoProps) {
  const [motionAllowed, setMotionAllowed] = useState(false);

  useEffect(() => {
    if (!framed) return;

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setMotionAllowed(!preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, [framed]);

  return (
    <Player
      {...props}
      className={clsx('docs-video', framed && styles.frame, className)}
      playing={!framed || motionAllowed}
      loop
      muted
      playsinline
      controls={false}
    />
  );
}
