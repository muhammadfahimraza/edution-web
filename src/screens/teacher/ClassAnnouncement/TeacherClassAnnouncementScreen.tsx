'use client';

import { useEffect, useState } from 'react';
import { DataTable } from '@/components/admin/DataTable';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/ui/Toast';
import {
  useCreateTeacherAnnouncementMutation,
  useTeacherAnnouncementsQuery,
  useTeacherClassesQuery,
} from '@/hooks/api/useTeacher';
import { ApiError } from '@/lib/api/client';

export function TeacherClassAnnouncementScreen({ slug }: { slug: string }) {
  const { showToast } = useToast();
  const classesQuery = useTeacherClassesQuery(slug);
  const announcementsQuery = useTeacherAnnouncementsQuery(slug);
  const createMutation = useCreateTeacherAnnouncementMutation(slug);

  const classes = classesQuery.data?.classes ?? [];
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [classSectionId, setClassSectionId] = useState('');

  useEffect(() => {
    if (!classSectionId && classes[0]) {
      setClassSectionId(classes[0].id);
    }
  }, [classes, classSectionId]);

  useEffect(() => {
    const err = classesQuery.error ?? announcementsQuery.error;
    if (err instanceof ApiError) {
      showToast({
        title: 'Could not load announcements',
        body: err.message,
        variant: 'error',
      });
    }
  }, [classesQuery.error, announcementsQuery.error, showToast]);

  const send = () => {
    if (!title.trim()) {
      showToast({ title: 'Title required', variant: 'error' });
      return;
    }
    if (!body.trim()) {
      showToast({ title: 'Message required', variant: 'error' });
      return;
    }
    if (!classSectionId) {
      showToast({ title: 'Select a class', variant: 'error' });
      return;
    }
    createMutation.mutate(
      {
        title: title.trim(),
        body: body.trim(),
        classSectionId,
      },
      {
        onSuccess: result => {
          setTitle('');
          setBody('');
          showToast({
            title: 'Announcement sent',
            body: `Delivered to ${result.classSection}.`,
          });
        },
        onError: err => {
          showToast({
            title: 'Could not send',
            body: err instanceof ApiError ? err.message : 'Try again',
            variant: 'error',
          });
        },
      },
    );
  };

  const announcements = announcementsQuery.data?.announcements ?? [];

  return (
    <>
      <AdminPageHeader
        title="Class announcement"
        subtitle="Message one of your classes"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="flex flex-col gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <h2 className="text-sm font-semibold">Compose</h2>
          <div>
            <label htmlFor="audience" className="mb-1 block text-sm font-medium">
              Class
            </label>
            <select
              id="audience"
              value={classSectionId}
              onChange={e => setClassSectionId(e.target.value)}
              className="w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-sm">
              {classes.map(a => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Title"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
          <Textarea
            label="Message"
            value={body}
            onChange={e => setBody(e.target.value)}
            rows={4}
          />
          <Button
            label={createMutation.isPending ? 'Sending…' : 'Send to class'}
            onClick={send}
            disabled={createMutation.isPending}
          />
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold">Sent to your classes</h2>
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
            {announcementsQuery.isLoading ? (
              <p className="p-4 text-sm text-[var(--color-text-secondary)]">
                Loading…
              </p>
            ) : (
              <DataTable
                data={announcements}
                keyExtractor={row => row.id}
                emptyMessage="No announcements yet."
                columns={[
                  {
                    key: 'title',
                    header: 'Title',
                    render: row => (
                      <span className="font-medium">{row.title}</span>
                    ),
                  },
                  {
                    key: 'class',
                    header: 'Class',
                    render: row => row.classSection,
                  },
                  {
                    key: 'sent',
                    header: 'Sent',
                    render: row => row.sentAt,
                  },
                ]}
              />
            )}
          </div>
        </section>
      </div>
    </>
  );
}
