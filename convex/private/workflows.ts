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
				message: "UNAUTHORIZED",
				code: 401,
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
				message: "User does not belong to any organization",
				code: 400,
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

		const workflowId = await ctx.db.delete(args.workflowId);
		return workflowId;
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

		const workflowId = await ctx.db.patch(args.workflowId, {
			name: args.name,
		});
		return workflowId;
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
