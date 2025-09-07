import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { HTML_EXAMPLES, CSS_EXAMPLES, type ExampleOption } from '@/lib/examples';
import { ValidationMode } from '@/lib/types';
import { Download } from 'lucide-react';

interface CodeInputProps {
  mode: ValidationMode;
  htmlValue?: string;
  cssValue?: string;
  onHtmlChange?: (value: string) => void;
  onCssChange?: (value: string) => void;
  onValidate: () => void;
  isValidating: boolean;
}

export function CodeInput({ 
  mode, 
  htmlValue = '', 
  cssValue = '', 
  onHtmlChange, 
  onCssChange, 
  onValidate,
  isValidating 
}: CodeInputProps) {
  const loadExample = (type: 'html' | 'css', exampleIndex = 0) => {
    if (type === 'html') {
      const example = HTML_EXAMPLES[exampleIndex];
      if (example?.html && onHtmlChange) {
        onHtmlChange(example.html);
      }
    } else {
      const example = CSS_EXAMPLES[exampleIndex];
      if (example?.css && onCssChange) {
        onCssChange(example.css);
      }
    }
  };

  const formatBytes = (bytes: number) => {
    return bytes > 1000 ? `${(bytes / 1000).toFixed(1)}KB` : `${bytes} bytes`;
  };

  const getCharacterCount = (value: string) => {
    const bytes = new TextEncoder().encode(value).length;
    return { chars: value.length, bytes };
  };

  if (mode === 'html') {
    const { chars, bytes } = getCharacterCount(htmlValue);
    const isOverLimit = bytes > 204800; // 200KB limit

    return (
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <label htmlFor="html-input" className="text-lg font-semibold text-foreground">
            HTML Code
          </label>
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadExample('html')}
            data-testid="load-html-example"
          >
            <Download className="w-4 h-4 mr-2" />
            Load Example
          </Button>
        </div>
        
        <Textarea
          id="html-input"
          placeholder="Paste your HTML code here..."
          value={htmlValue}
          onChange={(e) => onHtmlChange?.(e.target.value)}
          className="font-mono text-sm min-h-64 resize-y"
          data-testid="html-input"
        />
        
        <div className="mt-4 flex justify-between items-center">
          <span className={`text-xs ${isOverLimit ? 'text-destructive' : 'text-muted-foreground'}`}>
            Max 200KB • {formatBytes(bytes)} • {chars.toLocaleString()} characters
          </span>
          <Button 
            onClick={onValidate}
            disabled={isValidating || !htmlValue.trim() || isOverLimit}
            data-testid="validate-html"
          >
            <i className="fas fa-check-circle mr-2" />
            {isValidating ? 'Validating...' : 'Validate HTML'}
          </Button>
        </div>
      </div>
    );
  }

  if (mode === 'css') {
    const { chars, bytes } = getCharacterCount(cssValue);
    const isOverLimit = bytes > 204800;

    return (
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <label htmlFor="css-input" className="text-lg font-semibold text-foreground">
            CSS Code
          </label>
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadExample('css')}
            data-testid="load-css-example"
          >
            <Download className="w-4 h-4 mr-2" />
            Load Example
          </Button>
        </div>
        
        <Textarea
          id="css-input"
          placeholder="Paste your CSS code here..."
          value={cssValue}
          onChange={(e) => onCssChange?.(e.target.value)}
          className="font-mono text-sm min-h-64 resize-y"
          data-testid="css-input"
        />
        
        <div className="mt-4 flex justify-between items-center">
          <span className={`text-xs ${isOverLimit ? 'text-destructive' : 'text-muted-foreground'}`}>
            Max 200KB • {formatBytes(bytes)} • {chars.toLocaleString()} characters
          </span>
          <Button 
            onClick={onValidate}
            disabled={isValidating || !cssValue.trim() || isOverLimit}
            data-testid="validate-css"
          >
            <i className="fas fa-check-circle mr-2" />
            {isValidating ? 'Validating...' : 'Validate CSS'}
          </Button>
        </div>
      </div>
    );
  }

  // Both mode
  const htmlStats = getCharacterCount(htmlValue);
  const cssStats = getCharacterCount(cssValue);
  const htmlOverLimit = htmlStats.bytes > 204800;
  const cssOverLimit = cssStats.bytes > 204800;

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <label htmlFor="both-html-input" className="text-lg font-semibold text-foreground">
            HTML Code
          </label>
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadExample('html')}
            data-testid="load-html-example"
          >
            <Download className="w-4 h-4 mr-2" />
            Load Example
          </Button>
        </div>
        
        <Textarea
          id="both-html-input"
          placeholder="Paste your HTML code here..."
          value={htmlValue}
          onChange={(e) => onHtmlChange?.(e.target.value)}
          className="font-mono text-sm min-h-48 resize-y"
          data-testid="both-html-input"
        />
        
        <div className="mt-2">
          <span className={`text-xs ${htmlOverLimit ? 'text-destructive' : 'text-muted-foreground'}`}>
            {formatBytes(htmlStats.bytes)} • {htmlStats.chars.toLocaleString()} characters
          </span>
        </div>
      </div>
      
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <label htmlFor="both-css-input" className="text-lg font-semibold text-foreground">
            CSS Code
          </label>
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadExample('css')}
            data-testid="load-css-example"
          >
            <Download className="w-4 h-4 mr-2" />
            Load Example
          </Button>
        </div>
        
        <Textarea
          id="both-css-input"
          placeholder="Paste your CSS code here..."
          value={cssValue}
          onChange={(e) => onCssChange?.(e.target.value)}
          className="font-mono text-sm min-h-48 resize-y"
          data-testid="both-css-input"
        />
        
        <div className="mt-2">
          <span className={`text-xs ${cssOverLimit ? 'text-destructive' : 'text-muted-foreground'}`}>
            {formatBytes(cssStats.bytes)} • {cssStats.chars.toLocaleString()} characters
          </span>
        </div>
      </div>
      
      <div className="flex justify-end">
        <Button 
          onClick={onValidate}
          disabled={
            isValidating || 
            !htmlValue.trim() || 
            !cssValue.trim() || 
            htmlOverLimit || 
            cssOverLimit
          }
          data-testid="validate-both"
        >
          <i className="fas fa-check-circle mr-2" />
          {isValidating ? 'Validating...' : 'Validate Both'}
        </Button>
      </div>
    </div>
  );
}
