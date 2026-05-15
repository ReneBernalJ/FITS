import { supabase } from "./client";

const BUCKET = "exercise-videos";

export async function uploadExerciseVideo(opts: {
  clientId: string;
  exerciseId: string;
  fileUri: string;
  contentType?: string;
}): Promise<string> {
  const path = `clients/${opts.clientId}/${opts.exerciseId}.mp4`;
  const res = await fetch(opts.fileUri);
  const blob = await res.blob();

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, blob, {
      contentType: opts.contentType ?? "video/mp4",
      upsert: true,
    });
  if (error) throw error;
  return path;
}

export async function getSignedVideoUrl(path: string, expiresIn = 3600) {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, expiresIn);
  if (error) throw error;
  return data.signedUrl;
}

export async function deleteExerciseVideo(path: string) {
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) throw error;
}
