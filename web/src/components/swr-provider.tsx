"use client";
import { SWRConfig } from "swr";
import React from "react";
import { useToast } from "@/hooks/use-toast";
import { request, RequestParsedError } from "@/lib/api";

/** Extracts readable text from an error body without ever rendering it as HTML. */
export function errorResponseText(responseText: string): string {
  if (!/<\/?[a-z][\s\S]*>/i.test(responseText)) {
    return responseText;
  }
  if (typeof DOMParser === "undefined") {
    return responseText
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  // DOMParser documents are inert: scripts never run and resources never load.
  const doc = new DOMParser().parseFromString(responseText, "text/html");
  doc.querySelectorAll("script, style").forEach((node) => node.remove());
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  const parts: string[] = [];
  while (walker.nextNode()) {
    parts.push(walker.currentNode.textContent ?? "");
  }
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

export const SWRProvider = ({ children }: { children: React.ReactNode }) => {
  const { toast } = useToast();
  return (
    <SWRConfig
      value={{
        // provider: localStorageProvider,
        refreshInterval: 0,
        errorRetryCount: 1,
        fetcher: request,
        onError: (err: Error, key: string) => {
          // Error bodies may be HTML pages from a proxy; show them as plain text only.
          const message =
            err instanceof RequestParsedError
              ? errorResponseText(err.responseText)
              : err.message;

          const displayKey = key.startsWith("http")
            ? new URL(key).pathname
            : key;

          toast({
            variant: "error",
            title: "Request Failed",
            description: (
              <div className="space-y-2">
                <div className="line-clamp-2 break-all text-xs text-muted-foreground">
                  <strong className="text-foreground">Key:</strong> {displayKey}
                </div>
                <div className="line-clamp-3 text-wrap">{message}</div>
              </div>
            ),
          });
        },
      }}
    >
      {children}
    </SWRConfig>
  );
};
