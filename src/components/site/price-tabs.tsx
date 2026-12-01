"use client";

import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/disclosure";

export function PriceTabs({
  tabs,
  defaultTab,
  label,
}: {
  tabs: { id: string; label: string; count: number; content: ReactNode }[];
  defaultTab: string;
  label: string;
}) {
  return (
    <Tabs defaultValue={defaultTab}>
      <TabsList aria-label={label} className="mb-6 w-full sm:w-auto">
        {tabs.map((tab) => (
          <TabsTrigger key={tab.id} value={tab.id} className="flex-1 sm:flex-none">
            {tab.label}
            <span className="num ms-2 text-xs font-medium text-ink-3">{tab.count}</span>
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent key={tab.id} value={tab.id} forceMount className="data-[state=inactive]:hidden">
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
