-- Integrity rules the database enforces on its own, so no bug in the app can break them.

-- 1. Order status changes. This list MUST match src/core/order-status.ts
--    (tests/integration/db-rules.test.ts checks every pair against both).
CREATE OR REPLACE FUNCTION enforce_order_rules() RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.status <> 'new' THEN
      RAISE EXCEPTION 'A new order must start with status "new", not "%"', NEW.status
        USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.status IS DISTINCT FROM OLD.status AND NOT (OLD.status::text, NEW.status::text) IN (
    ('new', 'approved'), ('new', 'declined'), ('new', 'cancelled'),
    ('approved', 'deposit_paid'), ('approved', 'cancelled'),
    ('deposit_paid', 'in_progress'), ('deposit_paid', 'cancelled'),
    ('in_progress', 'delivered'), ('in_progress', 'cancelled'),
    ('delivered', 'paid_in_full'), ('delivered', 'cancelled')
  ) THEN
    RAISE EXCEPTION 'Illegal order status change: % -> %', OLD.status, NEW.status
      USING ERRCODE = 'check_violation';
  END IF;

  -- What the client agreed to pay can never be edited after the order is placed.
  IF NEW.total_cents <> OLD.total_cents OR NEW.deposit_cents <> OLD.deposit_cents
     OR NEW.final_cents <> OLD.final_cents OR NEW.website_type <> OLD.website_type
     OR NEW.ref <> OLD.ref OR NEW.client_id <> OLD.client_id OR NEW.care_monthly_cents <> OLD.care_monthly_cents THEN
    RAISE EXCEPTION 'Order amounts, type, reference and client cannot be changed after the order is placed'
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END
$$ LANGUAGE plpgsql;
--> statement-breakpoint
CREATE TRIGGER orders_rules
  BEFORE INSERT OR UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION enforce_order_rules();
--> statement-breakpoint

-- 2. Append-only history. Deleting is allowed only inside a transaction that first runs
--    SET LOCAL app.allow_history_delete = 'on'  (the retention job and data erasure do this).
CREATE OR REPLACE FUNCTION forbid_history_change() RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'DELETE' AND current_setting('app.allow_history_delete', true) = 'on' THEN
    RETURN OLD;
  END IF;
  RAISE EXCEPTION '% is append-only: rows cannot be %d', TG_TABLE_NAME, lower(TG_OP)
    USING ERRCODE = 'check_violation';
END
$$ LANGUAGE plpgsql;
--> statement-breakpoint
CREATE TRIGGER order_events_append_only
  BEFORE UPDATE OR DELETE ON order_events
  FOR EACH ROW EXECUTE FUNCTION forbid_history_change();
--> statement-breakpoint
CREATE TRIGGER admin_audit_append_only
  BEFORE UPDATE OR DELETE ON admin_audit
  FOR EACH ROW EXECUTE FUNCTION forbid_history_change();
--> statement-breakpoint
CREATE TRIGGER order_items_frozen
  BEFORE UPDATE OR DELETE ON order_items
  FOR EACH ROW EXECUTE FUNCTION forbid_history_change();
