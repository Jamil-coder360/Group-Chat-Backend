import type { Request } from "express";

function test(req: Request) {
  const userId: string | undefined = req.user?.id;
  return userId;
}
