import { cn } from '../../lib/utils/cn';

interface DiffViewerProps {
  oldValue: Record<string, unknown>;
  newValue: Record<string, unknown>;
  fieldLabels?: Record<string, string>;
}

type ChangeType = 'added' | 'removed' | 'changed' | 'unchanged';

interface DiffRow {
  field: string;
  label: string;
  oldVal: unknown;
  newVal: unknown;
  type: ChangeType;
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'boolean') return value ? 'Evet' : 'Hayır';
  return String(value);
}

export function DiffViewer({ oldValue, newValue, fieldLabels = {} }: DiffViewerProps) {
  const allKeys = Array.from(
    new Set([...Object.keys(oldValue), ...Object.keys(newValue)])
  );

  const rows: DiffRow[] = allKeys.map((field) => {
    const oldVal = oldValue[field];
    const newVal = newValue[field];
    const hasOld = field in oldValue;
    const hasNew = field in newValue;

    let type: ChangeType = 'unchanged';
    if (!hasOld && hasNew) type = 'added';
    else if (hasOld && !hasNew) type = 'removed';
    else if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) type = 'changed';

    return {
      field,
      label: fieldLabels[field] || field,
      oldVal,
      newVal,
      type,
    };
  });

  const changedRows = rows.filter((r) => r.type !== 'unchanged');

  if (changedRows.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">Değişiklik bulunamadı.</p>
    );
  }

  return (
    <div className="overflow-auto rounded-md border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="px-4 py-2 text-left font-medium">Alan</th>
            <th className="px-4 py-2 text-left font-medium">Eski Değer</th>
            <th className="px-4 py-2 text-left font-medium">Yeni Değer</th>
          </tr>
        </thead>
        <tbody>
          {changedRows.map((row) => (
            <tr
              key={row.field}
              className={cn(
                'border-b',
                row.type === 'added' && 'bg-green-50 dark:bg-green-950/20',
                row.type === 'removed' && 'bg-red-50 dark:bg-red-950/20',
                row.type === 'changed' && 'bg-yellow-50 dark:bg-yellow-950/20'
              )}
            >
              <td className="px-4 py-2 font-medium">{row.label}</td>
              <td className="px-4 py-2 text-muted-foreground">
                {row.type === 'added' ? '—' : formatValue(row.oldVal)}
              </td>
              <td className="px-4 py-2">
                {row.type === 'removed' ? '—' : formatValue(row.newVal)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
