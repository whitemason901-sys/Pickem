import type { ReactNode } from "react";
import { site } from "@/content/site";

/**
 * Marks content that has not been supplied yet, so it can never pass for a
 * real fact. Search the codebase for <Placeholder to find every one.
 */
export function Placeholder({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span data-placeholder className={`border-b border-dashed border-current/50 opacity-80 ${className}`}>
      [Placeholder: {children}]
    </span>
  );
}

/** The business phone as a link, or a placeholder until one is set. */
export function PhoneLink({ className }: { className?: string }) {
  return site.phone ? (
    <a href={site.phone.href} className={className}>{site.phone.display}</a>
  ) : (
    <Placeholder>business phone number</Placeholder>
  );
}

/** The business email as a link, or a placeholder until one is set. */
export function EmailLink({ className }: { className?: string }) {
  return site.email ? (
    <a href={`mailto:${site.email}`} className={className}>{site.email}</a>
  ) : (
    <Placeholder>business email address</Placeholder>
  );
}
