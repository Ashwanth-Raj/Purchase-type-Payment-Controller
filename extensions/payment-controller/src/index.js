export * from "./cart_payment_methods_transform_run";

// scopes = "write_products,write_payment_customizations,read_payment_customizations"

// GraphiQL URL: http://localhost:59673/graphiql

// mutation {
//   paymentCustomizationCreate(
//     paymentCustomization: {
//       title: "Purchase type rules"
//       enabled: true
//       functionHandle: "payment-controller"
//     }
//   ) {
//     paymentCustomization {
//       id
//       title
//       enabled
//     }
//     userErrors {
//       field
//       message
//     }
//   }
// }
