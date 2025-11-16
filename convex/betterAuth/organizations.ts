import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";

export function slugifyOrganizationName(name: string): string {
	return name
		.toString()
		.normalize("NFKD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9\s-]/g, "")
		.replace(/\s+/g, "-")
		.replace(/-+/g, "-");
}

export const createOrganizationForUser = mutation({
	args: {
		userId: v.string(),
		userName: v.string(),
		userEmail: v.string(),
	},
	returns: v.id("organization"),
	handler: async (ctx, args) => {
		const existingMember = await ctx.db
			.query("member")
			.withIndex("userId", (q) => q.eq("userId", args.userId))
			.first();

		if (existingMember) {
			return existingMember.organizationId as Id<"organization">;
		}

		const slug = slugifyOrganizationName(
			args.userName || args.userEmail.split("@")[0]
		);

		const organizationId = await ctx.db.insert("organization", {
			name: `${args.userName}'s Organization`,
			slug,
			logo: null,
			createdAt: Date.now(),
			metadata: null,
		});

		await ctx.db.insert("member", {
			organizationId,
			userId: args.userId,
			role: "owner",
			createdAt: Date.now(),
		});

		return organizationId;
	},
});

export const getUserMembership = query({
	args: {
		userId: v.string(),
	},
	returns: v.union(v.null(), v.string()),
	handler: async (ctx, args) => {
		const membership = await ctx.db
			.query("member")
			.withIndex("userId", (q) => q.eq("userId", args.userId))
			.first();

		if (membership === null) {
			return null;
		}

		return membership.organizationId;
	},
});

export const getActiveOrganizationByUserId = query({
	args: {
		userId: v.string(),
	},
	returns: v.union(
		v.null(),
		v.object({
			activeOrganizationId: v.id("organization"),
			organization: v.object({
				_id: v.id("organization"),
				_creationTime: v.number(),
				logo: v.optional(v.union(v.string(), v.null())),
				metadata: v.optional(v.union(v.string(), v.null())),
				name: v.string(),
				createdAt: v.number(),
				slug: v.string(),
			}),
		})
	),
	handler: async (ctx, args) => {
		const userSession = await ctx.db
			.query("session")
			.withIndex("userId", (q) => q.eq("userId", args.userId))
			.unique();

		if (userSession === null || !userSession.activeOrganizationId) {
			return null;
		}

		const activeOrganizationId =
			userSession.activeOrganizationId as Id<"organization">;

		const organization = await ctx.db
			.query("organization")
			.withIndex("by_id", (q) => q.eq("_id", activeOrganizationId))
			.unique();

		if (!organization) {
			return null;
		}

		return {
			activeOrganizationId,
			organization,
		};
	},
});

export const setActiveOrganizationForUser = mutation({
	args: {
		sessionId: v.id("session"),
		organizationId: v.string(),
	},
	returns: v.null(),
	handler: async (ctx, args) => {
		await ctx.db.patch(args.sessionId, {
			activeOrganizationId: args.organizationId,
		});

		return null;
	},
});
