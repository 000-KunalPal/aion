import { createFileRoute } from "@tanstack/react-router";
import PricingTable from "@/components/autumn/pricing-table";

export const Route = createFileRoute(
	"/(app)/_dashboard/(automation)/_automation/billing"
)({
	component: RouteComponent,
});

function RouteComponent() {
	return <PricingTable />;
}
