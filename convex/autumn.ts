import { Autumn } from "@useautumn/convex";
import type { GenericQueryCtx } from "convex/server";
import { components } from "./_generated/api";
import type { DataModel } from "./_generated/dataModel";

export const autumn = new Autumn(components.autumn, {
	secretKey: process.env.AUTUMN_SECRET_KEY ?? "",
	identify: async (ctx: GenericQueryCtx<DataModel>) => {
		const user = await ctx.auth.getUserIdentity();
		if (!user) {
			return null;
		}

		const activeOrganization = await ctx.runQuery(
			components.betterAuth.organizations.getActiveOrganizationByUserId,
			{
				userId: user.subject,
			}
		);

		if (!activeOrganization) {
			return {
				customerId: user.subject,
				customerData: {
					name: user.name as string,
					email: user.email as string,
				},
			};
		}

		return {
			customerId: activeOrganization.activeOrganizationId,
			customerData: {
				name: activeOrganization.organization.name,
				email: user.email as string,
			},
		};
	},
});

/**
 * These exports are required for our react hooks and components
 */

export const {
	track,
	cancel,
	query,
	attach,
	check,
	checkout,
	usage,
	setupPayment,
	createCustomer,
	listProducts,
	billingPortal,
	createReferralCode,
	redeemReferralCode,
	createEntity,
	getEntity,
} = autumn.api();
