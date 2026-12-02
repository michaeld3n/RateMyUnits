import { accountVote } from "@/lib/account-vote";
export const POST = (request: Request) =>
  accountVote(request, "reviews", "like");
