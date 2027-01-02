import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { saveVideoBlob, getVideoBlob, deleteVideoBlob } from '@/services/videoBlobStorage';

const ExerciseAssignmentContext = createContext(null);

const ASSIGNMENTS_STORAGE_KEY = 'therapose_exercise_assignments_v1';
const COMPLETIONS_STORAGE_KEY = 'therapose_exercise_completions_v1';

export const EXERCISE_VIDEO_CATEGORIES = [
  'Knee',
  'Shoulder',
  'Hip',
  'Upper Limb',
  'Lower Limb',
  'Spine & Lower Back',
  'Neuro Rehabilitation',
  'Balance & Gait',
  'General Mobility',
];

export const EXERCISE_FREQUENCIES = [
  'Daily',
  'Twice Daily',
  '3x Weekly',
  '5x Weekly',
  'Weekly',
  'As Prescribed',
];

const SEEDED_ASSIGNMENTS = [
  {
    id: 'ASG-1001',
    patientId: 'PT-2041',
    therapistId: 'PHY-101',
    therapistName: 'Dr. Meera Subramanian',
    videoAssetId: null,
    videoSource: 'demo',
    fileName: 'seated-knee-extension-guide.mp4',
    fileSize: 4820000,
    fileMimeType: 'video/mp4',
    videoDurationSeconds: 42,
    thumbnailUrl: null,
    exerciseName: 'Guided Seated Knee Extension',
    exerciseCategory: 'Knee',
    instructions:
      'Sit tall on a firm chair with back supported. Slowly straighten your right knee until level with your hip, hold for 3 seconds, and lower gently with control.',
    repetitions: '12 reps',
    sets: '3 sets',
    duration: '10 mins',
    frequency: 'Daily',
    therapistNotes:
      'Keep movements smooth and pain-free. Stop if sharp anterior knee discomfort exceeds 3/10.',
    assignedAt: '2026-12-29T09:15:00.000Z',
    updatedAt: '2026-12-29T09:15:00.000Z',
    viewedAt: '2026-12-30T08:10:00.000Z',
    viewCount: 3,
    status: 'completed',
  },
  {
    id: 'ASG-1002',
    patientId: 'PT-2041',
    therapistId: 'PHY-101',
    therapistName: 'Dr. Meera Subramanian',
    videoAssetId: null,
    videoSource: 'demo',
    fileName: 'supine-heel-slide-demo.mp4',
    fileSize: 3910000,
    fileMimeType: 'video/mp4',
    videoDurationSeconds: 36,
    thumbnailUrl: null,
    exerciseName: 'Gentle Supine Heel Slides',
    exerciseCategory: 'Knee',
    instructions:
      'Lie flat on your back with legs extended. Slowly slide your right heel toward your hip while bending the knee comfortably, hold 2 seconds, then slide back.',
    repetitions: '10 reps',
    sets: '2 sets',
    duration: '8 mins',
    frequency: 'Twice Daily',
    therapistNotes:
      'Ideal for morning stiffness. Use a towel under the heel for smoother gliding.',
    assignedAt: '2026-12-31T10:30:00.000Z',
    updatedAt: '2026-12-31T10:30:00.000Z',
    viewedAt: null,
    viewCount: 0,
    status: 'assigned',
  },
  {
    id: 'ASG-1003',
    patientId: 'PT-2042',
    therapistId: 'PHY-101',
    therapistName: 'Dr. Meera Subramanian',
    videoAssetId: null,
    videoSource: 'demo',
    fileName: 'acl-mini-squat-progression.mp4',
    fileSize: 5140000,
    fileMimeType: 'video/mp4',
    videoDurationSeconds: 48,
    thumbnailUrl: null,
    exerciseName: 'Controlled Mini Squat Progression',
    exerciseCategory: 'Knee',
    instructions:
      'Stand with feet shoulder-width apart. Lower hips smoothly to 45–60° knee flexion while keeping knees aligned over second toes, then return upright.',
    repetitions: '15 reps',
    sets: '3 sets',
    duration: '12 mins',
    frequency: '5x Weekly',
    therapistNotes:
      'Focus on symmetrical weight distribution across both feet and avoid inward knee collapse.',
    assignedAt: '2026-12-30T11:00:00.000Z',
    updatedAt: '2026-12-30T11:00:00.000Z',
    viewedAt: '2026-12-31T07:45:00.000Z',
    viewCount: 2,
    status: 'viewed',
  },
  {
    id: 'ASG-1004',
    patientId: 'PT-2043',
    therapistId: 'PHY-101',
    therapistName: 'Dr. Meera Subramanian',
    videoAssetId: null,
    videoSource: 'demo',
    fileName: 'assisted-shoulder-wall-slide.mp4',
    fileSize: 4290000,
    fileMimeType: 'video/mp4',
    videoDurationSeconds: 38,
    thumbnailUrl: null,
    exerciseName: 'Assisted Shoulder Wall Slide',
    exerciseCategory: 'Shoulder',
    instructions:
      'Face a wall at arm length. Gently walk your right fingers upward within a comfortable range without shrugging your shoulder, hold 3 seconds, and slide down.',
    repetitions: '10 reps',
    sets: '2 sets',
    duration: '8 mins',
    frequency: 'Daily',
    therapistNotes:
      'Keep upper shoulder relaxed and avoid leaning back. Stop below 110° if tightness builds.',
    assignedAt: '2026-12-30T15:20:00.000Z',
    updatedAt: '2026-12-30T15:20:00.000Z',
    viewedAt: null,
    viewCount: 0,
    status: 'assigned',
  },
];

