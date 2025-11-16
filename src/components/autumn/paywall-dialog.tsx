"use client";

import { usePaywall } from "autumn-js/react";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogTitle,
} from "@/components/ui/dialog";
import { getPaywallContent } from "@/lib/autumn/paywall-content";
import { cn } from "@/lib/utils";

export default function PaywallDialog(params?: {
	open: boolean;
	setOpen: (open: boolean) => void;
	featureId: string;
	entityId?: string;
}) {
	const { data: preview } = usePaywall({
		featureId: params?.featureId,
		entityId: params?.entityId,
	});

	if (!(params && preview)) {
		return null;
	}

	const { open, setOpen } = params;
	const { title, message } = getPaywallContent(preview);

	return (
		<Dialog onOpenChange={setOpen} open={open}>
			<DialogContent className="gap-0 overflow-hidden p-0 pt-4 text-foreground text-sm">
				<DialogTitle className={cn("px-6 font-bold text-xl")}>
					{title}
				</DialogTitle>
				<div className="my-2 px-6">{message}</div>
				<DialogFooter className="mt-4 flex flex-col justify-between gap-x-4 border-t bg-secondary py-2 pr-3 pl-6 sm:flex-row">
					<Button
						className="min-w-20 font-medium shadow transition"
						onClick={() => {
							setOpen(false);
						}}
						size="sm"
					>
						Confirm
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
