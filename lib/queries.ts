const MONEY = /* GraphQL */ `amount currencyCode`;
const IMAGE = /* GraphQL */ `url altText width height`;

const OPTIONS = /* GraphQL */ `
  options(first: 3) {
    name
    optionValues {
      name
      swatch { color }
    }
  }
`;

const SUMMARY = /* GraphQL */ `
  fragment ProductSummary on Product {
    id
    handle
    title
    createdAt
    availableForSale
    priceRange {
      minVariantPrice { ${MONEY} }
      maxVariantPrice { ${MONEY} }
    }
    featuredImage { ${IMAGE} }
    fit: metafield(namespace: "custom", key: "fit") { value }
    ${OPTIONS}
    variants(first: 100) {
      nodes {
        availableForSale
        selectedOptions { name value }
      }
    }
  }
`;

export const PRODUCTS_QUERY = /* GraphQL */ `
  query Products($first: Int!, $after: String, $sortKey: ProductSortKeys, $reverse: Boolean) {
    products(first: $first, after: $after, sortKey: $sortKey, reverse: $reverse) {
      nodes { ...ProductSummary }
      pageInfo { hasNextPage endCursor }
    }
  }
  ${SUMMARY}
`;

export const COLLECTION_QUERY = /* GraphQL */ `
  query Collection($handle: String!, $first: Int!, $after: String) {
    collection(handle: $handle) {
      handle
      title
      description
      products(first: $first, after: $after, sortKey: BEST_SELLING) {
        nodes { ...ProductSummary }
        pageInfo { hasNextPage endCursor }
      }
    }
  }
  ${SUMMARY}
`;

export const COLLECTION_HANDLES_QUERY = /* GraphQL */ `
  query CollectionHandles {
    collections(first: 100) { nodes { handle updatedAt } }
  }
`;

export const PRODUCT_HANDLES_QUERY = /* GraphQL */ `
  query ProductHandles($after: String) {
    products(first: 250, after: $after) {
      nodes { handle updatedAt }
      pageInfo { hasNextPage endCursor }
    }
  }
`;

// quantityAvailable is the Storefront API's name for a variant's inventory
// quantity. It needs the unauthenticated_read_product_inventory permission.
export const productQuery = (withInventory: boolean) => /* GraphQL */ `
  query Product($handle: String!) {
    product(handle: $handle) {
      id
      handle
      title
      description
      descriptionHtml
      productType
      createdAt
      availableForSale
      priceRange {
        minVariantPrice { ${MONEY} }
        maxVariantPrice { ${MONEY} }
      }
      featuredImage { ${IMAGE} }
      images(first: 50) { nodes { ${IMAGE} } }
      ${OPTIONS}
      variants(first: 250) {
        nodes {
          id
          title
          availableForSale
          ${withInventory ? 'quantityAvailable' : ''}
          price { ${MONEY} }
          compareAtPrice { ${MONEY} }
          selectedOptions { name value }
          image { ${IMAGE} }
        }
      }
      fit: metafield(namespace: "custom", key: "fit") { value }
      fitIndicator: metafield(namespace: "custom", key: "fit_indicator") { value }
      details: metafield(namespace: "custom", key: "details") { value }
      care: metafield(namespace: "custom", key: "care") { value }
      sizeChart: metafield(namespace: "custom", key: "size_chart") { value }
      reviews: metafield(namespace: "custom", key: "reviews") {
        references(first: 30) {
          nodes {
            ... on Metaobject {
              id
              fields {
                key
                value
                reference { ... on MediaImage { image { ${IMAGE} } } }
              }
            }
          }
        }
      }
    }
  }
`;

export const RECOMMENDATIONS_QUERY = /* GraphQL */ `
  query Recommendations($handle: String!) {
    productRecommendations(productHandle: $handle, intent: RELATED) { ...ProductSummary }
  }
  ${SUMMARY}
`;

export const MENU_QUERY = /* GraphQL */ `
  query Menu($handle: String!) {
    menu(handle: $handle) { items { title url } }
  }
`;

export const VARIANT_AVAILABILITY_QUERY = /* GraphQL */ `
  query VariantAvailability($ids: [ID!]!) {
    nodes(ids: $ids) {
      ... on ProductVariant {
        id
        availableForSale
        selectedOptions { name value }
        product { title handle }
      }
    }
  }
`;

const cartFragment = (withInventory: boolean) => /* GraphQL */ `
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    cost { subtotalAmount { ${MONEY} } }
    lines(first: 100) {
      nodes {
        id
        quantity
        cost { totalAmount { ${MONEY} } }
        merchandise {
          ... on ProductVariant {
            id
            ${withInventory ? 'quantityAvailable' : ''}
            selectedOptions { name value }
            image { ${IMAGE} }
            product { title handle featuredImage { ${IMAGE} } }
          }
        }
      }
    }
  }
`;

const RESULT = /* GraphQL */ `
  cart { ...CartFields }
  userErrors { message }
  warnings { message }
`;

export const cartQuery = (inv: boolean) => /* GraphQL */ `
  query Cart($cartId: ID!) { cart(id: $cartId) { ...CartFields } }
  ${cartFragment(inv)}
`;

export const cartCreate = (inv: boolean) => /* GraphQL */ `
  mutation CartCreate($lines: [CartLineInput!]!) {
    result: cartCreate(input: { lines: $lines }) { ${RESULT} }
  }
  ${cartFragment(inv)}
`;

export const cartAdd = (inv: boolean) => /* GraphQL */ `
  mutation CartAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    result: cartLinesAdd(cartId: $cartId, lines: $lines) { ${RESULT} }
  }
  ${cartFragment(inv)}
`;

export const cartUpdate = (inv: boolean) => /* GraphQL */ `
  mutation CartUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    result: cartLinesUpdate(cartId: $cartId, lines: $lines) { ${RESULT} }
  }
  ${cartFragment(inv)}
`;

export const cartRemove = (inv: boolean) => /* GraphQL */ `
  mutation CartRemove($cartId: ID!, $lineIds: [ID!]!) {
    result: cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { ${RESULT} }
  }
  ${cartFragment(inv)}
`;
