"use client";

import { useWindowManager } from "@/lib/windowStore";
import { BootLoader } from "./BootLoader";

export function BootLoaderHost() {
  const { lockRequestNonce } = useWindowManager();
  return <BootLoader key={lockRequestNonce} />;
}
