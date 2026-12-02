import { useEffect, useRef } from "react";

import { supabase } from "@/integrations/supabase/client";

/** Calls onInsert whenever a new row the signed-in player may read lands in the table. */
export function useTableInserts(
  table: "messages" | "matches",
  filter: string | null,
  onInsert: () => void,
) {
  const callback = useRef(onInsert);
  useEffect(() => {
    callback.current = onInsert;
  });

  useEffect(() => {
    const channel = supabase
      .channel(`${table}-${filter ?? "all"}-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        filter
          ? { event: "INSERT", schema: "public", table, filter }
          : { event: "INSERT", schema: "public", table },
        () => callback.current(),
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [table, filter]);
}
