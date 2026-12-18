/**
 * Where /shopify/quick-checkout on the site sends the browser: the API route of the same name,
 * with the query unchanged. `apiBase` is empty where one server is both site and API.
 */
export const quickCheckoutOnApi = (apiBase: string, search: string) => `${apiBase}/api/shopify/quick-checkout${search}`;
