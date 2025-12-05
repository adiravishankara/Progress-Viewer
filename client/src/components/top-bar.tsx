import { ChevronLeft, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface TopBarProps {
  title: string;
  onBack?: () => void;
  menuItems?: { label: string; onClick: () => void; destructive?: boolean }[];
}

export function TopBar({ title, onBack, menuItems }: TopBarProps) {
  return (
    <header 
      className="fixed top-0 left-0 right-0 h-14 bg-card border-b border-card-border z-50 flex items-center justify-between px-2 gap-2"
      data-testid="top-bar"
    >
      <div className="flex items-center gap-1 min-w-0 flex-1">
        {onBack && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            data-testid="button-back"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
        )}
        <h1 
          className="text-lg font-semibold truncate"
          data-testid="text-title"
        >
          {title}
        </h1>
      </div>
      
      {menuItems && menuItems.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              data-testid="button-menu"
            >
              <MoreVertical className="w-5 h-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {menuItems.map((item, index) => (
              <DropdownMenuItem
                key={index}
                onClick={item.onClick}
                className={item.destructive ? 'text-destructive' : undefined}
                data-testid={`menu-item-${index}`}
              >
                {item.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </header>
  );
}
