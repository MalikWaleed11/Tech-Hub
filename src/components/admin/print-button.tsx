"use client";

import { Button } from "@/components/ui/button";
import { DownloadIcon } from "@/components/ui/icons";

export function PrintButton() {
  return (
    <Button onClick={() => window.print()}>
      <DownloadIcon size={17} /> Print or save as PDF
    </Button>
  );
}
