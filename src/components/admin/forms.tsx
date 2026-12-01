"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  eraseClientAction,
  importFallbackAction,
  leadStatusAction,
  notesAction,
  retryNotificationsAction,
  reviewAction,
  testAlertAction,
} from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/overlay";
import { toast } from "@/components/ui/toast-store";

type R = { ok: true; message?: string; link?: string | null } | { ok: false; error: string };

function useAction() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<R>, success = "Done") =>
    start(async () => {
      const r = await fn();
      if (r.ok) toast({ title: r.message ?? success, tone: "success" });
      else toast({ title: "Couldn't do that", description: r.error, tone: "danger" });
      router.refresh();
      if (r.ok && r.link?.startsWith("/admin")) router.push(r.link);
    });
  return { pending, run };
}

export function NotesForm({ orderId, initial }: { orderId: string; initial: string }) {
  const [notes, setNotes] = useState(initial);
  const { pending, run } = useAction();
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => notesAction(orderId, notes), "Notes saved");
      }}
    >
      <Field label="Private notes" hint="Only you see these. Never shown to the client.">
        <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} maxLength={5000} />
      </Field>
      <Button type="submit" variant="secondary" size="sm" loading={pending} className="self-start">
        Save notes
      </Button>
    </form>
  );
}

export function EraseClient({ clientId, business }: { clientId: string; business: string }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const { pending, run } = useAction();
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="danger" size="sm">
          Erase this client's data
        </Button>
      </DialogTrigger>
      <DialogContent
        title={`Erase ${business}'s personal data?`}
        description="Their name, contact details, notes, files and review are deleted. Order amounts and payments stay for your records. This can't be undone."
      >
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            setOpen(false);
            run(() => eraseClientAction(clientId, text));
          }}
        >
          <Field label='Type "ERASE" to confirm'>
            <Input value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" />
          </Field>
          <div className="flex justify-end gap-2">
            <DialogClose asChild>
              <Button variant="ghost">Keep it</Button>
            </DialogClose>
            <Button type="submit" variant="danger" disabled={text !== "ERASE"} loading={pending}>
              Erase
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function LeadStatus({ leadId, status }: { leadId: string; status: string }) {
  const { pending, run } = useAction();
  return (
    <div className="flex items-center gap-2 text-sm">
      <Select
        aria-label="Lead status"
        defaultValue={status}
        disabled={pending}
        onChange={(e) => run(() => leadStatusAction(leadId, e.target.value), "Lead updated")}
        className="min-h-10 py-1.5 text-sm"
      >
        <option value="new">New</option>
        <option value="contacted">Contacted</option>
        <option value="converted">Became an order</option>
        <option value="closed">Closed</option>
      </Select>
    </div>
  );
}

export function ReviewToggle({
  reviewId,
  approved,
  allowed,
}: {
  reviewId: string;
  approved: boolean;
  allowed: boolean;
}) {
  const { pending, run } = useAction();
  if (!allowed) return <span className="text-sm text-ink-3">No permission to publish</span>;
  return (
    <Button
      size="sm"
      variant={approved ? "secondary" : "primary"}
      loading={pending}
      onClick={() => run(() => reviewAction(reviewId, !approved))}
    >
      {approved ? "Hide from site" : "Show on site"}
    </Button>
  );
}

export function RetryAlerts({ ids }: { ids?: string[] }) {
  const { pending, run } = useAction();
  return (
    <Button
      size="sm"
      variant="secondary"
      loading={pending}
      onClick={() => run(() => retryNotificationsAction(ids))}
    >
      Retry now
    </Button>
  );
}

export function TestAlert() {
  const { pending, run } = useAction();
  return (
    <Button variant="secondary" loading={pending} onClick={() => run(() => testAlertAction())}>
      Send a test alert
    </Button>
  );
}

export function ImportFallback() {
  const [json, setJson] = useState("");
  const { pending, run } = useAction();
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => importFallbackAction(json));
      }}
    >
      <Field
        label="Import data"
        hint="Paste the JSON from a “NOT SAVED” Discord message or email (the part between the ``` marks)."
      >
        <Textarea
          value={json}
          onChange={(e) => setJson(e.target.value)}
          rows={5}
          className="font-mono text-sm"
        />
      </Field>
      <Button
        type="submit"
        variant="secondary"
        loading={pending}
        disabled={!json.trim()}
        className="self-start"
      >
        Import order
      </Button>
    </form>
  );
}
