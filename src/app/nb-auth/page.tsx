"use client";

import FullScreenLoading from "@components/ui/FullScreenLoading";

/**
 * OIDC redirect target for self-hosted deployments configured with
 * AUTH_REDIRECT_URI=/nb-auth. The root layout's OIDC provider processes the
 * callback; the provider replaces the URL once the token exchange finishes, so
 * this route only needs to render a neutral loading state.
 */
export default function AuthCallbackPage() {
  return <FullScreenLoading />;
}
