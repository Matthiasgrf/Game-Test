import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";
import Darts from "../../pages/Darts";

type FullDocument = Document & {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element;
  webkitExitFullscreen?: () => void;
};
type Screen = HTMLElement & { webkitRequestFullscreen?: () => void };
const doc = document as FullDocument;
const activeElement = () => doc.fullscreenElement || doc.webkitFullscreenElement;

export default function DartGame() {
  const { session } = useAuth();
  const screen = useRef<Screen>(null);
  const [active, setActive] = useState(false);
  const [available] = useState(() =>
    !!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled) &&
    !matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches &&
    !(navigator as Navigator & { standalone?: boolean }).standalone);
  const [failed, setFailed] = useState(false);
  const attempted = useRef(false);

  useEffect(() => {
    const sync = () => setActive(activeElement() === screen.current);
    doc.addEventListener("fullscreenchange", sync);
    doc.addEventListener("webkitfullscreenchange", sync);
    return () => {
      doc.removeEventListener("fullscreenchange", sync);
      doc.removeEventListener("webkitfullscreenchange", sync);
    };
  }, []);

  async function toggle() {
    const el = screen.current;
    if (!el || !available) return;
    attempted.current = true;
    setFailed(false);
    try {
      if (activeElement() === el) {
        if (doc.exitFullscreen) await doc.exitFullscreen();
        else doc.webkitExitFullscreen?.();
      } else if (el.requestFullscreen) {
        await el.requestFullscreen({ navigationUI: "hide" });
      } else el.webkitRequestFullscreen?.();
    } catch { setFailed(true); }
  }

  if (!session) return null;
  return <main className="dart-screen" ref={screen} data-expand={available || undefined}
    data-expanded={active || undefined}
    onClickCapture={event => {
      const action = (event.target as Element).closest("button")?.dataset.do;
      if (action === "screen" || (!attempted.current && (action === "begin" || action?.startsWith("row")))) void toggle();
    }}>
    <div className="dart-home">
      <Link to="/">‹ Alle Spiele</Link>
      {available && <button data-do="screen">{active ? "Vollbild beenden" : "⛶ Vollbild"}</button>}
    </div>
    {failed && <button className="dart-failure" onClick={() => setFailed(false)}>
      Vollbild vom Browser abgelehnt · Schließen
    </button>}
    <Darts key={session.user.id} owner={session.user.id} />
  </main>;
}
