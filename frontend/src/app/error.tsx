"use client";
import { ErrorMessage, PageFrame, PageHeading } from "@/components/page-ui";
export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  return <PageFrame><PageHeading title="Something went wrong"/><ErrorMessage message="We couldn't load this page. Please try again." retry={retry}/></PageFrame>;
}
