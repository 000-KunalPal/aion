import type { CheckFeaturePreview } from "autumn-js";

export const getPaywallContent = (preview?: CheckFeaturePreview) => {
	if (!preview) {
		return {
			title: "Feature Unavailable",
			message: "This feature is not available for your account.",
		};
	}

	const { scenario, products, feature_name } = preview;

	if (products.length === 0) {
		switch (scenario) {
			case "usage_limit":
				return {
					title: "Feature Unavailable",
					message: `You have reached the usage limit for ${feature_name}. Please contact us to increase your limit.`,
				};
			default:
				return {
					title: "Feature Unavailable",
					message:
						"This feature is not available for your account. Please contact us to enable it.",
				};
		}
	}

	const nextProduct = products[0];

	const isAddOn = nextProduct?.is_add_on;

	let title = "";
	if (nextProduct.free_trial) {
		title = `Start trial for ${nextProduct.name}`;
	} else if (nextProduct.is_add_on) {
		title = `Purchase ${nextProduct.name}`;
	} else {
		title = `Upgrade to ${nextProduct.name}`;
	}

	let message = "";
	if (isAddOn) {
		message = `Please purchase the ${nextProduct.name} add-on to continue using ${feature_name}.`;
	} else {
		message = `Please upgrade to the ${nextProduct.name} plan to continue using ${feature_name}.`;
	}

	switch (scenario) {
		case "usage_limit":
			return {
				title,
				message: `You have reached the usage limit for ${feature_name}. ${message}`,
			};
		case "feature_flag":
			return {
				title,
				message: `This feature is not available for your account. ${message}`,
			};
		default:
			return {
				title: "Feature Unavailable",
				message: "This feature is not available for your account.",
			};
	}
};
