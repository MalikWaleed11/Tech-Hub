"use client";

import { useState } from "react";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Button, IconButton } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/display";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { ArrowRightIcon, CopyIcon } from "@/components/ui/icons";
import { Dialog, DialogContent, DialogTrigger, SheetContent } from "@/components/ui/overlay";
import { AnimatedNumber } from "@/components/ui/price";
import { Chip, ChipGroup, Radio, RadioGroup } from "@/components/ui/radio";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast-store";
import { Toggletip } from "@/components/ui/toggletip";
import { Tooltip, TooltipProvider } from "@/components/ui/tooltip";
import { formatUsd } from "@/core/money";

export function Playground() {
  const [total, setTotal] = useState(40000);
  const [touched, setTouched] = useState(false);
  const [biz, setBiz] = useState("");

  return (
    <TooltipProvider>
      <div className="grid gap-8 lg:grid-cols-2">
        <Card className="flex flex-col gap-5 p-6">
          <h3 className="text-lg">Buttons</h3>
          <div className="flex flex-wrap gap-3">
            <Button>
              Start your order <ArrowRightIcon size={18} className="flip-rtl" />
            </Button>
            <Button variant="secondary">See prices</Button>
            <Button variant="ghost">Ghost</Button>
            <Button loading>Sending</Button>
            <Button disabled>Disabled</Button>
            <Button variant="danger">Decline</Button>
            <IconButton label="Copy" variant="secondary">
              <CopyIcon />
            </IconButton>
          </div>
          <div className="flex flex-wrap gap-3 rounded-lg bg-deep p-4">
            <Button variant="inverse">Inverse</Button>
            <Button variant="inverse-outline">Inverse outline</Button>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </div>
        </Card>

        <Card className="flex flex-col gap-5 p-6">
          <h3 className="text-lg">Fields</h3>
          <Field
            label="Business name"
            required
            error={touched && !biz.trim() ? "Add your business name so I know who the site is for." : null}
          >
            <Input
              value={biz}
              onChange={(e) => setBiz(e.target.value)}
              onBlur={() => setTouched(true)}
              autoComplete="organization"
              enterKeyHint="next"
              placeholder="Ember & Salt"
            />
          </Field>
          <Field label="Your name" optionalLabel="(optional)" hint="So I know what to call you.">
            <Input autoComplete="name" />
          </Field>
          <Field label="Website type">
            <Select defaultValue="business">
              <option value="landing">Landing page</option>
              <option value="business">Business website</option>
            </Select>
          </Field>
          <Field label="Notes" optionalLabel="(optional)">
            <Textarea placeholder="Pages you need, your deadline, sites you like…" />
          </Field>
        </Card>

        <Card className="flex flex-col gap-4 p-6">
          <h3 className="text-lg">Choices</h3>
          <div className="flex flex-col">
            <Checkbox id="pg-copy" label="I write all the text" aside="+$50" defaultChecked />
            <Checkbox id="pg-seo" label="Google search setup (SEO)" locked lockedLabel="Included" />
            <Checkbox
              id="pg-logo"
              label="Logo design"
              description="Three directions, two rounds of changes."
              aside="+$60"
            />
          </div>
          <RadioGroup defaultValue="discord" aria-label="Reply channel">
            <Radio id="pg-r1" value="discord" label="Discord" />
            <Radio id="pg-r2" value="whatsapp" label="WhatsApp" />
          </RadioGroup>
          <ChipGroup defaultValue="email" aria-label="Reply channel (chips)">
            <Chip value="discord">Discord</Chip>
            <Chip value="whatsapp">WhatsApp</Chip>
            <Chip value="email">Email</Chip>
          </ChipGroup>
          <Switch id="pg-care" label="Care plan" description="$20 a month after launch" />
        </Card>

        <Card className="flex flex-col gap-4 p-6">
          <h3 className="text-lg">Tabs</h3>
          <Tabs defaultValue="small">
            <TabsList aria-label="Price groups">
              <TabsTrigger value="small">Start small</TabsTrigger>
              <TabsTrigger value="business">Business</TabsTrigger>
              <TabsTrigger value="sell">Sell and publish</TabsTrigger>
            </TabsList>
            <TabsContent value="small" className="pt-4 text-ink-2">
              Event page, portfolio, landing page.
            </TabsContent>
            <TabsContent value="business" className="pt-4 text-ink-2">
              Business, restaurant, booking, redesign.
            </TabsContent>
            <TabsContent value="sell" className="pt-4 text-ink-2">
              Online store, blog.
            </TabsContent>
          </Tabs>
          <h3 className="mt-4 text-lg">Accordion</h3>
          <Accordion type="single" collapsible>
            <AccordionItem value="a" title="Do I own the website?">
              Yes. The domain and the site are yours.
            </AccordionItem>
            <AccordionItem value="b" title="What if I'm not happy?">
              You see the design before you pay the deposit.
            </AccordionItem>
          </Accordion>
        </Card>

        <Card className="flex flex-col gap-4 p-6">
          <h3 className="text-lg">Overlays</h3>
          <div className="flex flex-wrap items-center gap-3">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="secondary">Open dialog</Button>
              </DialogTrigger>
              <DialogContent
                title="Decline this order?"
                description="I'll send a polite message. You can't undo this."
              >
                <div className="flex justify-end gap-3">
                  <Button variant="ghost">Keep it</Button>
                  <Button variant="danger">Decline</Button>
                </div>
              </DialogContent>
            </Dialog>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="secondary">Open sheet</Button>
              </DialogTrigger>
              <SheetContent title="Your order" description="Business website and 2 extras">
                <p className="pb-6 text-ink-2">The summary lives here on phones.</p>
              </SheetContent>
            </Dialog>
            <Tooltip content="Copies the message to your clipboard">
              <Button variant="ghost">Hover me</Button>
            </Tooltip>
            <span className="inline-flex items-center gap-1">
              SEO
              <Toggletip label="What is SEO?">
                Setting up your site so Google understands it and shows it for searches like yours.
              </Toggletip>
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="secondary"
              onClick={() =>
                toast({
                  title: "Deposit marked as paid",
                  tone: "success",
                  action: { label: "Undo", onClick: () => toast({ title: "Undone" }) },
                })
              }
            >
              Toast with undo
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                toast({
                  title: "Couldn't reach Discord",
                  description: "I'll try again in 5 minutes.",
                  tone: "danger",
                })
              }
            >
              Error toast
            </Button>
          </div>
        </Card>

        <Card className="flex flex-col gap-4 p-6">
          <h3 className="text-lg">Animated total</h3>
          <p className="font-display text-4xl font-light">
            <AnimatedNumber value={total} format={(n) => formatUsd(Math.round(n / 100) * 100)} />
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setTotal((t) => t + 6000)}>
              Add logo
            </Button>
            <Button variant="secondary" onClick={() => setTotal((t) => Math.max(0, t - 6000))}>
              Remove
            </Button>
          </div>
        </Card>
      </div>
    </TooltipProvider>
  );
}
