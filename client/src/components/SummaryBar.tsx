import { ValidationCounts } from '@/lib/types';
import { CheckCircle, AlertTriangle } from 'lucide-react';

interface SummaryBarProps {
  counts: ValidationCounts;
  isSuccess: boolean;
}

export function SummaryBar({ counts, isSuccess }: SummaryBarProps) {
  const totalIssues = counts.errors + counts.warnings + counts.info;

  if (isSuccess) {
    return (
      <div className="bg-gradient-to-r from-green-500 to-green-600 p-4 m-6 rounded-lg text-white" data-testid="success-bar">
        <div className="flex items-center">
          <CheckCircle className="w-6 h-6 mr-3" />
          <div>
            <p className="font-semibold">Validation Passed!</p>
            <p className="text-sm opacity-90">No issues found in your code</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-yellow-500 to-orange-500 p-4 m-6 rounded-lg text-white" data-testid="issues-bar">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <AlertTriangle className="w-6 h-6 mr-3" />
          <div>
            <p className="font-semibold">Issues Found</p>
            <p className="text-sm opacity-90">
              {totalIssues} issue{totalIssues !== 1 ? 's' : ''} need attention
            </p>
          </div>
        </div>
        <div className="text-right text-sm">
          {counts.errors > 0 && <div data-testid="error-count">{counts.errors} errors</div>}
          {counts.warnings > 0 && <div data-testid="warning-count">{counts.warnings} warnings</div>}
          {counts.info > 0 && <div data-testid="info-count">{counts.info} info</div>}
        </div>
      </div>
    </div>
  );
}
