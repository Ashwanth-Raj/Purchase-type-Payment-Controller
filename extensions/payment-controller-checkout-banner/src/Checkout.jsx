import "@shopify/ui-extensions/preact";
import { render } from "preact";
import {
  useCartLines,
  useAppMetafields,
} from "@shopify/ui-extensions/checkout/preact";
// 1. Export the extension
export default async () => {
  render(<Extension />, document.body);
};

function Extension() {
 
  const lines = useCartLines();

  const metafields = useAppMetafields({
    type: "shop",
    namespace: "payment_rules",
    key: "settings",
  });

  const rawValue = metafields?.[0]?.metafield?.value;

  const settings = rawValue ? JSON.parse(rawValue) : {};

  const hideCOD = settings.hide_cod_for_subscription;
  //const renameBogus = settings.rename_bogus_for_otp;
  if (!lines?.length) return null;

  let hasSubscription = false;
  let hasOtp = false;

  for (const line of lines) {
    const purchaseType = line.attributes
      ?.find((a) => a.key === "purchase_type")
      ?.value?.toLowerCase();

    if (purchaseType === "subscription") {
      hasSubscription = true;
    }

    if (purchaseType === "one-time purchase") {
      hasOtp = true;
    }
  }

  if (hasSubscription && hasOtp && hideCOD) {
    return (
      <s-banner tone="warning">
        Cash on Delivery is disabled because your cart contains subscription
        products.
      </s-banner>
    );
  }

  if (hasSubscription && !hasOtp && hideCOD) {
    return (
      <s-banner tone="info">
        Certain payment methods are unavailable for subscription items.
      </s-banner>
    );
  }

  if (hasOtp && !hasSubscription) {
    return (
      <s-banner tone="success">
        All payment methods are available for One-Time Purchase items.
      </s-banner>
    );
  }

  return null;
}
