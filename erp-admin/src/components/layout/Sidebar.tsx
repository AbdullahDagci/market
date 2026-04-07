import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronDown, ChevronRight, Moon, Sun } from 'lucide-react';
import { cn } from '../../lib/utils/cn';
import { useSidebarStore } from '../../store/sidebarStore';
import { useThemeStore } from '../../store/themeStore';
import { useAuthStore } from '../../store/authStore';
import { sidebarNavConfig } from './SidebarNavConfig';
import { ScrollArea } from '../ui/scroll-area';
import { Separator } from '../ui/separator';
import { Button } from '../ui/button';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '../ui/tooltip';

export function Sidebar() {
  const { collapsed, toggle } = useSidebarStore();
  const { darkMode, toggleTheme } = useThemeStore();
  const { pathname } = useLocation();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const user = useAuthStore((s) => s.user);

  // Aktif route'a göre başlangıçta hangi grup açık olacak
  const activeGroupIndex = sidebarNavConfig.findIndex((group) =>
    group.items.some((item) => item.path === '/' ? pathname === '/' : pathname.startsWith(item.path))
  );
  const [openGroup, setOpenGroup] = useState<number>(activeGroupIndex >= 0 ? activeGroupIndex : 0);

  const handleGroupClick = (index: number) => {
    setOpenGroup((prev) => (prev === index ? -1 : index));
  };

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          'flex h-screen flex-col border-r bg-card transition-all duration-300',
          collapsed ? 'w-16' : 'w-64'
        )}
      >
        {/* Header */}
        <div className="flex h-14 items-center justify-between border-b px-3">
          {!collapsed && (
            <span className="text-lg font-bold text-primary">ERP Admin</span>
          )}
          <Button variant="ghost" size="icon" onClick={toggle} className="h-8 w-8">
            <ChevronLeft
              className={cn('h-4 w-4 transition-transform', collapsed && 'rotate-180')}
            />
          </Button>
        </div>

        {/* Navigation */}
        <ScrollArea className="flex-1 py-2">
          <nav className="space-y-0.5 px-2">
            {sidebarNavConfig.map((group, gi) => {
              const visibleItems = group.items.filter(
                (item) => !item.permission || hasPermission(item.permission)
              );
              if (visibleItems.length === 0) return null;

              const isOpen = openGroup === gi;
              const hasActiveItem = visibleItems.some((item) =>
                item.path === '/' ? pathname === '/' : pathname.startsWith(item.path)
              );

              // Grupsuz öğeler (Ana Sayfa gibi)
              if (!group.label) {
                return (
                  <div key={gi}>
                    {visibleItems.map((item) => {
                      const isActive = item.path === '/' ? pathname === '/' : pathname.startsWith(item.path);
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          className={cn(
                            'flex items-center gap-3 rounded-md px-2 py-2 text-sm font-medium transition-colors',
                            isActive
                              ? 'bg-primary/10 text-primary'
                              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                            collapsed && 'justify-center px-0'
                          )}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          {!collapsed && <span>{item.label}</span>}
                        </Link>
                      );
                    })}
                  </div>
                );
              }

              // Collapsed modda separator + tooltip
              if (collapsed) {
                return (
                  <div key={gi}>
                    {gi > 0 && <Separator className="my-2" />}
                    {visibleItems.map((item) => {
                      const isActive = item.path === '/' ? pathname === '/' : pathname.startsWith(item.path);
                      const Icon = item.icon;
                      return (
                        <Tooltip key={item.path}>
                          <TooltipTrigger asChild>
                            <Link
                              to={item.path}
                              className={cn(
                                'flex items-center justify-center rounded-md px-0 py-2 text-sm font-medium transition-colors',
                                isActive
                                  ? 'bg-primary/10 text-primary'
                                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                              )}
                            >
                              <Icon className="h-4 w-4 shrink-0" />
                            </Link>
                          </TooltipTrigger>
                          <TooltipContent side="right">
                            <p>{item.label}</p>
                          </TooltipContent>
                        </Tooltip>
                      );
                    })}
                  </div>
                );
              }

              // Accordion grup
              return (
                <div key={gi}>
                  <button
                    onClick={() => handleGroupClick(gi)}
                    className={cn(
                      'flex w-full items-center justify-between rounded-md px-2 py-2 text-xs font-semibold uppercase tracking-wider transition-colors',
                      hasActiveItem
                        ? 'text-primary'
                        : 'text-muted-foreground hover:text-foreground',
                      gi > 0 && 'mt-2'
                    )}
                  >
                    <span>{group.label}</span>
                    {isOpen ? (
                      <ChevronDown className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="space-y-0.5">
                      {visibleItems.map((item) => {
                        const isActive =
                          item.path === '/'
                            ? pathname === '/'
                            : pathname.startsWith(item.path);
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.path}
                            to={item.path}
                            className={cn(
                              'flex items-center gap-3 rounded-md px-2 py-1.5 pl-4 text-sm font-medium transition-colors',
                              isActive
                                ? 'bg-primary/10 text-primary'
                                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                            )}
                          >
                            <Icon className="h-4 w-4 shrink-0" />
                            <span>{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </ScrollArea>

        {/* Footer */}
        <div className="border-t p-2">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleTheme} className="h-8 w-8">
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            {!collapsed && user && (
              <span className="truncate text-xs text-muted-foreground">{user.fullName}</span>
            )}
          </div>
        </div>
      </aside>
    </TooltipProvider>
  );
}
