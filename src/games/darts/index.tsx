import { Link } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";
import Darts from "../../pages/Darts";

export default function DartGame() {
  const { session } = useAuth();
  if (!session) return null;
  return <main>
    <div className="dart-home" style={{maxWidth:540, margin:"0 auto 10px"}}><Link to="/">🏠 Alle Spiele</Link></div>
    <Darts key={session.user.id} owner={session.user.id} />
  </main>;
}
