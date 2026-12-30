import { EmptyState, PageFrame, PageHeading } from "@/components/page-ui";
export default function NotFound() {
  return <PageFrame><PageHeading title="Page not found"/><EmptyState title="This page isn't available" description="The product or page you requested could not be found." href="/" action="Back to products"/></PageFrame>;
}
