import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import HomePage from "./HomePage";
import ContactPage from "./ContactPage";
import LegalPage from "./LegalPage";
import PricingPage from "./PricingPage";
import EmailGuidePage from "./EmailGuidePage";
import TargetGuidePage from "./TargetGuidePage";

// AUTO-COMPOSED by the per-route native authoring pass — entries are
// merged per route from each accepted patch; hand edits are overwritten.
// An unregistered route renders the deterministic composition.

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": HomePage,
  "/contact/": ContactPage,
  "/cookies/": LegalPage,
  "/compress-video-for-email/": EmailGuidePage,
  "/pricing/": PricingPage,
  "/compress-video-to-20mb/": TargetGuidePage,
  // /about/ shares the guide-page composition (head + sticky rail + RichText
  // sections): same design family as /compress-video-for-email/, content only.
  // /how-to-compress-a-video/ shares the guide-page composition (head +
  // sticky rail + RichText sections + step cards): same design family as
  // /compress-video-for-email/, content only.
  "/how-to-compress-a-video/": EmailGuidePage,
  // /ai-dance-video/ shares the guide-page composition (head + sticky rail +
  // RichText sections + step cards): same design family as
  // /compress-video-for-email/, content only.
  "/ai-dance-video/": EmailGuidePage,
  // /ai-fashion-model-video/ shares the guide-page composition (head + sticky
  // rail + RichText sections + step cards): same design family as
  // /compress-video-for-email/, content only.
  "/ai-fashion-model-video/": EmailGuidePage,
  // /ai-baby-dance-video/ shares the guide-page composition (head + sticky
  // rail + RichText sections + step cards): same design family as
  // /compress-video-for-email/, content only.
  "/ai-baby-dance-video/": EmailGuidePage,
  "/about/": EmailGuidePage,
  "/privacy/": LegalPage,
  "/refund/": LegalPage,
  "/terms/": LegalPage,
};

