import React from 'react';
import { useParams } from 'react-router-dom';
import { VideoResultsView } from '@/components/video/VideoResultsView';

export function VideoResultsPage({ role = 'patient' }) {
  const { videoId } = useParams();
  return <VideoResultsView videoId={videoId} role={role} />;
}
