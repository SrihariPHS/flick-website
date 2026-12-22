'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  content?: React.ReactNode;
  badge?: string | number;
}

export interface AnimatedTabsProps {
  tabs: TabItem[];
  defaultTab?: string;
  activeTab?: string;
  onChange?: (tabId: string) => void;
  className?: string;
  tabsContainerClassName?: string;
  renderContent?: boolean;
  layoutId?: string;
  /** The panel these tabs control, when it is drawn elsewhere. */
  panelId?: string;
  variant?: 'default' | 'glass' | 'pill';
}

export const AnimatedTabs: React.FC<AnimatedTabsProps> = ({
  tabs,
  defaultTab,
  activeTab: controlledActiveTab,
  onChange,
  className,
  tabsContainerClassName,
  renderContent = true,
  panelId,
  layoutId: customLayoutId,
  variant = 'default',
}) => {
  const [internalActiveTab, setInternalActiveTab] = useState<string>(defaultTab || tabs[0]?.id || '');
  const activeTab = controlledActiveTab !== undefined ? controlledActiveTab : internalActiveTab;
  const uniqueId = React.useId();
  const indicatorLayoutId = customLayoutId || `active-tab-indicator-${uniqueId}`;

  React.useEffect(() => {
    if (defaultTab && controlledActiveTab === undefined) {
      setInternalActiveTab(defaultTab);
    }
  }, [defaultTab, controlledActiveTab]);

  const handleTabClick = (tabId: string) => {
    if (controlledActiveTab === undefined) {
      setInternalActiveTab(tabId);
    }
    onChange?.(tabId);
  };

  const currentTabObj = tabs.find((t) => t.id === activeTab);
  const isGlass = variant === 'glass' || variant === 'pill';

  return (
    <div className={cn(className)}>
      <div
        role="tablist"
        data-glass={isGlass ? "" : undefined}
        data-white="0.6"
        aria-label="Things to ask" aria-orientation="vertical"
        className={cn(
          'flex flex-col gap-1.5 select-none',
          isGlass
            ? 'glass p-2 rounded-[28px]'
            : 'p-1 rounded-lg bg-surface-raised border border-border dark:bg-surface dark:border-border',
          tabsContainerClassName
        )}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`${uniqueId}-tab-${tab.id}`}
              role="tab"
              aria-selected={isActive}
              aria-controls={panelId ?? `${uniqueId}-panel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => handleTabClick(tab.id)}
              onKeyDown={(event) => {
                const currentIndex = tabs.findIndex((item) => item.id === tab.id);
                let nextIndex = currentIndex;
                if (event.key === 'ArrowDown') nextIndex = (currentIndex + 1) % tabs.length;
                else if (event.key === 'ArrowUp') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
                else if (event.key === 'Home') nextIndex = 0;
                else if (event.key === 'End') nextIndex = tabs.length - 1;
                else return;
                event.preventDefault();
                const nextTab = tabs[nextIndex];
                if (nextTab) {
                  handleTabClick(nextTab.id);
                  document.getElementById(`${uniqueId}-tab-${nextTab.id}`)?.focus();
                }
              }}
              className={cn(
                'relative text-left text-[clamp(17px,1.45vw,20px)] tracking-[-0.015em] font-medium transition-colors duration-500 flex items-center gap-2 cursor-pointer',
                isGlass
                  ? 'min-h-[52px] px-5 py-2.5 rounded-[22px]'
                  : 'px-3.5 py-1.5 rounded-md',
                isActive
                  ? 'text-white'
                  : 'text-text-muted hover:text-text-primary'
              )}
            >
              {isActive && (
                <motion.div
                  layoutId={indicatorLayoutId}
                  className={cn(
                    'absolute inset-0 shadow-xs',
                    isGlass
                      ? 'bg-blue rounded-[20px]'
                      : 'rounded-md bg-surface border border-border-hover dark:bg-surface-raised dark:border-border'
                  )}
                  transition={motionTransitions.springMorph}
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                {tab.icon && <span>{tab.icon}</span>}
                {tab.label}
                {tab.badge && (
                  <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-surface-hover border border-border text-text-secondary dark:bg-surface-raised dark:border-border dark:text-text-secondary">
                    {tab.badge}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {renderContent && (
        <div id={`${uniqueId}-panel-${activeTab}`} role="tabpanel" aria-labelledby={`${uniqueId}-tab-${activeTab}`} tabIndex={0} className="relative grid place-items-stretch rounded-[34px]">
          <AnimatePresence mode="wait">
            {currentTabObj?.content && (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 26, scale: 0.975 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -14, transition: { duration: 0.22 } }}
                transition={{ type: 'spring', stiffness: 60, damping: 20, mass: 1.1 }}
                className="grid"
              >
                {currentTabObj.content}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
