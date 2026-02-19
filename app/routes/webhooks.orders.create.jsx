import { authenticate } from "../shopify.server";

export const action = async ({ request }) => {
  try {
    const { payload } = await authenticate.webhook(request);

    const orderId = payload.id;
    const paymentMethod = payload.payment_gateway_names
      ? payload.payment_gateway_names[0]
      : "Unknown";
    const paymentStatus = payload.financial_status;

    let otpCount = 0;
    let subscriptionCount = 0;

    payload.line_items.forEach((item) => {
      const quantity = item.quantity;

      const property = item.properties.find(
        (prop) => prop.name === "purchase_type",
      );

      const purchaseType = property ? property.value : null;

      if (purchaseType === "Subscription") {
        subscriptionCount += quantity;
      } else {
        otpCount += quantity;
      }
    });

    console.log("=== orders/create webhook ===");
    console.log("Order ID:", orderId);
    console.log("Selected Payment Method:", paymentMethod);
    console.log("OTP Item Count:", otpCount);
    console.log("Subscription Item Count:", subscriptionCount);
    console.log("Payment Status:", paymentStatus);

    return new Response("OK", { status: 200 });
  } catch (error) {
    console.log("Webhook Error:", error);
    return new Response("OK", { status: 200 });
  }
};
