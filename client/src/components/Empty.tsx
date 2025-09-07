import { Code } from "lucide-react";

export function Empty() {
  return (
    <div className="p-6 text-center" data-testid="empty-state">
      <div className="mb-4">
        <Code className="w-16 h-16 mx-auto text-muted-foreground/50" />
      </div>
      <p className="text-sm text-muted-foreground mb-2">Ready to validate your code</p>
      <p className="text-xs text-muted-foreground">Paste your HTML or CSS and hit validate to get started.</p>
    </div>
  );
}
