import { api } from "@convex/_generated/api";
import { convexQuery } from "@convex-dev/react-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { WorkflowsContainer, WorkflowsList } from "@/components/workflows";

export const Route = createFileRoute(
	"/(app)/_dashboard/(automation)/_automation/workflows"
)({
	component: DashboardComponent,
	beforeLoad: async (opts) => {
		await opts.context.queryClient.prefetchQuery(
			convexQuery(api.private.workflows.getMany, {})
		);
	},
});

function DashboardComponent() {
	const { data: workflows } = useSuspenseQuery(
		convexQuery(api.private.workflows.getMany, {})
	);

	return (
		<WorkflowsContainer>
			<WorkflowsList workflows={workflows} />
		</WorkflowsContainer>
	);
}
