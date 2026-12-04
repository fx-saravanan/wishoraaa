import StatusScreen from "@/components/StatusScreen";
export default function NotFound() {
  return <StatusScreen icon="travel_explore" title="Page not found" text="The page you’re looking for doesn’t exist or has moved." actions={[{ label: "Go Home", href: "/", primary: true }, { label: "Create Wish", href: "/create" }]} />;
}
