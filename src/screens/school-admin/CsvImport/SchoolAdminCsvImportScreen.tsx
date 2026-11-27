'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { StepIndicator } from '@/components/admin/StepIndicator';
import { DataTable } from '@/components/admin/DataTable';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { useImportStudentsMutation } from '@/hooks/api/useRoster';
import { ApiError } from '@/lib/api/client';
import { downloadTextFile } from '@/lib/files/download';
import { parseCsvFile } from '@/lib/files/parseCsv';
import { schoolAdminBasePath } from '@/lib/schoolAdmin';
import {
  csvImportColumns,
  type CsvColumnKey,
} from '@/mocks/schoolAdminG4G12.mock';

const STEPS = [
  { id: 'upload', label: 'Upload' },
  { id: 'map', label: 'Map columns' },
  { id: 'preview', label: 'Preview' },
  { id: 'confirm', label: 'Confirm' },
] as const;

type StepId = (typeof STEPS)[number]['id'];

type CsvRow = Record<string, string>;

const DEFAULT_HEADERS = [
  'student_id',
  'full_name',
  'grade',
  'section',
  'parent_phone',
  'date_of_birth',
] as const;

const HEADER_ALIASES: Record<CsvColumnKey, string[]> = {
  student_id: ['student_id', 'student id', 'id', 'student code'],
  full_name: ['full_name', 'full name', 'name', 'student name'],
  grade: ['grade', 'class grade'],
  section: ['section', 'class section'],
  parent_phone: ['parent_phone', 'parent phone', 'phone', 'mobile'],
  date_of_birth: ['date_of_birth', 'date of birth', 'dob', 'birth date'],
};

const COLUMN_LABELS: Record<CsvColumnKey, string> = {
  student_id: 'Student ID',
  full_name: 'Full name',
  grade: 'Grade',
  section: 'Section',
  parent_phone: 'Parent phone',
  date_of_birth: 'Date of birth',
};

function normalizeHeader(value: string) {
  return value.trim().toLowerCase().replace(/[\s-]+/g, '_');
}

function guessMapping(fileHeaders: string[]): Record<CsvColumnKey, string> {
  const mapping = {} as Record<CsvColumnKey, string>;
  for (const col of csvImportColumns) {
    const aliases = HEADER_ALIASES[col];
    const match = fileHeaders.find(h => {
      const n = normalizeHeader(h);
      return aliases.some(a => normalizeHeader(a) === n) || n === col;
    });
    mapping[col] = match ?? fileHeaders[0] ?? col;
  }
  return mapping;
}

function downloadTemplate() {
  const header = DEFAULT_HEADERS.join(',');
  const sample =
    'GV-2026-001,Sample Student,9,A,03001234567,2010-05-12';
  downloadTextFile(
    'student-import-template.csv',
    `${header}\n${sample}\n`,
    'text/csv;charset=utf-8',
  );
}

