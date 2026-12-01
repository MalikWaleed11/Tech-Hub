"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  type ActionResult,
  approveAction,
  cancelAction,
  carePaymentAction,
  declineAction,
  deliveredAction,
  depositPaidAction,
  paidInFullAction,
  shareDesignAction,
  startWorkAction,
} from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { CopyIcon } from "@/components/ui/icons";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/overlay";
import { toast } from "@/components/ui/toast-store";
import type { OrderStatus } from "@/core/order-status";

const UNDO_MS = 5000;

/**
 * The buttons for each legal next step. Status changes wait 5 seconds with an Undo toast before they're saved,
 * so a mis-tap costs nothing. Decline and cancel ask for confirmation instead.
 */
export function OrderActions({
  orderId,
  status,
  orderRef: ref,
}: {
  orderId: string;
  status: OrderStatus;
  orderRef: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [scheduled, setScheduled] = useState<string | null>(null);

  function finish(r: ActionResult, success: string) {
    if (r.ok) {
      toast({ title: r.message ?? success, tone: "success" });
      if (r.link) {
        navigator.clipboard?.writeText(r.link).then(
          () => toast({ title: "Payment link copied", description: r.link ?? undefined }),
          () => {},
        );
      }
      router.refresh();
    } else {
      toast({ title: "Couldn't do that", description: r.error, tone: "danger" });
    }
  }

  /** Runs `fn` after a short delay unless Undo is pressed. */
  function withUndo(label: string, fn: () => Promise<ActionResult>, success: string) {
    setScheduled(label);
    let cancelled = false;
    toast({
      title: `${label}…`,
      description: `${ref} will update in 5 seconds.`,
      duration: UNDO_MS,
      action: {
        label: "Undo",
        onClick: () => {
          cancelled = true;
          setScheduled(null);
          toast({ title: "Undone. Nothing changed." });
        },
      },
      onExpire: () => {
        if (cancelled) return;
        start(async () => {
          finish(await fn(), success);
          setScheduled(null);
        });
      },
    });
  }

  const busy = pending || scheduled !== null;

  return (
    <div className="flex flex-wrap gap-2">
      {status === "new" ? (
        <>
          <Button
            loading={busy}
            onClick={() => withUndo("Approving", () => approveAction(orderId), "Approved")}
          >
            Approve and create deposit link
          </Button>
          <Confirm
            title={`Decline ${ref}?`}
            description="The order closes and can't be reopened. Send the client the polite decline message from the templates below."
            confirmLabel="Decline order"
            onConfirm={() => start(async () => finish(await declineAction(orderId), "Declined"))}
          >
            <Button variant="danger" disabled={busy}>
              Decline
            </Button>
          </Confirm>
        </>
      ) : null}

      {status === "approved" ? (
        <PaidWithReference
          label="Mark deposit paid"
          busy={busy}
          onSubmit={(ref2) =>
            withUndo("Marking deposit paid", () => depositPaidAction(orderId, ref2), "Deposit marked as paid")
          }
        />
      ) : null}
      {status === "deposit_paid" ? (
        <Button
          loading={busy}
          onClick={() => withUndo("Starting work", () => startWorkAction(orderId), "Marked in progress")}
        >
          Start work
        </Button>
      ) : null}
      {status === "in_progress" ? (
        <Button
          loading={busy}
          onClick={() => withUndo("Marking delivered", () => deliveredAction(orderId), "Delivered")}
        >
          Mark delivered and create final payment link
        </Button>
      ) : null}
      {status === "delivered" ? (
        <PaidWithReference
          label="Mark paid in full"
          busy={busy}
          onSubmit={(ref2) =>
            withUndo("Marking paid in full", () => paidInFullAction(orderId, ref2), "Paid in full")
          }
        />
      ) : null}

      {["new", "approved", "deposit_paid", "in_progress", "delivered"].includes(status) ? (
        <Confirm
          title={`Cancel ${ref}?`}
          description="Use this if the client pulls out. Open payment links are voided. This can't be undone."
          confirmLabel="Cancel order"
          onConfirm={() => start(async () => finish(await cancelAction(orderId), "Cancelled"))}
        >
          <Button variant="ghost" disabled={busy}>
            Cancel order
          </Button>
        </Confirm>
      ) : null}
    </div>
  );
}

function PaidWithReference({
  label,
  busy,
  onSubmit,
}: {
  label: string;
  busy: boolean;
  onSubmit: (ref: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [reference, setReference] = useState("");
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button loading={busy}>{label}</Button>
      </DialogTrigger>
      <DialogContent title={label} description="Only do this after you've seen the money arrive in PayPal.">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            setOpen(false);
            onSubmit(reference);
          }}
        >
          <Field
            label="PayPal transaction ID"
            optionalLabel="(optional)"
            hint="From the payment details in PayPal. Helps you match it later."
          >
            <Input value={reference} onChange={(e) => setReference(e.target.value)} autoComplete="off" />
          </Field>
          <div className="flex justify-end gap-2">
            <DialogClose asChild>
              <Button variant="ghost">Not yet</Button>
            </DialogClose>
            <Button type="submit">Yes, it's paid</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Confirm({
  title,
  description,
  confirmLabel,
  onConfirm,
  children,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent title={title} description={description}>
        <div className="flex justify-end gap-2">
          <DialogClose asChild>
            <Button variant="ghost">Keep it</Button>
          </DialogClose>
          <Button
            variant="danger"
            onClick={() => {
              setOpen(false);
              onConfirm();
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ---------- Smaller forms on the order page ---------- */

export function DesignShare({ orderId, current }: { orderId: string; current: string | null }) {
  const router = useRouter();
  const [url, setUrl] = useState(current ?? "");
  const [pending, start] = useTransition();
  return (
    <form
      className="flex flex-col gap-3 sm:flex-row sm:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await shareDesignAction(orderId, url);
          toast(r.ok ? { title: r.message ?? "Saved", tone: "success" } : { title: r.error, tone: "danger" });
          router.refresh();
        });
      }}
    >
      <Field
        label="Link to the first design"
        hint="Figma, a preview URL… The client sees it on their status page and can approve it."
        className="flex-1"
      >
        <Input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          type="url"
          inputMode="url"
          placeholder="https://"
        />
      </Field>
      <Button type="submit" variant="secondary" loading={pending}>
        Share with client
      </Button>
    </form>
  );
}

export function CarePayment({ orderId }: { orderId: string }) {
  const router = useRouter();
  const now = new Date();
  const [period, setPeriod] = useState(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`);
  const [reference, setReference] = useState("");
  const [pending, start] = useTransition();
  return (
    <form
      className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await carePaymentAction(orderId, period, reference);
          toast(
            r.ok ? { title: "Care payment recorded", tone: "success" } : { title: r.error, tone: "danger" },
          );
          router.refresh();
        });
      }}
    >
      <Field label="Month">
        <Input type="month" value={period} onChange={(e) => setPeriod(e.target.value)} />
      </Field>
      <Field label="PayPal transaction ID" optionalLabel="(optional)">
        <Input value={reference} onChange={(e) => setReference(e.target.value)} />
      </Field>
      <Button type="submit" variant="secondary" loading={pending}>
        Record care payment
      </Button>
    </form>
  );
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          toast({ title: "Copied", tone: "success" });
        } catch {
          toast({ title: "Couldn't copy. Select the text and copy it by hand.", tone: "danger" });
        }
      }}
    >
      <CopyIcon size={16} />
      {label}
    </Button>
  );
}
