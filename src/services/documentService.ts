import { supabase } from '@/lib/supabaseClient';

export async function uploadDocument(
  sessionId: string,
  file: File
) {
  const path = `${sessionId}/${Date.now()}-${file.name}`;

  const { error } = await supabase.storage
    .from('documents')
    .upload(path, file, { upsert: true });

  if (error) throw error;

  const { data } = supabase.storage
    .from('documents')
    .getPublicUrl(path);

  return data.publicUrl;
}

export async function saveDocumentRecord(
  sessionDbId: string,
  doc: {
    fileName: string;
    fileType: string;
    pageCount: number;
    fileSize: number;
    fileUrl: string;
  }
) {
  await supabase.from('uploaded_documents').insert({
    session_id: sessionDbId,
    file_name: doc.fileName,
    file_type: doc.fileType,
    page_count: doc.pageCount,
    file_size: doc.fileSize,
    file_url: doc.fileUrl,
  });
}
