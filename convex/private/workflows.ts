import { ConvexError, v } from "convex/values";
import { generateSlug } from "random-word-slugs";
import { components } from "../_generated/api";
import { mutation, query } from "../_generated/server";

export const create = mutation({
	args: {},
	handler: async (ctx) => {
		const user = await ctx.auth.getUserIdentity();
		if (user === null) {
			throw new ConvexError({
				code: "UNAUTHORIZED",
				message: "User not found",
			});
		}
		const organizationId = await ctx.runQuery(
			components.betterAuth.organizations.getUserMembership,
			{
				userId: user.subject,
			}
		);

		if (!organizationId) {
			throw new ConvexError({
				code: "NOT_FOUND",
				message: "Organization ID not found",
			});
		}

		const workflowId = await ctx.db.insert("workflow", {
			name: generateSlug(3),
			organizationId,
		});

		return workflowId;
	},
});

export const remove = mutation({
	args: {
		workflowId: v.id("workflow"),
	},
	handler: async (ctx, args) => {
		const user = await ctx.auth.getUserIdentity();
		if (user === null) {
			throw new ConvexError({
				code: "UNAUTHORIZED",
				message: "User not found",
			});
		}
		const organizationId = await ctx.runQuery(
			components.betterAuth.organizations.getUserMembership,
			{
				userId: user.subject,
			}
		);

		if (!organizationId) {
			throw new ConvexError({
				code: "NOT_FOUND",
				message: "Organization ID not found",
			});
		}

		const workflow = await ctx.db.get(args.workflowId);
		if (!workflow) {
			throw new ConvexError({
				code: "NOT_FOUND",
				message: "Workflow not found",
			});
		}

		if (workflow.organizationId !== organizationId) {
			throw new ConvexError({
				code: "FORBIDDEN",
				message: "Cannot delete workflow in another organization",
			});
		}

		await ctx.db.delete(args.workflowId);
	},
});

export const update = mutation({
	args: {
		workflowId: v.id("workflow"),
		name: v.string(),
	},
	handler: async (ctx, args) => {
		const user = await ctx.auth.getUserIdentity();
		if (user === null) {
			throw new ConvexError({
				code: "UNAUTHORIZED",
				message: "User not found",
			});
		}
		const organizationId = await ctx.runQuery(
			components.betterAuth.organizations.getUserMembership,
			{
				userId: user.subject,
			}
		);

		if (!organizationId) {
			throw new ConvexError({
				code: "NOT_FOUND",
				message: "Organization ID not found",
			});
		}

		const workflow = await ctx.db.get(args.workflowId);
		if (!workflow) {
			throw new ConvexError({
				code: "NOT_FOUND",
				message: "Workflow not found",
			});
		}

		if (workflow.organizationId !== organizationId) {
			throw new ConvexError({
				code: "FORBIDDEN",
				message: "Cannot delete workflow in another organization",
			});
		}

		await ctx.db.patch(args.workflowId, {
			name: args.name,
		});
	},
});

export const getOne = query({
	args: { workflowId: v.id("workflow") },
	handler: async (ctx, args) => {
		const user = await ctx.auth.getUserIdentity();
		if (user === null) {
			throw new ConvexError({
				code: "UNAUTHORIZED",
				message: "User not found",
			});
		}
		const organizationId = await ctx.runQuery(
			components.betterAuth.organizations.getUserMembership,
			{
				userId: user.subject,
			}
		);

		if (!organizationId) {
			throw new ConvexError({
				code: "NOT_FOUND",
				message: "Organization ID not found",
			});
		}

		const workflow = await ctx.db.get(args.workflowId);
		if (!workflow) {
			throw new ConvexError({
				code: "NOT_FOUND",
				message: "Workflow not found",
			});
		}

		if (workflow.organizationId !== organizationId) {
			throw new ConvexError({
				code: "FORBIDDEN",
				message: "Cannot delete workflow in another organization",
			});
		}

		return workflow;
	},
});

export const getMany = query({
	args: {},
	handler: async (ctx) => {
		const user = await ctx.auth.getUserIdentity();
		if (user === null) {
			throw new ConvexError({
				code: "UNAUTHORIZED",
				message: "User not found",
			});
		}
		const organizationId = await ctx.runQuery(
			components.betterAuth.organizations.getUserMembership,
			{
				userId: user.subject,
			}
		);

		if (!organizationId) {
			throw new ConvexError({
				code: "NOT_FOUND",
				message: "Organization ID not found",
			});
		}

		const workflows = await ctx.db
			.query("workflow")
			.withIndex("by_organization_id", (q) =>
				q.eq("organizationId", organizationId)
			)
			.collect();

		return workflows;
	},
});
