export function Loading({ message = "Running official W3C checks..." }: { message?: string }) {
  return (
    <div className="p-6 text-center" data-testid="loading-state">
      <div 
        className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-primary rounded-full mb-4" 
        role="status" 
        aria-label="Loading"
      />
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
