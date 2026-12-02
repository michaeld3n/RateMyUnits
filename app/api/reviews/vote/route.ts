import { accountVote } from "@/lib/account-vote";
export const GET = (request: Request) =>
  accountVote(request, "reviews", "read");
export const POST = (request: Request) => accountVote(request, "reviews");
