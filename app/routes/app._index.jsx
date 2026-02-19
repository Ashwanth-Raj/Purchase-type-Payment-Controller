import { useEffect, useState } from "react";
import { useFetcher, useLoaderData } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  const { admin } = await authenticate.admin(request);

  const response = await admin.graphql(`
    query {
      shop {
        metafield(namespace: "payment_rules", key: "settings") {
          value
        }
      }
    }
  `);

  const { data } = await response.json();

  const settings = data.shop.metafield
    ? JSON.parse(data.shop.metafield.value)
    : {};

  return { settings };
};


export const action = async ({ request }) => {
  const { admin } = await authenticate.admin(request);

  const body = await request.json();

  await admin.graphql(`
    mutation {
      metafieldDefinitionCreate(
        definition: {
          name: "Payment Rules Settings"
          namespace: "payment_rules"
          key: "settings"
          type: "json"
          ownerType: SHOP
        }
      ) {
        userErrors {
          message
        }
      }
    }
  `);

  const shopRes = await admin.graphql(`
    query {
      shop {
        id
      }
    }
  `);

  const { data } = await shopRes.json();
  const shopId = data.shop.id;

  await admin.graphql(
    `mutation SaveSettings($metafields: [MetafieldsSetInput!]!) {
      metafieldsSet(metafields: $metafields) {
        userErrors {
          message
        }
      }
    }
    `,
    {
      variables: {
        metafields: [
          {
            ownerId: shopId,
            namespace: "payment_rules",
            key: "settings",
            type: "json",
            value: JSON.stringify(body),
          },
        ],
      },
    }
  );

  return { success: true };
};


export default function Index() {
  const fetcher = useFetcher();
  const shopify = useAppBridge();
  const { settings } = useLoaderData();

  const isLoading =
    ["loading", "submitting"].includes(fetcher.state) &&
    fetcher.formMethod === "POST";

  useEffect(() => {
  if (fetcher.data?.success) {
    shopify.toast.show("Settings saved");
  }
}, [fetcher.data, shopify]);


  const [hideCOD, setHideCOD] = useState(settings.hide_cod_for_subscription??false);
  const [renameBogus, setRenameBogus] = useState(settings.rename_bogus_for_otp??false);
  function saveSetting() {
    fetcher.submit(
      {
          hide_cod_for_subscription: hideCOD,
          rename_bogus_for_otp: renameBogus,
      },
      { method: "post",
        encType:"application/json",
       },
    );
  }
  return (
    <s-page>
      <s-section>
        <s-stack alignItems="center">
          <h3>Checkout Payment Rules</h3>
          <s-box
            padding="base"
            background="subdued"
            border="base"
            borderRadius="base"
          >
            <s-checkbox
              label="Hide Cash on Delivery for Subscription items"
              checked={hideCOD}
              onChange={(e) => setHideCOD(e.target.checked)}
            />

            <s-checkbox
              label="Rename payment method for OTP"
              checked={renameBogus}
              onChange={(e) => setRenameBogus(e.target.checked)}
            />
            <s-button variant="secondary" onClick={saveSetting} loading={isLoading}>
              Save
            </s-button>
          </s-box>
        </s-stack>
      </s-section>
    </s-page>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
