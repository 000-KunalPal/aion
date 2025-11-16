import {
	type AuthFunctions,
	createClient,
	type GenericCtx,
} from "@convex-dev/better-auth";
import { convex } from "@convex-dev/better-auth/plugins";
import { betterAuth } from "better-auth";
import { organization } from "better-auth/plugins";
import { components, internal } from "./_generated/api";
import type { DataModel } from "./_generated/dataModel";
import { autumn } from "./autumn";
import authSchema from "./betterAuth/schema";

const siteUrl = process.env.SITE_URL ?? "http://localhost:3000";
if (!siteUrl) {
	throw new Error("SITE_URL environment variable is not set");
}

const authFunctions: AuthFunctions = internal.auth;

// The component client has methods needed for integrating Convex with Better Auth,
// as well as helper methods for general use.
export const authComponent = createClient<DataModel, typeof authSchema>(
	components.betterAuth,
	{
		local: {
			schema: authSchema,
		},
		authFunctions,
		triggers: {
			user: {
				onCreate: async (ctx, user) => {
					await ctx.runMutation(
						components.betterAuth.organizations.createOrganizationForUser,
						{
							userId: user._id,
							userEmail: user.email,
							userName: user.name,
						}
					);
				},
			},
			session: {
				onCreate: async (ctx, session) => {
					if (!session.activeOrganizationId) {
						const organizationId = await ctx.runQuery(
							components.betterAuth.organizations.getUserMembership,
							{
								userId: session.userId,
							}
						);

						if (organizationId) {
							await ctx.runMutation(
								components.betterAuth.organizations
									.setActiveOrganizationForUser,
								{
									sessionId: session._id,
									organizationId,
								}
							);
						}
					}
				},
			},
		},
	}
);

export const { onCreate, onUpdate, onDelete } = authComponent.triggersApi();

export const createAuth = (
	ctx: GenericCtx<DataModel>,
	{ optionsOnly } = { optionsOnly: false }
) => {
	return betterAuth({
		// disable logging when createAuth is called just to generate options.
		// this is not required, but there's a lot of noise in logs without it.
		logger: {
			disabled: optionsOnly,
		},
		baseURL: siteUrl,
		database: authComponent.adapter(ctx),
		socialProviders: {
			google: {
				clientId: process.env.GOOGLE_CLIENT_ID as string,
				clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
			},
		},
		plugins: [
			// The Convex plugin is required for Convex compatibility
			convex(),
			organization({
				allowUserToCreateOrganization: async (user) => {
					const activeOrganization = await ctx.runQuery(
						components.betterAuth.organizations.getActiveOrganizationByUserId,
						{
							userId: user.id,
						}
					);

					const { data, error } = await autumn.check(ctx, {
						featureId: "shared_projects",
						entityId: activeOrganization?.activeOrganizationId,
					});

					if (error || data === null) {
						return false;
					}

					return data.allowed;
				},
			}),
		],
	});
};
