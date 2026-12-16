import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { getLabSnapshot, verifyIdentityInput, verifySyntheticIdentity } from "./lab";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  lab: router({
    snapshot: publicProcedure.query(() => getLabSnapshot()),
    verify: publicProcedure
      .input(verifyIdentityInput)
      .mutation(({ ctx, input }) => {
        const clientKey = ctx.req.ip ?? "demo-client";
        return verifySyntheticIdentity(input, clientKey);
      }),
  }),
});

export type AppRouter = typeof appRouter;
