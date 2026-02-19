// @ts-check

/**
 * @typedef {import("../generated/api").CartPaymentMethodsTransformRunInput} CartPaymentMethodsTransformRunInput
 * @typedef {import("../generated/api").CartPaymentMethodsTransformRunResult} CartPaymentMethodsTransformRunResult
 */

/**
 * @type {CartPaymentMethodsTransformRunResult}
 */
// const NO_CHANGES = {
//   operations: [],
// };

/**
 * @param {CartPaymentMethodsTransformRunInput} input
 * @returns {CartPaymentMethodsTransformRunResult}
 */
export function cartPaymentMethodsTransformRun(input) {
 
 const config = input.shop?.metafield?.jsonValue ?? {};

  const hideCodForSubscription = config.hide_cod_for_subscription;
  const renameBogusForOtp = config.rename_bogus_for_otp;

  const lines = input.cart?.lines ?? [];
  const paymentMethods = input.paymentMethods ?? [];

  if (!lines.length || !paymentMethods.length) {
    return { operations: [] };
  }

  let hasSubscription = false;
  let isOtpOnly = true;

  for (const line of lines) {
    const value = line.attribute?.value?.toLowerCase().trim() ?? "";

    if (value === "subscription") {
      hasSubscription = true;
      isOtpOnly = false;
    } else if (value !== "one-time purchase") {
      isOtpOnly = false;
    }
  }

  const operations = [];

  if (hideCodForSubscription && hasSubscription) {
    for (const method of paymentMethods) {
      if (method.name.toLowerCase().includes("cash on delivery")) {
        operations.push({
          paymentMethodHide: {
            paymentMethodId: method.id,
          },
        });
      }
    }
  }

  if (renameBogusForOtp && isOtpOnly) {
    const bogus = paymentMethods.find((m) =>
      m.name.toLowerCase().includes("bogus gateway")
    );

    if (bogus) {
      operations.push({
        paymentMethodRename: {
          paymentMethodId: bogus.id,
          name: "Bogus (OTP Eligible)",
        },
      });
    }
  }
  return operations.length ? { operations } : { operations: [] };
}


