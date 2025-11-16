import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/(app)/_marketing/_marketing/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div>
			<Link to="/auth">Auth</Link>
			<Link to="/workflows">workflows</Link>
		</div>
	);
}
