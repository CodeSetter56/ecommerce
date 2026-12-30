"use client";
import { Tabs } from "radix-ui";

const trigger = "min-h-12 border-b-2 border-transparent px-4 font-medium text-muted-foreground data-[state=active]:border-primary data-[state=active]:text-primary";

export function ProductTabs({ description, details }: { description: string; details: [string, string][] }) {
  return <Tabs.Root defaultValue="description" className="mt-10">
    <Tabs.List aria-label="Product information" className="flex gap-2 border-b">
      <Tabs.Trigger value="description" className={trigger}>Description</Tabs.Trigger>
      <Tabs.Trigger value="details" className={trigger}>Details</Tabs.Trigger>
    </Tabs.List>
    <Tabs.Content value="description" className="py-5"><p className="max-w-3xl whitespace-pre-line wrap-anywhere leading-7">{description || "No description has been added for this product."}</p></Tabs.Content>
    <Tabs.Content value="details" className="py-5"><dl className="grid max-w-md grid-cols-[auto_1fr] gap-x-10 gap-y-2 text-sm">{details.map(([term, value]) => <div key={term} className="contents"><dt className="text-muted-foreground">{term}</dt><dd className="font-medium">{value}</dd></div>)}</dl></Tabs.Content>
  </Tabs.Root>;
}
