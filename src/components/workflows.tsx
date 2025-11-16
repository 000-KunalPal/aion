import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useNavigate } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { useState } from "react";
import { EntityContainer, EntityHeader } from "./entity-components";

export const WorkflowsList = ({
	workflows,
}: {
	workflows: {
		_id: Id<"workflow">;
		_creationTime: number;
		name: string;
		organizationId: string;
	}[];
}) => (
	<div className="flex flex-1 items-center justify-center">
		<p>{JSON.stringify(workflows, null, 2)}</p>
	</div>
);

export const WorkflowsHeader = ({ disabled }: { disabled?: boolean }) => {
	const createWorkflow = useMutation(api.private.workflows.create);
	const [isCreating, setIsCreating] = useState(false);
	const navigate = useNavigate();

	const handleCreate = async () => {
		setIsCreating(true);
		try {
			const workflowId = await createWorkflow();
			await navigate({
				to: "/workflows/$workflowId",
				params: {
					workflowId,
				},
			});
		} catch (error) {
			console.error("Failed to create workflow:", error);
		} finally {
			setIsCreating(false);
		}
	};

	return (
		<EntityHeader
			description="Create and manage your workflows"
			disabled={disabled}
			isCreating={isCreating}
			newButtonLabel="New workflow"
			onNew={handleCreate}
			title="Workflows"
		/>
	);
};

export const WorkflowsContainer = ({
	children,
}: {
	children: React.ReactNode;
}) => (
	<EntityContainer header={<WorkflowsHeader />} pagination={null} search={null}>
		{children}
	</EntityContainer>
);
