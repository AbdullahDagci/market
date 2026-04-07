import type { ReactNode } from 'react';
import { PageHeader } from '../../../components/common/PageHeader';
import { ReportFilters } from './ReportFilters';
import { ReportSummaryCards, type SummaryCardItem } from './ReportSummaryCards';
import type { ReportFilters as Filters } from '../types/reports';

interface ReportLayoutProps {
  title: string;
  description?: string;
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  showCategoryFilter?: boolean;
  summaryCards?: SummaryCardItem[];
  summaryLoading?: boolean;
  children: ReactNode;
}

export function ReportLayout({
  title,
  description,
  filters,
  onFiltersChange,
  showCategoryFilter,
  summaryCards,
  summaryLoading,
  children,
}: ReportLayoutProps) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />

      <ReportFilters
        filters={filters}
        onChange={onFiltersChange}
        showCategory={showCategoryFilter}
      />

      {summaryCards && summaryCards.length > 0 && (
        <ReportSummaryCards items={summaryCards} loading={summaryLoading} />
      )}

      {children}
    </div>
  );
}
