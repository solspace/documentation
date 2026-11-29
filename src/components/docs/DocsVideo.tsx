import Player, { type ReactPlayerProps } from 'react-player';

type DocsVideoProps = Omit<ReactPlayerProps, 'playing' | 'loop' | 'controls' | 'muted' | 'playsinline'>;

export default function DocsVideo(props: DocsVideoProps) {
  return <Player {...props} playing loop muted playsinline controls={false} />;
}
