import React from 'react';
import { VideoHistoryView } from '@/components/video/VideoHistoryView';

export function VideoHistoryPage({ role = 'admin' }) {
  return <VideoHistoryView role={role} />;
}
