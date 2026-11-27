'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { FileUploadField, type UploadedFileMeta } from '@/components/forms/FileUploadField';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/ui/Toast';
import {
  useCreateTeacherHomeworkMutation,
  useTeacherClassesQuery,
} from '@/hooks/api/useTeacherHomework';
import { ApiError } from '@/lib/api/client';
import { readFileAsDataUrl } from '@/lib/files/readImagePreview';
import { schoolTeacherBasePath } from '@/lib/schoolPortal';

export function TeacherCreateHomeworkScreen({ slug }: { slug: string }) {
  const router = useRouter();
  const { showToast } = useToast();
  const classesQuery = useTeacherClassesQuery(slug);
  const createMutation = useCreateTeacherHomeworkMutation(slug);

  const classes = classesQuery.data?.classes ?? [];
  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [classSectionId, setClassSectionId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [attachments, setAttachments] = useState<UploadedFileMeta[]>([]);

  useEffect(() => {
    if (!classSectionId && classes.length > 0) {
      setClassSectionId(classes[0].id);
    }
  }, [classes, classSectionId]);

  useEffect(() => {
    if (classesQuery.error instanceof ApiError) {
      showToast({
        title: 'Could not load classes',
        body: classesQuery.error.message,
        variant: 'error',
      });
    }
  }, [classesQuery.error, showToast]);

  const handleFilesSelected = async (files: File[]) => {
    const next: UploadedFileMeta[] = [];
    for (const file of files) {
      const previewUrl = file.type.startsWith('image/')
        ? await readFileAsDataUrl(file)
        : undefined;
      next.push({
        id: `${file.name}-${Date.now()}-${Math.random()}`,
        file,
        previewUrl,
      });
    }
    setAttachments(prev => [...prev, ...next]);
  };

  const publish = async (draft: boolean) => {
    if (!title.trim()) {
      showToast({
        title: 'Title required',
        body: 'Add a homework title before saving.',
        variant: 'error',
      });
      return;
    }
    if (!classSectionId) {
      showToast({
        title: 'Class required',
        body: 'Select a class section before saving.',
        variant: 'error',
      });
      return;
    }
    if (!dueDate.trim()) {
      showToast({
        title: 'Due date required',
        body: 'Pick a due date before saving.',
        variant: 'error',
      });
      return;
    }

    try {
      const selected = classes.find(c => c.id === classSectionId);
      await createMutation.mutateAsync({
        title: title.trim(),
        instructions,
        classSectionId,
        dueAt: dueDate,
        publish: !draft,
        files: attachments.map(a => a.file),
      });
      showToast({
        title: draft ? 'Draft saved' : 'Homework published',
        body: `${title.trim()} · ${selected?.label ?? 'Class'}${
          attachments.length ? ` · ${attachments.length} attachment(s)` : ''
        }`,
      });
      router.push(schoolTeacherBasePath(slug) + '/homework');
    } catch (error) {
      showToast({
        title: draft ? 'Could not save draft' : 'Could not publish',
        body: error instanceof ApiError ? error.message : 'Please try again',
        variant: 'error',
      });
    }
  };

  const busy = createMutation.isPending;

  return (
    <>
      <AdminPageHeader title="Create homework" subtitle="Form with instructions and attachments" />

      <div className="max-w-2xl flex flex-col gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <Input
          label="Title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="e.g. Chapter 5 exercises"
        />
        <div>
          <label htmlFor="class" className="mb-1 block text-sm font-medium">
            Class
          </label>
          <select
            id="class"
            value={classSectionId}
            onChange={e => setClassSectionId(e.target.value)}
            disabled={classesQuery.isLoading || classes.length === 0}
            className="w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-sm">
            {classes.length === 0 ? (
              <option value="">
                {classesQuery.isLoading ? 'Loading classes…' : 'No classes assigned'}
              </option>
            ) : (
              classes.map(c => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))
            )}
          </select>
        </div>
        <Input
          label="Due date"
          type="date"
          value={dueDate}
          onChange={e => setDueDate(e.target.value)}
        />
        <Textarea
          label="Instructions"
          value={instructions}
          onChange={e => setInstructions(e.target.value)}
          rows={5}
          placeholder="What should students submit?"
        />
        <FileUploadField
          label="Attachments"
          multiple
          accept=".pdf,image/*,.doc,.docx"
          files={attachments}
          onFilesSelected={files => void handleFilesSelected(files)}
          onRemove={id => setAttachments(prev => prev.filter(a => a.id !== id))}
          hint="PDF, images, or Word documents"
        />
        <div className="flex gap-2 pt-2">
          <Button
            label="Save draft"
            variant="outline"
            disabled={busy}
            onClick={() => void publish(true)}
          />
          <Button
            label="Publish"
            disabled={busy}
            onClick={() => void publish(false)}
          />
        </div>
      </div>
    </>
  );
}
