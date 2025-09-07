import { useState } from 'react';
import { NormalizedIssue } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { XCircle, AlertTriangle, Info, Copy, MapPin, MessageSquare, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface IssueCardProps {
  issue: NormalizedIssue;
}

export function IssueCard({ issue }: IssueCardProps) {
  const [showRawMessage, setShowRawMessage] = useState(false);
  const { toast } = useToast();

  const getSeverityIcon = () => {
    switch (issue.severity) {
      case 'error':
        return <XCircle className="text-destructive w-5 h-5 mt-0.5" />;
      case 'warning':
        return <AlertTriangle className="text-yellow-600 w-5 h-5 mt-0.5" />;
      case 'info':
        return <Info className="text-blue-600 w-5 h-5 mt-0.5" />;
    }
  };

  const getSeverityBorderClass = () => {
    switch (issue.severity) {
      case 'error':
        return 'border-destructive/20';
      case 'warning':
        return 'border-yellow-500/20';
      case 'info':
        return 'border-blue-500/20';
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        description: "Code copied to clipboard!",
        duration: 2000,
      });
    } catch (err) {
      console.error('Failed to copy text:', err);
      toast({
        description: "Failed to copy code",
        variant: "destructive",
        duration: 2000,
      });
    }
  };

  return (
    <div 
      className={`bg-muted/30 border ${getSeverityBorderClass()} rounded-lg p-4`}
      data-testid={`issue-${issue.severity}`}
      data-severity={issue.severity}
    >
      <div className="flex items-start space-x-3">
        {getSeverityIcon()}
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-foreground mb-1" data-testid="issue-title">
            {issue.friendlyTitle}
          </h4>
          <p className="text-sm text-muted-foreground mb-3" data-testid="issue-explanation">
            {issue.explanation}
          </p>
          
          {issue.snippet && (
            <div className="bg-muted rounded-md p-3 mb-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-muted-foreground">Fix suggestion:</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(issue.snippet!)}
                  className="h-auto p-1 text-xs text-primary hover:text-primary/80"
                  data-testid="copy-snippet"
                >
                  <Copy className="w-3 h-3 mr-1" />
                  Copy
                </Button>
              </div>
              <code className="text-xs font-mono text-foreground block whitespace-pre-wrap" data-testid="issue-snippet">
                {issue.snippet}
              </code>
            </div>
          )}
          
          <div className="text-sm text-muted-foreground mb-3" data-testid="issue-fix">
            <strong>Fix:</strong> {issue.fix}
          </div>
          
          <div className="flex items-center justify-between">
            {(issue.location.line || issue.location.col) && (
              <span className="text-xs text-muted-foreground flex items-center" data-testid="issue-location">
                <MapPin className="w-3 h-3 mr-1" />
                {issue.location.line && `Line ${issue.location.line}`}
                {issue.location.line && issue.location.col && ', '}
                {issue.location.col && `Column ${issue.location.col}`}
              </span>
            )}
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowRawMessage(!showRawMessage)}
              className="h-auto p-1 text-xs text-muted-foreground hover:text-foreground"
              data-testid="toggle-raw-message"
            >
              {showRawMessage ? (
                <>
                  <X className="w-3 h-3 mr-1" />
                  Hide message
                </>
              ) : (
                <>
                  <MessageSquare className="w-3 h-3 mr-1" />
                  Raw message
                </>
              )}
            </Button>
          </div>
          
          {showRawMessage && (
            <div className="mt-3 p-3 bg-muted rounded text-xs font-mono text-muted-foreground" data-testid="raw-message">
              {issue.rawMessage}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
