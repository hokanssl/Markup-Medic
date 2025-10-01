import { useState } from 'react';
import { NormalizedIssue, ValidationCounts, FilterMode, SourceFilter } from '@/lib/types';
import { IssueCard } from './IssueCard';
import { Button } from '@/components/ui/button';

interface IssueListProps {
  htmlIssues?: NormalizedIssue[];
  cssIssues?: NormalizedIssue[];
  counts: ValidationCounts;
  showSourceFilter?: boolean; // For "both" mode
}

export function IssueList({ htmlIssues = [], cssIssues = [], counts, showSourceFilter = false }: IssueListProps) {
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');

  const allIssues = [...htmlIssues, ...cssIssues];
  const totalIssues = allIssues.length;

  const getFilteredIssues = () => {
    let issues = allIssues;

    // Apply source filter first (for both mode)
    if (showSourceFilter) {
      if (sourceFilter === 'html') {
        issues = htmlIssues;
      } else if (sourceFilter === 'css') {
        issues = cssIssues;
      }
    }

    // Apply severity filter
    if (filterMode === 'errors') {
      issues = issues.filter(issue => issue.severity === 'error');
    } else if (filterMode === 'warnings') {
      issues = issues.filter(issue => issue.severity === 'warning');
    } else if (filterMode === 'info') {
      issues = issues.filter(issue => issue.severity === 'info');
    }

    return issues;
  };

  const filteredIssues = getFilteredIssues();

  return (
    <div>
      {/* Filter Controls */}
      <div className="px-6 pb-4">
        <div className="flex flex-wrap gap-2 mb-3">
          <Button
            variant={filterMode === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterMode('all')}
            data-testid="filter-all"
          >
            All Issues ({totalIssues})
          </Button>
          <Button
            variant={filterMode === 'errors' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterMode('errors')}
            data-testid="filter-errors"
          >
            Errors ({counts.errors})
          </Button>
          <Button
            variant={filterMode === 'warnings' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterMode('warnings')}
            data-testid="filter-warnings"
          >
            Warnings ({counts.warnings})
          </Button>
          {counts.info > 0 && (
            <Button
              variant={filterMode === 'info' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterMode('info')}
              data-testid="filter-info"
            >
              Info ({counts.info})
            </Button>
          )}
        </div>

        {showSourceFilter && (
          <div className="flex flex-wrap gap-2">
            <Button
              variant={sourceFilter === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSourceFilter('all')}
              data-testid="source-filter-all"
            >
              All Sources
            </Button>
            <Button
              variant={sourceFilter === 'html' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSourceFilter('html')}
              data-testid="source-filter-html"
            >
              HTML ({htmlIssues.length})
            </Button>
            <Button
              variant={sourceFilter === 'css' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSourceFilter('css')}
              data-testid="source-filter-css"
            >
              CSS ({cssIssues.length})
            </Button>
          </div>
        )}
      </div>

      {/* Issue Cards */}
      <div className="px-6 pb-6 space-y-4" data-testid="issue-list">
        {filteredIssues.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No issues match the current filter.</p>
          </div>
        ) : (
          filteredIssues.map((issue, index) => (
            <IssueCard key={index} issue={issue} />
          ))
        )}
      </div>
    </div>
  );
}
