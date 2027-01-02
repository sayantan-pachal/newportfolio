"use client";

import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { useWindowManager } from "@/lib/windowStore";
import { matchPdfDocId, type BrowserLinkMeta } from "@/lib/browserUtils";

interface SmartLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  browserTitle?: string;
  browserMeta?: BrowserLinkMeta;
  newTab?: boolean;
}

/**
 * Semantic `<a target="_blank" rel="noopener noreferrer">` that keeps SEO crawlers,
 * right-click "Copy link", Ctrl/Cmd-click, and middle-click working natively, while
 * unmodified left-clicks open cleanly inside the single-instance SayantanOS Browser
 * (or Adobe Acrobat for local `.pdf` paths).
 */
export function SmartLink({
  href,
  browserTitle,
  browserMeta,
  newTab,
  onClick,
  children,
  ...rest
}: SmartLinkProps) {
  const { openInBrowser, openDocument } = useWindowManager();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }
    if (!href || /^mailto:/i.test(href) || /^tel:/i.test(href)) {
      return;
    }

    e.preventDefault();
    const pdfDocId = matchPdfDocId(href);
    if (pdfDocId && !/^https?:\/\//i.test(href)) {
      openDocument(pdfDocId);
      return;
    }

    openInBrowser(href, {
      title: browserTitle,
      meta: browserMeta,
      newTab,
    });
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      {...rest}
    >
      {children}
    </a>
  );
}
