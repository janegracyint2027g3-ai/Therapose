import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { DEMO_VIDEO_SUBMISSIONS } from '@/services/demoVideos';
import {
  VIDEO_PROCESSING_STATES,
  submitVideoForAnalysis,
} from '@/services/videoAnalysisService';

const VideoContext = createContext(null);
const STORAGE_KEY = 'therapose_demo_videos_v1';

export function VideoProvider({ children }) {
  const [videos, setVideos] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to demo data
    }
    return DEMO_VIDEO_SUBMISSIONS;
  });

  // Keep live browser object URLs in memory only (blob URLs cannot be serialized across reloads)
  const [runtimeVideoUrls, setRuntimeVideoUrls] = useState({});

  useEffect(() => {
    try {
      const serializable = videos.map(({ videoUrl, ...rest }) => ({
        ...rest,
        videoUrl: null,
      }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }, [videos]);

  const updateVideo = useCallback((id, patch) => {
    setVideos((prev) => prev.map((v) => (v.id === id ? { ...v, ...patch } : v)));
  }, []);

  const getVideoById = useCallback(
    (id) => {
      const found = videos.find((v) => v.id === id);
      if (!found) return null;
      return {
        ...found,
        videoUrl: runtimeVideoUrls[id] || found.videoUrl || null,
      };
    },
    [videos, runtimeVideoUrls]
  );

  const createAndAnalyzeVideo = useCallback(
    async ({
      file,
      videoUrl,
      thumbnailUrl,
      fileName,
      fileSize,
      duration,
      source,
      patientId,
      patientName,
      submittedByRole,
      exerciseName,
      exerciseCategory,
      bodyArea,
      notes,
    }) => {
      const id = `VID-${Math.floor(400 + Math.random() * 599)}`;

      if (videoUrl) {
        setRuntimeVideoUrls((prev) => ({ ...prev, [id]: videoUrl }));
      }

      const newRecord = {
        id,
        patientId,
        patientName,
        submittedByRole,
        source,
        exerciseName,
        exerciseCategory: exerciseCategory || 'General Mobility',
        bodyArea,
        fileName,
        fileSize: fileSize || 0,
        duration: duration ?? 0,
        submittedAt: new Date().toISOString(),
        notes: notes || '',
        processingStatus: VIDEO_PROCESSING_STATES.UPLOADED,
        postureStatus: null,
        thumbnailUrl: thumbnailUrl || null,
        videoUrl: null,
        results: null,
        failureReason: null,
      };

      setVideos((prev) => [newRecord, ...prev]);

      // Run simulated async analysis lifecycle
      submitVideoForAnalysis(
        { file, exerciseName, bodyArea, notes, patientId },
        {
          onStageChange: (stage) => {
            updateVideo(id, { processingStatus: stage });
          },
        }
      )
        .then((outcome) => {
          updateVideo(id, {
            processingStatus: outcome.status,
            postureStatus: outcome.results?.postureStatus || null,
            results: outcome.results || null,
            failureReason: null,
          });
        })
        .catch(() => {
          updateVideo(id, {
            processingStatus: VIDEO_PROCESSING_STATES.FAILED,
            failureReason: 'Demo analysis failed unexpectedly. Please retry.',
          });
        });

      return id;
    },
    [updateVideo]
  );

  const runAnalysisForExisting = useCallback(
    async (id) => {
      const target = videos.find((v) => v.id === id);
      if (!target) return;

      updateVideo(id, {
        processingStatus: VIDEO_PROCESSING_STATES.PROCESSING,
        failureReason: null,
      });

      const outcome = await submitVideoForAnalysis(
        {
          file: null,
          exerciseName: target.exerciseName,
          bodyArea: target.bodyArea,
          notes: target.notes,
          patientId: target.patientId,
        },
        {
          onStageChange: (stage) => {
            if (stage === VIDEO_PROCESSING_STATES.PROCESSING) {
              updateVideo(id, { processingStatus: stage });
            }
          },
        }
      );

      updateVideo(id, {
        processingStatus: outcome.status,
        postureStatus: outcome.results?.postureStatus || null,
        results: outcome.results || null,
        failureReason: null,
      });
    },
    [videos, updateVideo]
  );

  const enrichedVideos = videos.map((v) => ({
    ...v,
    videoUrl: runtimeVideoUrls[v.id] || v.videoUrl || null,
  }));

  return (
    <VideoContext.Provider
      value={{
        videos: enrichedVideos,
        getVideoById,
        createAndAnalyzeVideo,
        runAnalysisForExisting,
        updateVideo,
      }}
    >
      {children}
    </VideoContext.Provider>
  );
}

export function useVideos() {
  const ctx = useContext(VideoContext);
  if (!ctx) throw new Error('useVideos must be used within a VideoProvider');
  return ctx;
}
