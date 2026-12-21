/**
 * The store of Shopify shops' settings and order claims (MongoDB) cannot be used.
 *
 * In its own file, apart from the store, so a route can name it without loading the database
 * client, and so a test that mocks the store still has the real class.
 *
 * The message never carries the database address: that holds the password.
 */
export class ShopStoreUnavailable extends Error {
  constructor(why: string) {
    super(`The shop store is unavailable: ${why}`);
    this.name = 'ShopStoreUnavailable';
  }
}

/** What a route answers: 503, so a person retries and a webhook is sent again. */
export const SHOP_STORE_UNAVAILABLE_ANSWER = { error: 'This shop cannot be looked up just now. Try again in a few minutes.' };
