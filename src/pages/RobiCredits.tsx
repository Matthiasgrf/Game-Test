import { useState, type FormEvent } from "react";
import { supabase, type Profile } from "../lib/supabase";

export default function RobiCredits({ users }: { users: Profile[] }) {
  const [playerId, setPlayerId] = useState("");
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [retryId, setRetryId] = useState<string | null>(null);
  const player = users.find(u => u.id === playerId);
  const value = Number(amount);
  const valid = player && Number.isInteger(value) && value >= 1 && value <= 100000;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!player || !valid || busy) return;
    const label = value === 1 ? "1 Zahnrad" : value.toLocaleString("de-DE") + " Zahnräder";
    if (!window.confirm(player.username + " wirklich " + label + " gutschreiben?")) return;
    setBusy(true);
    setMessage(null);
    const id = retryId ?? crypto.randomUUID();
    try {
      const { error } = await supabase.from("robi_credits").insert({ id, player_id: player.id, amount: value });
      // Nach einem Verbindungsabbruch kann derselbe Auftrag bereits verbucht sein.
      if (error && !(retryId && error.code === "23505")) throw error;
      setMessage({ ok: true, text: player.username + " hat " + label + " erhalten." });
      setAmount("");
      setRetryId(null);
    } catch {
      setRetryId(id);
      setMessage({ ok: false, text: "Gutschrift nicht bestätigt. Bitte mit denselben Angaben erneut versuchen." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="robi-title">
      <h2 id="robi-title">⚙️ Robi in der Zahlenfabrik</h2>
      <p className="muted">Die Zahnräder sind beim nächsten Öffnen der Werkstatt verfügbar.</p>
      <form className="row wrap robi-credit" onSubmit={submit}
        onChange={() => { setMessage(null); setRetryId(null); }}>
        <label>Spieler
          <select required disabled={busy} value={playerId} onChange={e => setPlayerId(e.target.value)}>
            <option value="">Spieler auswählen</option>
            {[...users].sort((a, b) => a.username.localeCompare(b.username, "de")).map(u =>
              <option key={u.id} value={u.id}>{u.username}</option>)}
          </select>
        </label>
        <label>Zahnräder
          <input required disabled={busy} type="number" inputMode="numeric" min={1} max={100000} step={1}
            placeholder="1 bis 100.000" value={amount} onChange={e => setAmount(e.target.value)} />
        </label>
        <button disabled={!valid || busy}>{busy ? "Wird gebucht…" : "Zahnräder gutschreiben"}</button>
      </form>
      {message && <p role="status" className={message.ok ? "success" : "error"}>{message.text}</p>}
    </section>
  );
}
