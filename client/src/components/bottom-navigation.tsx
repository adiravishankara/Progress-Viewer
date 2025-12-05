import { Map, Layers, MapPin, FolderOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

type NavItem = 'projects' | 'viewer' | 'stages' | 'pins';

interface BottomNavigationProps {
  activeItem: NavItem;
  onItemClick: (item: NavItem) => void;
  disabled?: boolean;
}

const navItems: { id: NavItem; label: string; icon: typeof Map }[] = [
  { id: 'projects', label: 'Projects', icon: FolderOpen },
  { id: 'viewer', label: 'Viewer', icon: Map },
  { id: 'stages', label: 'Stages', icon: Layers },
  { id: 'pins', label: 'Pins', icon: MapPin },
];

export function BottomNavigation({ activeItem, onItemClick, disabled }: BottomNavigationProps) {
  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 h-16 bg-card border-t border-card-border z-50"
      data-testid="bottom-navigation"
    >
      <div className="flex h-full">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeItem === item.id;
          const isDisabled = disabled && item.id !== 'projects';
          
          return (
            <button
              key={item.id}
              onClick={() => !isDisabled && onItemClick(item.id)}
              disabled={isDisabled}
              className={cn(
                "flex-1 flex flex-col items-center justify-center gap-1 transition-colors",
                "hover-elevate active-elevate-2",
                isActive && "text-primary",
                !isActive && "text-muted-foreground",
                isDisabled && "opacity-40 cursor-not-allowed"
              )}
              data-testid={`nav-${item.id}`}
            >
              <Icon className="w-5 h-5" />
              <span className={cn(
                "text-xs",
                isActive && "font-semibold"
              )}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
