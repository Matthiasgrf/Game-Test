import { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";
import { mount, type Round } from "./darts";
import "./darts.css";

export default function Darts({ owner }: { owner: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState("Lade Runden …");
  const [attempt, retry] = useState(0);
  const resume = useRef<() => void>(() => {});
  useEffect(() => {
    let alive = true, busy = false, offset = 0;
    const pending = new Map<string, Round>();
    const size = 25;
    async function more() {
      const { data, error } = await supabase.from("dart_rounds")
        .select("id,created_at,game").eq("owner_id", owner)
        .order("created_at", { ascending: false }).order("id")
        .range(offset, offset + size - 1);
      if (error) throw error;
      offset += data.length;
      return data as Round[];
    }
    const known = new Set<string>();
    async function flush() {
      if (busy) return;
      busy = true;
      if (alive) setStatus("Speichere …");
      try {
        while (pending.size) {
          const row = pending.values().next().value!;
          const { error } = await supabase.from("dart_rounds")
            .upsert({ ...row, owner_id: owner }, { onConflict: "owner_id,id" });
          if (error) throw error;
          if (!known.has(row.id)) { known.add(row.id); offset++; }
          if (pending.get(row.id) === row) pending.delete(row.id);
        }
        if (alive) setStatus("Privat gespeichert");
      } catch {
        if (alive) setStatus("Nicht gespeichert · Seite offen lassen");
      } finally { busy = false; }
    }
    resume.current = flush;
    function warn(e: BeforeUnloadEvent) {
      if (pending.size) { e.preventDefault(); e.returnValue = true; }
    }
    window.addEventListener("beforeunload", warn);
    more().then(rows => {
      if (!alive) return;
      rows.forEach(r => known.add(r.id));
      setStatus("Nur für dein Konto");
      mount(box.current!, rows, r => {
        pending.set(r.id, structuredClone(r));
        void flush();
      }, async () => {
        const next = await more();
        next.forEach(r => known.add(r.id));
        return next;
      }, size, async id => {
        if (pending.has(id)) return "Bitte warte, bis die Runde gespeichert ist.";
        const { error } = await supabase.from("dart_rounds")
          .delete().eq("owner_id", owner).eq("id", id).select("id").single();
        if (error) throw error;
        if (known.delete(id)) offset--;
        if (alive) setStatus("Runde gelöscht");
      });
    }).catch(() => { if (alive) setStatus("Laden fehlgeschlagen"); });
    return () => { alive = false; window.removeEventListener("beforeunload", warn); };
  }, [owner, attempt]);
  return <div className="dartapp">
    <div ref={box} />
    <footer role="status">{status}
      {status.startsWith("Nicht") && <button onClick={() => resume.current()}>Erneut speichern</button>}
      {status.startsWith("Laden") && <button onClick={() => retry(attempt+1)}>Erneut laden</button>}
    </footer>
  </div>;
}
