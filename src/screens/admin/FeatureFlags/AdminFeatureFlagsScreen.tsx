'use client';

import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { useToast } from '@/components/ui/Toast';
import {
  useFeatureFlagsQuery,
  usePatchFeatureFlagsMutation,
} from '@/hooks/api/useAdminOps';
import { ApiError } from '@/lib/api/client';
import {
  FEATURE_FLAG_KEYS,
  featureFlagLabels,
  type FeatureFlagKey,
} from '@/lib/api/admin-ops';
import { cn } from '@/lib/utils';
import { LoadingBlock } from '@/components/ui/Skeleton';

function FlagSwitch({
  checked,
  label,
  onToggle,
  disabled,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className={
        checked
          ? 'inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-[var(--color-primary)] px-0.5 disabled:opacity-50'
          : 'inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-[var(--color-border)] px-0.5 disabled:opacity-50'
      }>
      <span
        className={cn(
          'h-5 w-5 rounded-full bg-white shadow transition-transform',
          checked ? 'translate-x-5' : 'translate-x-0',
        )}
      />
    </button>
  );
}

/** F16 — Feature flags per school */
export function AdminFeatureFlagsScreen() {
  const { showToast } = useToast();
  const flagsQuery = useFeatureFlagsQuery();
  const patchFlags = usePatchFeatureFlagsMutation();
  const rows = flagsQuery.data?.schools ?? [];

  const toggle = (schoolId: string, schoolName: string, key: FeatureFlagKey, current: boolean) => {
    patchFlags.mutate(
      { schoolId, flags: { [key]: !current } },
      {
        onSuccess: () => {
          showToast({
            title: 'Flag updated',
            body: `${featureFlagLabels[key]} · ${schoolName}`,
          });
        },
        onError: err => {
          showToast({
            title: 'Update failed',
            body: err instanceof ApiError ? err.message : 'Could not update flag',
            variant: 'error',
          });
        },
      },
    );
  };

  return (
    <>
      <AdminPageHeader
        title="Feature flags"
        subtitle="Enable or disable platform features per school"
      />

      {flagsQuery.isPending ? (
        <LoadingBlock />
      ) : flagsQuery.isError ? (
        <p className="text-sm text-[var(--color-error)]">Could not load feature flags.</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-[var(--color-text-secondary)]">No schools yet.</p>
      ) : (
        <>
          <div className="flex flex-col gap-3 lg:hidden">
            {rows.map(row => (
              <article
                key={row.schoolId}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                <h3 className="mb-3 font-semibold text-[var(--color-text)]">{row.schoolName}</h3>
                <ul className="space-y-3">
                  {FEATURE_FLAG_KEYS.map(key => (
                    <li key={key} className="flex items-center justify-between gap-3">
                      <span className="text-sm text-[var(--color-text-secondary)]">
                        {featureFlagLabels[key]}
                      </span>
                      <FlagSwitch
                        checked={row.flags[key]}
                        label={`${featureFlagLabels[key]} for ${row.schoolName}`}
                        disabled={patchFlags.isPending}
                        onToggle={() =>
                          toggle(row.schoolId, row.schoolName, key, row.flags[key])
                        }
                      />
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] lg:block">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-[var(--color-background)]">
                  <th className="px-4 py-3 font-semibold">School</th>
                  {FEATURE_FLAG_KEYS.map(key => (
                    <th key={key} className="px-3 py-3 text-center font-semibold">
                      {featureFlagLabels[key]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(row => (
                  <tr
                    key={row.schoolId}
                    className="border-b border-[var(--color-border)] last:border-0">
                    <td className="px-4 py-3 font-medium">{row.schoolName}</td>
                    {FEATURE_FLAG_KEYS.map(key => (
                      <td key={key} className="px-3 py-3 text-center">
                        <FlagSwitch
                          checked={row.flags[key]}
                          label={`${featureFlagLabels[key]} for ${row.schoolName}`}
                          disabled={patchFlags.isPending}
                          onToggle={() =>
                            toggle(row.schoolId, row.schoolName, key, row.flags[key])
                          }
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
