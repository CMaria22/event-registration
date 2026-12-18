"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const MSWInit = dynamic(() => import("./msw-init"), { ssr: false });

const isDev = process.env.NODE_ENV === "development";
const envEnabled = isDev && process.env.NEXT_PUBLIC_API_MOCKING !== "disabled";

export function MSWProvider({ children }: { children: React.ReactNode }) {

  const [startWorker, setStartWorker] = useState(envEnabled);
  const [ready, setReady] = useState(!envEnabled);

  useEffect(() => {
    if (
      isDev &&
      !startWorker &&
      localStorage.getItem("api-mocking") === "enabled"
    ) {
      setStartWorker(true);
    }
  }, [startWorker]);

  return (
    <>
      {startWorker && <MSWInit onReady={() => setReady(true)} />}
      {ready ? children : null}
    </>
  );
}