/** G7 — CSV import wizard */
export function SchoolAdminCsvImportScreen({ slug }: { slug: string }) {
  const { showToast } = useToast();
  const importStudents = useImportStudentsMutation(slug);
  const [step, setStep] = useState<StepId>('upload');
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsedRows, setParsedRows] = useState<CsvRow[]>([]);
  const [fileHeaders, setFileHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<CsvColumnKey, string>>({
    student_id: 'student_id',
    full_name: 'full_name',
    grade: 'grade',
    section: 'section',
    parent_phone: 'parent_phone',
    date_of_birth: 'date_of_birth',
  });

  const stepIndex = STEPS.findIndex(s => s.id === step);
  const base = schoolAdminBasePath(slug);

  const headerOptions = useMemo(() => {
    const set = new Set<string>([...DEFAULT_HEADERS, ...fileHeaders]);
    return Array.from(set);
  }, [fileHeaders]);

  const previewRows = parsedRows.map(row => ({
    student_id: row[mapping.student_id] ?? '',
    full_name: row[mapping.full_name] ?? '',
    grade: row[mapping.grade] ?? '',
    section: row[mapping.section] ?? '',
    parent_phone: row[mapping.parent_phone] ?? '',
    date_of_birth: row[mapping.date_of_birth] ?? '',
  }));

  const handleFile = async (file: File) => {
    setFileName(file.name);
    try {
      const rows = await parseCsvFile(file);
      setParsedRows(rows);
      const headers = rows[0] ? Object.keys(rows[0]) : [];
      setFileHeaders(headers);
      if (headers.length > 0) {
        setMapping(guessMapping(headers));
      }
    } catch {
      showToast({
        title: 'Could not read CSV',
        body: 'Check the file format and try again.',
        variant: 'error',
      });
      setFileName(null);
      setParsedRows([]);
      setFileHeaders([]);
    }
  };

  const runImport = async () => {
    if (previewRows.length === 0) {
      showToast({
        title: 'No rows to import',
        variant: 'error',
      });
      return;
    }
    try {
      const result = await importStudents.mutateAsync({
        rows: previewRows,
        filename: fileName ?? undefined,
      });
      const warnings = result.job.warningCount ?? 0;
      const { successCount, errorCount } = result.job;
      const variant =
        errorCount > 0 ? 'error' : warnings > 0 ? 'info' : 'success';
      showToast({
        title: 'Import complete',
        body: `${successCount} succeeded, ${warnings} warning${warnings === 1 ? '' : 's'}, ${errorCount} error${errorCount === 1 ? '' : 's'}.`,
        variant,
      });
      setStep('upload');
      setFileName(null);
      setParsedRows([]);
      setFileHeaders([]);
    } catch (error) {
      showToast({
        title: 'Import failed',
        body: error instanceof ApiError ? error.message : 'Please try again',
        variant: 'error',
      });
    }
  };

  return (
    <>
      <AdminPageHeader
        title="CSV import"
        subtitle="Upload → map columns → preview → confirm"
        actions={
          <Button
            label="Download template"
            size="sm"
            variant="outline"
            onClick={() => {
              downloadTemplate();
              showToast({
                title: 'Template downloaded',
                body: 'student-import-template.csv',
              });
            }}
          />
        }
      />

      <StepIndicator steps={[...STEPS]} currentStep={step} />

      <div className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
        {step === 'upload' && (
          <p className="mb-4 text-sm text-[var(--color-text-secondary)]">
            Upload a CSV with student data. Download the template for the
            expected headers, then map columns in the next step.
          </p>
        )}
        {step === 'upload' && (
          <>
            <input
              type="file"
              accept=".csv"
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) {
                  void handleFile(file);
                }
              }}
              className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--color-primary-light)] file:px-3 file:py-2 file:text-sm file:font-semibold file:text-[var(--color-primary-dark)]"
            />
            {fileName ? (
              <p className="mt-3 text-sm font-medium">
                Selected: {fileName} ({parsedRows.length} rows)
              </p>
            ) : null}
          </>
        )}

        {step === 'map' && (
          <div className="grid gap-3 sm:grid-cols-2">
            {csvImportColumns.map(col => (
              <label key={col} className="flex flex-col gap-1 text-sm">
                <span className="font-medium">{COLUMN_LABELS[col]}</span>
                <select
                  value={mapping[col]}
                  onChange={e =>
                    setMapping(prev => ({ ...prev, [col]: e.target.value }))
                  }
                  className="rounded-lg border border-[var(--color-border)] bg-white px-3 py-2">
                  {headerOptions.map(h => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        )}

        {step === 'preview' && (
          <DataTable
            data={previewRows}
            keyExtractor={row =>
              `${row.student_id}-${row.full_name}-${row.parent_phone}`
            }
            emptyMessage="No rows in file."
            columns={[
              { key: 'id', header: 'Student ID', render: row => row.student_id },
              { key: 'name', header: 'Name', render: row => row.full_name },
              { key: 'grade', header: 'Grade', render: row => row.grade },
              { key: 'section', header: 'Section', render: row => row.section },
              {
                key: 'phone',
                header: 'Parent phone',
                render: row => row.parent_phone,
              },
            ]}
          />
        )}

        {step === 'confirm' && (
          <>
            <p className="text-sm">
              <strong>{previewRows.length}</strong> students ready to import.
            </p>
            <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
              Rows with errors will appear in the import errors report. Phone
              issues may create parent-phone exceptions.
            </p>
            <Link
              href={`${base}/import-errors`}
              className="mt-2 inline-block text-sm text-[var(--color-primary)] hover:underline">
              View past import errors →
            </Link>
          </>
        )}
      </div>

      <div className="mt-4 flex justify-between">
        <Button
          label="Back"
          variant="outline"
          disabled={stepIndex === 0}
          onClick={() => setStep(STEPS[stepIndex - 1].id)}
        />
        {step === 'confirm' ? (
          <Button
            label="Confirm import"
            loading={importStudents.isPending}
            onClick={() => {
              void runImport();
            }}
          />
        ) : (
          <Button
            label="Next"
            disabled={step === 'upload' && !fileName}
            onClick={() => setStep(STEPS[stepIndex + 1].id)}
          />
        )}
      </div>
    </>
  );
}
