import { useQuery } from '@tanstack/react-query';
import { HistoryItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { getHistory } from '@/lib/api';
import { History, RotateCcw } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface HistoryPanelProps {
  onRerun?: (item: HistoryItem) => void;
}

export function HistoryPanel({ onRerun }: HistoryPanelProps) {
  const { data: history = [], isLoading } = useQuery({
    queryKey: ['history'],
    queryFn: () => getHistory(),
  });

  const getStatusColor = (item: HistoryItem) => {
    if (item.totalIssues === 0) return 'bg-green-500';
    if (item.counts.errors > 0) return 'bg-destructive';
    return 'bg-yellow-500';
  };

  const getIssueText = (item: HistoryItem) => {
    if (item.totalIssues === 0) return 'No issues';
    if (item.totalIssues === 1) return '1 issue';
    return `${item.totalIssues} issues`;
  };

  return (
    <div className="mt-6 bg-card border border-border rounded-lg">
      <div className="p-4 border-b border-border">
        <h3 className="text-sm font-semibold text-foreground flex items-center">
          <History className="w-4 h-4 mr-2" />
          Recent Validations
        </h3>
      </div>
      <div className="p-4 space-y-3" data-testid="history-panel">
        {isLoading ? (
          <div className="text-center py-4">
            <div className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent text-muted-foreground rounded-full" />
          </div>
        ) : history.length === 0 ? (
          <div className="text-center py-4">
            <p className="text-xs text-muted-foreground">No validation history yet</p>
          </div>
        ) : (
          history.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-3 bg-muted/30 rounded-md"
              data-testid={`history-item-${item.id}`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-2 h-2 ${getStatusColor(item)} rounded-full`} />
                <div>
                  <p className="text-xs font-medium text-foreground capitalize">
                    {item.mode}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-muted-foreground">
                  {getIssueText(item)}
                </span>
                {onRerun && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRerun(item)}
                    className="h-auto p-1"
                    data-testid={`rerun-${item.id}`}
                  >
                    <RotateCcw className="w-3 h-3" />
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
