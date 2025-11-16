import { Link } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";
import { Button } from "./ui/button";

type EntityHeaderProps = {
	title: string;
	description?: string;
	newButtonLabel?: string;
	disabled?: boolean;
	isCreating?: boolean;
} & (
	| { onNew: () => void; newButtonHref?: never }
	| { newButtonHref: string; onNew?: never }
	| { onNew?: never; newButtonHref?: never }
);

type EntityContainerProps = {
	children: React.ReactNode;
	header?: React.ReactNode;
	search?: React.ReactNode;
	pagination?: React.ReactNode;
};

export const EntityHeader = ({
	title,
	description,
	onNew,
	newButtonHref,
	newButtonLabel,
	disabled,
	isCreating,
}: EntityHeaderProps) => (
	<div className="flex flex-row items-center justify-between gap-x-4">
		<div className="flex flex-col">
			<h1 className="font-semibold text-lg md:text-xl">{title}</h1>
			{description && (
				<p className="text-muted-foreground text-xs md:text-sm">
					{description}
				</p>
			)}
		</div>
		{onNew && !newButtonHref && (
			<Button disabled={isCreating || disabled} onClick={onNew} size="sm">
				<PlusIcon className="size-4" />
				{newButtonLabel}
			</Button>
		)}
		{newButtonHref && !onNew && (
			<Button asChild size="sm">
				<Link to={newButtonHref}>
					<PlusIcon className="size-4" />
					{newButtonLabel}
				</Link>
			</Button>
		)}
	</div>
);

export const EntityContainer = ({
	children,
	header,
	pagination,
	search,
}: EntityContainerProps) => (
	<div className="h-full p-4 md:px-10 md:py-6">
		<div className="mx-auto flex h-full w-full max-w-7xl flex-col gap-y-8">
			{header}
			<div className="flex h-full flex-col gap-y-4">
				{search}
				{children}
			</div>
			{pagination}
		</div>
	</div>
);
