"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyButton } from "./order-actions";

/** Ready-to-send messages with this client's details filled in. Edit the wording in src/config/messages.ts. */
export function MessageTemplates({
  templates,
  initial,
}: {
  templates: { id: string; label: string; text: string }[];
  initial: string;
}) {
  const [value, setValue] = useState(initial);
  return (
    <Tabs value={value} onValueChange={setValue}>
      <TabsList aria-label="Message templates" className="mb-3 flex w-full flex-wrap rounded-2xl!">
        {templates.map((t) => (
          <TabsTrigger key={t.id} value={t.id} className="text-xs sm:text-sm">
            {t.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {templates.map((t) => (
        <TabsContent key={t.id} value={t.id} className="flex flex-col gap-3">
          <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-md border border-line bg-bg p-4 font-sans text-sm leading-relaxed">
            {t.text}
          </pre>
          <div>
            <CopyButton text={t.text} label="Copy message" />
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
