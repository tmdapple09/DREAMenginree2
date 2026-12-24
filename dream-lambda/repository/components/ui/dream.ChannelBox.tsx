import type { FeedPost } from '@/dreamr/feed/useLiveFeed';

export function ChannelBox({ channelName, post }: { channelName: string; post: FeedPost }) {
  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      <p style={{ fontSize: 13, color: '#fff', fontWeight: 700, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{channelName}</p>
      <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', margin: '2px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{post.content?.slice(0, 80)}</p>
    </div>
  );
}
