import { accountVote } from "@/lib/account-vote";
export const GET = (request: Request) =>
  accountVote(request, "resources", "read");
export const POST = (request: Request) => accountVote(request, "resources");
