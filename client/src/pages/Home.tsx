import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { validateHtml, validateCss, validateBoth } from '@/lib/api';
import { ValidationMode, ValidationResult, BothValidationResult, LocalValidationHistory } from '@/lib/types';
import { Tabs } from '@/components/Tabs';
import { CodeInput } from '@/components/CodeInput';
import { SummaryBar } from '@/components/SummaryBar';
import { IssueList } from '@/components/IssueList';
import { Loading } from '@/components/Loading';
import { Empty } from '@/components/Empty';
import { HistoryPanel } from '@/components/HistoryPanel';
import { Confetti } from '@/components/Confetti';
import { useToast } from '@/hooks/use-toast';
import { announceToScreenReader } from '@/lib/a11y';
import { Code, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Home() {
  const [activeTab, setActiveTab] = useState<ValidationMode>('html');
  const [htmlInput, setHtmlInput] = useState('');
  const [cssInput, setCssInput] = useState('');
  const [validationResult, setValidationResult] = useState<ValidationResult | BothValidationResult | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isDark, setIsDark] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Initialize theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialDark = savedTheme === 'dark' || (!savedTheme && prefersDark);
    
    setIsDark(initialDark);
    document.documentElement.classList.toggle('dark', initialDark);
  }, []);

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    document.documentElement.classList.toggle('dark', newIsDark);
    localStorage.setItem('theme', newIsDark ? 'dark' : 'light');
  };

  // Local storage for validation history
  const saveToLocalHistory = (mode: ValidationMode, result: ValidationResult | BothValidationResult) => {
    try {
      const history: LocalValidationHistory[] = JSON.parse(localStorage.getItem('validationHistory') || '[]');
      
      let counts;
      if ('html' in result && 'css' in result) {
        // BothValidationResult
        counts = {
          errors: result.html.counts.errors + result.css.counts.errors,
          warnings: result.html.counts.warnings + result.css.counts.warnings,
          info: result.html.counts.info + result.css.counts.info
        };
      } else {
        // ValidationResult
        counts = (result as ValidationResult).counts;
      }

      const newEntry: LocalValidationHistory = {
        timestamp: Date.now(),
        mode,
        htmlInput: mode !== 'css' ? htmlInput : undefined,
        cssInput: mode !== 'html' ? cssInput : undefined,
        counts
      };

      const updatedHistory = [newEntry, ...history.slice(0, 2)]; // Keep last 3
      localStorage.setItem('validationHistory', JSON.stringify(updatedHistory));
    } catch (error) {
      console.warn('Failed to save validation history:', error);
    }
  };

  const htmlValidation = useMutation({
    mutationFn: validateHtml,
    onSuccess: (result) => {
      setValidationResult(result);
      saveToLocalHistory('html', result);
      queryClient.invalidateQueries({ queryKey: ['history'] });
      
      if (result.issues.length === 0) {
        setShowConfetti(true);
        announceToScreenReader('Validation passed! No issues found in your HTML.');
        toast({
          description: "🎉 HTML validation passed! No issues found.",
          duration: 3000,
        });
      } else {
        announceToScreenReader(`Validation complete. Found ${result.issues.length} issues in your HTML.`);
        toast({
          description: `Found ${result.issues.length} issue${result.issues.length !== 1 ? 's' : ''} in your HTML.`,
          duration: 3000,
        });
      }
    },
    onError: (error) => {
      console.error('HTML validation error:', error);
      toast({
        title: "Validation Failed",
        description: error.message || "Failed to validate HTML. Please try again.",
        variant: "destructive",
        duration: 5000,
      });
      announceToScreenReader('HTML validation failed. Please try again.');
    }
  });

  const cssValidation = useMutation({
    mutationFn: validateCss,
    onSuccess: (result) => {
      setValidationResult(result);
      saveToLocalHistory('css', result);
      queryClient.invalidateQueries({ queryKey: ['history'] });
      
      if (result.issues.length === 0) {
        setShowConfetti(true);
        announceToScreenReader('Validation passed! No issues found in your CSS.');
        toast({
          description: "🎉 CSS validation passed! No issues found.",
          duration: 3000,
        });
      } else {
        announceToScreenReader(`Validation complete. Found ${result.issues.length} issues in your CSS.`);
        toast({
          description: `Found ${result.issues.length} issue${result.issues.length !== 1 ? 's' : ''} in your CSS.`,
          duration: 3000,
        });
      }
    },
    onError: (error) => {
      console.error('CSS validation error:', error);
      toast({
        title: "Validation Failed",
        description: error.message || "Failed to validate CSS. Please try again.",
        variant: "destructive",
        duration: 5000,
      });
      announceToScreenReader('CSS validation failed. Please try again.');
    }
  });

  const bothValidation = useMutation({
    mutationFn: ({ htmlInput, cssInput }: { htmlInput: string; cssInput: string }) => 
      validateBoth(htmlInput, cssInput),
    onSuccess: (result) => {
      setValidationResult(result);
      saveToLocalHistory('both', result);
      queryClient.invalidateQueries({ queryKey: ['history'] });
      
      const totalIssues = result.html.issues.length + result.css.issues.length;
      if (totalIssues === 0) {
        setShowConfetti(true);
        announceToScreenReader('Validation passed! No issues found in your HTML or CSS.');
        toast({
          description: "🎉 Both HTML and CSS validation passed! No issues found.",
          duration: 3000,
        });
      } else {
        announceToScreenReader(`Validation complete. Found ${totalIssues} total issues.`);
        toast({
          description: `Found ${totalIssues} total issue${totalIssues !== 1 ? 's' : ''}.`,
          duration: 3000,
        });
      }
    },
    onError: (error) => {
      console.error('Both validation error:', error);
      toast({
        title: "Validation Failed",
        description: error.message || "Failed to validate HTML and CSS. Please try again.",
        variant: "destructive",
        duration: 5000,
      });
      announceToScreenReader('Validation failed. Please try again.');
    }
  });

  const handleValidate = () => {
    if (activeTab === 'html') {
      htmlValidation.mutate(htmlInput);
    } else if (activeTab === 'css') {
      cssValidation.mutate(cssInput);
    } else {
      bothValidation.mutate({ htmlInput, cssInput });
    }
  };

  const isValidating = htmlValidation.isPending || cssValidation.isPending || bothValidation.isPending;

  const renderResults = () => {
    if (isValidating) {
      return <Loading />;
    }

    if (!validationResult) {
      return <Empty />;
    }

    // Handle BothValidationResult
    if ('html' in validationResult && 'css' in validationResult) {
      const totalCounts = {
        errors: validationResult.html.counts.errors + validationResult.css.counts.errors,
        warnings: validationResult.html.counts.warnings + validationResult.css.counts.warnings,
        info: validationResult.html.counts.info + validationResult.css.counts.info
      };
      const totalIssues = validationResult.html.issues.length + validationResult.css.issues.length;
      const isSuccess = totalIssues === 0;

      return (
        <>
          <SummaryBar counts={totalCounts} isSuccess={isSuccess} />
          {isSuccess ? (
            <div className="p-6 pt-0">
              <div className="bg-muted/50 rounded-lg p-4">
                <div className="flex items-center mb-3">
                  <i className="fas fa-medal text-yellow-500 mr-2" />
                  <span className="text-sm font-medium">Code Quality</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Your HTML and CSS follow W3C standards and best practices. Great job!
                </p>
              </div>
            </div>
          ) : (
            <IssueList 
              htmlIssues={validationResult.html.issues}
              cssIssues={validationResult.css.issues}
              counts={totalCounts}
              showSourceFilter={true}
            />
          )}
        </>
      );
    }

    // Handle single ValidationResult
    const singleResult = validationResult as ValidationResult;
    const isSuccess = singleResult.issues.length === 0;

    return (
      <>
        <SummaryBar counts={singleResult.counts} isSuccess={isSuccess} />
        {isSuccess ? (
          <div className="p-6 pt-0">
            <div className="bg-muted/50 rounded-lg p-4">
              <div className="flex items-center mb-3">
                <i className="fas fa-medal text-yellow-500 mr-2" />
                <span className="text-sm font-medium">Code Quality</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Your code follows W3C standards and best practices. Great job!
              </p>
            </div>
          </div>
        ) : (
          <IssueList 
            htmlIssues={activeTab === 'html' ? singleResult.issues : undefined}
            cssIssues={activeTab === 'css' ? singleResult.issues : undefined}
            counts={singleResult.counts}
          />
        )}
      </>
    );
  };

  // Reset validation result when switching tabs
  useEffect(() => {
    setValidationResult(null);
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Code className="text-primary w-6 h-6" />
                <h1 className="text-xl font-bold text-foreground">Markup Medic</h1>
              </div>
              <span className="text-sm text-muted-foreground">HTML & CSS Validator</span>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                data-testid="toggle-theme"
              >
                {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                <span className="sr-only">Toggle theme</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Input Panel */}
          <div className="lg:col-span-2">
            <Tabs activeTab={activeTab} onTabChange={setActiveTab} />
            <CodeInput
              mode={activeTab}
              htmlValue={htmlInput}
              cssValue={cssInput}
              onHtmlChange={setHtmlInput}
              onCssChange={setCssInput}
              onValidate={handleValidate}
              isValidating={isValidating}
            />
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-1">
            <div className="bg-card border border-border rounded-lg">
              <div className="p-6 border-b border-border">
                <h2 className="text-lg font-semibold text-foreground">Validation Results</h2>
              </div>
              {renderResults()}
            </div>

            {/* History Panel */}
            <HistoryPanel />
          </div>
        </div>
      </main>

      {/* Confetti */}
      <Confetti show={showConfetti} onComplete={() => setShowConfetti(false)} />
    </div>
  );
}
