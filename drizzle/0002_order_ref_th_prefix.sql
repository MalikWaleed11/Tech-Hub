-- New orders get TH- references (the business is now Tech-Hub). Existing CS- references stay valid.

ALTER TABLE "orders" DROP CONSTRAINT "orders_ref_format";--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_ref_format" CHECK ("orders"."ref" ~ '^(TH|CS)-[0-9]{5}$');