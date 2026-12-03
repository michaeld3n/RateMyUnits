export function isAccountReturnPath(path: string | null): path is string {
  return (
    !!path &&
    ([
      "/account",
      "/account#university",
      "/account/reviews",
      "/account/saved-resources",
      "/account/saves",
      "/account/saves/units",
      "/account/saves/resources",
    ].includes(path) ||
      /^\/university\/[\w-]+\/unit\/[\w-]+(?:\/review|\/resources(?:\/[\w-]+)?)?(?:#review-[a-f0-9-]{36})?$/i.test(
        path,
      ))
  );
}

export function createAccountHref(next = "/account") {
  return isAccountReturnPath(next) && next !== "/account"
    ? "/account/create?next=" + encodeURIComponent(next)
    : "/account/create";
}
