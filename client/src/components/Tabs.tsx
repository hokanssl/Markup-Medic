import { cn } from "@/lib/utils";
import { ValidationMode } from "@/lib/types";

interface TabsProps {
  activeTab: ValidationMode;
  onTabChange: (tab: ValidationMode) => void;
}

export function Tabs({ activeTab, onTabChange }: TabsProps) {
  const tabs: Array<{ id: ValidationMode; label: string; icon: string }> = [
    { id: 'html', label: 'HTML', icon: 'fab fa-html5' },
    { id: 'css', label: 'CSS', icon: 'fab fa-css3-alt' },
    { id: 'both', label: 'Both', icon: 'fas fa-layer-group' }
  ];

  return (
    <nav className="flex space-x-1 bg-muted p-1 rounded-lg mb-6" role="tablist">
      {tabs.map(tab => (
        <button
          key={tab.id}
          role="tab"
          aria-selected={activeTab === tab.id}
          aria-controls={`${tab.id}-panel`}
          onClick={() => onTabChange(tab.id)}
          className={cn(
            "flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
            activeTab === tab.id
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
          data-testid={`tab-${tab.id}`}
        >
          <i className={`${tab.icon} mr-2`} />
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
