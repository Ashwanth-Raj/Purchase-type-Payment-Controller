import { authenticate } from "../shopify.server";

export const action = async ({ request }) => {
  try {
    const { payload } = await authenticate.webhook(request);

    console.log("=== FULL WEBHOOK PAYLOAD START ===");
    console.log(JSON.stringify(payload, null, 2));
    console.log("=== FULL WEBHOOK PAYLOAD END ===");

    const orderId = payload.id;
    const paymentMethod = payload.payment_gateway_names
      ? payload.payment_gateway_names[0]
      : "Unknown";
    const paymentStatus = payload.financial_status;

    let otpCount = 0;
    let subscriptionCount = 0;

    if (payload.line_items) {
      payload.line_items.forEach((item) => {
        const quantity = item.quantity || 0;

        let purchaseType = null;

        if (item.properties) {
          const property = item.properties.find(
            (prop) => prop.name === "purchase_type",
          );

          if (property) {
            purchaseType = property.value;
          }
        }

        if (purchaseType === "Subscription") {
          subscriptionCount += quantity;
        } else  {
          otpCount += quantity;
        }
      });
    }

    console.log("=== orders/paid webhook ===");
    console.log("Order ID:", orderId);
    console.log("Selected Payment Method:", paymentMethod);
    console.log("OTP Item Count:", otpCount);
    console.log("Subscription Item Count:", subscriptionCount);
    console.log("Payment Status:", paymentStatus);
    console.log("================================");

    return new Response("OK", { status: 200 });
  } catch (error) {
    console.log("Webhook Error (orders/paid):", error);
    return new Response("OK", { status: 200 });
  }
};