const SEEDED_COMPLETIONS = [
  {
    id: 'CMP-9001',
    assignmentId: 'ASG-1001',
    patientId: 'PT-2041',
    completedAt: '2026-12-30T08:35:00.000Z',
    patientFeedback: 'Felt comfortable throughout all 3 sets.',
  },
  {
    id: 'CMP-9002',
    assignmentId: 'ASG-1001',
    patientId: 'PT-2041',
    completedAt: '2026-12-31T08:40:00.000Z',
    patientFeedback: 'Less stiffness than yesterday morning.',
  },
];

export function ExerciseAssignmentProvider({ children }) {
  const [assignments, setAssignments] = useState(() => {
    try {
      const saved = localStorage.getItem(ASSIGNMENTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to seeded assignments
    }
    return SEEDED_ASSIGNMENTS;
  });

  const [completions, setCompletions] = useState(() => {
    try {
      const saved = localStorage.getItem(COMPLETIONS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to seeded completions
    }
    return SEEDED_COMPLETIONS;
  });

  // In-memory cache of active object URLs resolved from IndexedDB blobs
  const [resolvedVideoUrls, setResolvedVideoUrls] = useState({});

  useEffect(() => {
    try {
      localStorage.setItem(ASSIGNMENTS_STORAGE_KEY, JSON.stringify(assignments));
    } catch {
      // Ignore storage quota errors
    }
  }, [assignments]);

  useEffect(() => {
    try {
      localStorage.setItem(COMPLETIONS_STORAGE_KEY, JSON.stringify(completions));
    } catch {
      // Ignore storage quota errors
    }
  }, [completions]);

  /**
   * Resolve a playable object URL for an assignment's stored IndexedDB video blob.
   */
  const resolveVideoUrl = useCallback(
    async (assignment) => {
      if (!assignment?.videoAssetId) return null;
      if (resolvedVideoUrls[assignment.videoAssetId]) {
        return resolvedVideoUrls[assignment.videoAssetId];
      }
      const blob = await getVideoBlob(assignment.videoAssetId);
      if (!blob) return null;
      const url = URL.createObjectURL(blob);
      setResolvedVideoUrls((prev) => ({ ...prev, [assignment.videoAssetId]: url }));
      return url;
    },
    [resolvedVideoUrls]
  );

  /**
   * Role-aware getter enforcing patient data isolation:
   * - Patients can ONLY read assignments belonging to their own account ID.
   * - Physiotherapists (admin) can inspect assignments for any selected patient.
   */
  const getAssignmentsForPatient = useCallback(
    (patientId, { requesterRole, requesterId } = {}) => {
      if (!patientId) return [];
      if (requesterRole === 'patient' && requesterId !== patientId) {
        return [];
      }
      return assignments
        .filter((a) => a.patientId === patientId)
        .sort((a, b) => new Date(b.assignedAt).getTime() - new Date(a.assignedAt).getTime());
    },
    [assignments]
  );

  const getCompletionsForAssignment = useCallback(
    (assignmentId) =>
      completions
        .filter((c) => c.assignmentId === assignmentId)
        .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()),
    [completions]
  );

  const getCompletionsForPatient = useCallback(
    (patientId, { requesterRole, requesterId } = {}) => {
      if (!patientId) return [];
      if (requesterRole === 'patient' && requesterId !== patientId) {
        return [];
      }
      return completions
        .filter((c) => c.patientId === patientId)
        .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
    },
    [completions]
  );

  /**
   * Assign a newly uploaded or recorded exercise video to a specific patient.
   */
  const assignExerciseVideo = useCallback(
    async ({
      patientId,
      therapistId = 'PHY-101',
      therapistName = 'Dr. Meera Subramanian',
      file,
      videoUrl,
      thumbnailUrl = null,
      videoSource = 'uploaded',
      fileName,
      fileSize = 0,
      videoDurationSeconds = 0,
      exerciseName,
      exerciseCategory = 'General Mobility',
      instructions,
      repetitions,
      sets,
      duration,
      frequency = 'Daily',
      therapistNotes = '',
    }) => {
      if (!patientId) {
        throw new Error('A patient must be selected before assigning an exercise video.');
      }
      if (!exerciseName?.trim()) {
        throw new Error('Exercise name is required.');
      }
      if (!instructions?.trim()) {
        throw new Error('Exercise instructions are required.');
      }

      const assignmentId = `ASG-${Date.now().toString().slice(-6)}`;
      let videoAssetId = null;

      if (file) {
        videoAssetId = `VID-ASSET-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
        await saveVideoBlob(videoAssetId, file);
        const playableUrl = videoUrl || URL.createObjectURL(file);
        setResolvedVideoUrls((prev) => ({ ...prev, [videoAssetId]: playableUrl }));
      }

      const now = new Date().toISOString();
      const newAssignment = {
        id: assignmentId,
        patientId,
        therapistId,
        therapistName,
        videoAssetId,
        videoSource,
        fileName: fileName || file?.name || 'exercise-demonstration.mp4',
        fileSize: fileSize || file?.size || 0,
        fileMimeType: file?.type || 'video/mp4',
        videoDurationSeconds: videoDurationSeconds || 0,
        thumbnailUrl,
        exerciseName: exerciseName.trim(),
        exerciseCategory,
        instructions: instructions.trim(),
        repetitions: repetitions?.trim() || '10 reps',
        sets: sets?.trim() || '3 sets',
        duration: duration?.trim() || '10 mins',
        frequency,
        therapistNotes: therapistNotes.trim(),
        assignedAt: now,
        updatedAt: now,
        viewedAt: null,
        viewCount: 0,
        status: 'assigned',
      };

      setAssignments((prev) => [newAssignment, ...prev]);
      return newAssignment;
    },
    []
  );

  /**
   * Update exercise details, prescription, or replace the assigned video file.
   */
  const updateAssignment = useCallback(
    async (assignmentId, updates = {}) => {
      const existing = assignments.find((a) => a.id === assignmentId);
      if (!existing) throw new Error('Assignment record not found.');

      let nextVideoAssetId = existing.videoAssetId;
      let nextFileName = existing.fileName;
      let nextFileSize = existing.fileSize;
      let nextFileMimeType = existing.fileMimeType;
      let nextVideoDuration = existing.videoDurationSeconds;
      let nextVideoSource = existing.videoSource;
      let nextThumbnailUrl = existing.thumbnailUrl;

      if (updates.newVideo?.file) {
        if (existing.videoAssetId) {
          await deleteVideoBlob(existing.videoAssetId);
        }
        nextVideoAssetId = `VID-ASSET-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
        await saveVideoBlob(nextVideoAssetId, updates.newVideo.file);
        const playableUrl = updates.newVideo.videoUrl || URL.createObjectURL(updates.newVideo.file);
        setResolvedVideoUrls((prev) => ({ ...prev, [nextVideoAssetId]: playableUrl }));

        nextFileName = updates.newVideo.fileName || updates.newVideo.file.name;
        nextFileSize = updates.newVideo.fileSize || updates.newVideo.file.size;
        nextFileMimeType = updates.newVideo.file.type || 'video/mp4';
        nextVideoDuration = updates.newVideo.duration || 0;
        nextVideoSource = updates.newVideo.source || 'uploaded';
        nextThumbnailUrl = updates.newVideo.thumbnailUrl || null;
      }

      const now = new Date().toISOString();
      setAssignments((prev) =>
        prev.map((a) =>
          a.id === assignmentId
            ? {
                ...a,
                exerciseName: updates.exerciseName?.trim() ?? a.exerciseName,
                exerciseCategory: updates.exerciseCategory ?? a.exerciseCategory,
                instructions: updates.instructions?.trim() ?? a.instructions,
                repetitions: updates.repetitions?.trim() ?? a.repetitions,
                sets: updates.sets?.trim() ?? a.sets,
                duration: updates.duration?.trim() ?? a.duration,
                frequency: updates.frequency ?? a.frequency,
                therapistNotes:
                  updates.therapistNotes !== undefined
                    ? updates.therapistNotes.trim()
                    : a.therapistNotes,
                videoAssetId: nextVideoAssetId,
                fileName: nextFileName,
                fileSize: nextFileSize,
                fileMimeType: nextFileMimeType,
                videoDurationSeconds: nextVideoDuration,
                videoSource: nextVideoSource,
                thumbnailUrl: nextThumbnailUrl,
                updatedAt: now,
              }
            : a
        )
      );
    },
    [assignments]
  );

  /**
   * Remove an assigned exercise video and its associated completion history & stored blob.
   */
  const deleteAssignment = useCallback(
    async (assignmentId) => {
      const target = assignments.find((a) => a.id === assignmentId);
      if (target?.videoAssetId) {
        await deleteVideoBlob(target.videoAssetId);
      }
      setAssignments((prev) => prev.filter((a) => a.id !== assignmentId));
      setCompletions((prev) => prev.filter((c) => c.assignmentId !== assignmentId));
    },
    [assignments]
  );

  /**
   * Record that the assigned patient watched/played the exercise video.
   */
  const markAssignmentViewed = useCallback((assignmentId, patientId) => {
    const now = new Date().toISOString();
    setAssignments((prev) =>
      prev.map((a) => {
        if (a.id !== assignmentId || a.patientId !== patientId) return a;
        return {
          ...a,
          viewedAt: now,
          viewCount: (a.viewCount || 0) + 1,
          status: a.status === 'completed' ? 'completed' : 'viewed',
        };
      })
    );
  }, []);

  /**
   * Record a patient completion entry for an assigned exercise.
   */
  const markAssignmentCompleted = useCallback((assignmentId, patientId, patientFeedback = '') => {
    const now = new Date().toISOString();
    const record = {
      id: `CMP-${Date.now().toString().slice(-6)}`,
      assignmentId,
      patientId,
      completedAt: now,
      patientFeedback: patientFeedback.trim(),
    };

    setAssignments((prev) =>
      prev.map((a) => {
        if (a.id !== assignmentId || a.patientId !== patientId) return a;
        return {
          ...a,
          viewedAt: a.viewedAt || now,
          viewCount: Math.max(1, a.viewCount || 0),
          status: 'completed',
          lastCompletedAt: now,
        };
      })
    );

    setCompletions((prev) => [record, ...prev]);
    return record;
  }, []);

  return (
    <ExerciseAssignmentContext.Provider
      value={{
        assignments,
        completions,
        resolvedVideoUrls,
        resolveVideoUrl,
        getAssignmentsForPatient,
        getCompletionsForAssignment,
        getCompletionsForPatient,
        assignExerciseVideo,
        updateAssignment,
        deleteAssignment,
        markAssignmentViewed,
        markAssignmentCompleted,
      }}
    >
      {children}
    </ExerciseAssignmentContext.Provider>
  );
}

export function useExerciseAssignments() {
  const ctx = useContext(ExerciseAssignmentContext);
  if (!ctx) {
    throw new Error('useExerciseAssignments must be used within an ExerciseAssignmentProvider');
  }
  return ctx;
}
