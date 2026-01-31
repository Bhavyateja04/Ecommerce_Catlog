import { withAuth } from "next-auth/middleware";

export const middleware = withAuth({
  callbacks: {
    authorized({ req, token }) {
      // Allow access to /cart only if user is authenticated
      if (req.nextUrl.pathname === "/cart") {
        return !!token;
      }
      return true;
    },
  },
});

export const config = {
  matcher: ["/cart"],
};
