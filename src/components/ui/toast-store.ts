/**
 * Toast messages: a tiny store any client code can call (toast({...})). The visual part (toaster.tsx) is loaded
 * separately, after the page is interactive, so pages don't pay for it up front.
 */
export interface ToastInput {
  title: string;
  description?: string;
  tone?: "neutral" | "success" | "danger";
  /** A button inside the toast, e.g. Undo. */
  action?: { label: string; onClick: () => void };
  /** Milliseconds before it closes on its own. */
  duration?: number;
  /** Called when the toast closes without its action being used. */
  onExpire?: () => void;
}

export type Item = ToastInput & { id: number; open: boolean; acted?: boolean };
type Listener = (items: Item[]) => void;

let items: Item[] = [];

export function getItems(): Item[] {
  return items;
}

export function subscribe(l: Listener): () => void {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
let nextId = 1;
const listeners = new Set<Listener>();
const emit = () => {
  for (const l of listeners) l(items);
};

/** Show a toast from anywhere in client code. Returns a function that closes it. */
export function toast(input: ToastInput): () => void {
  const id = nextId++;
  items = [...items, { ...input, id, open: true }].slice(-4);
  emit();
  return () => close(id);
}

export function close(id: number, acted = false) {
  items = items.map((t) => (t.id === id ? { ...t, open: false, acted: t.acted || acted } : t));
  emit();
  setTimeout(() => {
    items = items.filter((t) => t.id !== id);
    emit();
  }, 300);
}
