import StatusScreen from "@/components/StatusScreen";
export default function InvalidLink() {
  return <StatusScreen icon="link_off" title="This link isn’t valid" text="The greeting may have been deleted, or the link was mistyped. Double-check the link you received." actions={[{ label: "Create Your Own Wish", href: "/create", primary: true }, { label: "Go Home", href: "/" }]} />;
}
