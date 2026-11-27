export type ChatAttachment = {
  name: string;
  previewUrl?: string;
  mimeType?: string;
  /** Original file retained for multipart upload. */
  file?: File;
};
