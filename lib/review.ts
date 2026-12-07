/**
 * App Store / Google Play reviewer account. Signs in with REVIEW_LOGIN_CODE (env var)
 * instead of an emailed code. Only this one address; off when the env var isn't set.
 */
export const REVIEW_EMAIL = "review@partsaur.com";

export function isReviewEmail(email: string) {
  return email.trim().toLowerCase() === REVIEW_EMAIL;
}
