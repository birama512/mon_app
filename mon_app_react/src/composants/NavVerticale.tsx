import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";

type UserShape = {
  name: string;
  poste?: string;
  role: string;
};

type MenuKey = "dashboard" | "conversations" | "groupes" | "utilisateurs" | "invitations";

type NavVerticaleProps = {
  user: UserShape;
  activeKey?: MenuKey;
};

function NavVerticale({ user, activeKey }: NavVerticaleProps) {
  const navigate = useNavigate();
  const [nombreNonLues, setNombreNonLues] = useState(0);
  const valeurBadge = nombreNonLues > 99 ? "99+" : String(nombreNonLues);

  const items: Array<{ key: MenuKey; label: string; route: string; adminOnly?: boolean }> = [
    { key: "dashboard", label: "Dashboard", route: "/dashboard" },
    { key: "conversations", label: "Conversations", route: "/conversations" },
    { key: "groupes", label: "Groupes", route: "/groupes" },
    { key: "utilisateurs", label: "Utilisateurs", route: "/contacts", adminOnly: true },
    { key: "invitations", label: "Invitations", route: "/invitations", adminOnly: true },
  ];

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) return;

    const recupererNombreNonLues = () => {
      axios
        .get("http://localhost:8000/api/notifications/compter-non-lues", {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          const nombre = Number(res.data?.nombre_non_lues ?? 0);
          setNombreNonLues(Number.isNaN(nombre) ? 0 : nombre);
        })
        .catch(() => setNombreNonLues(0));
    };

    recupererNombreNonLues();
    const intervalId = window.setInterval(recupererNombreNonLues, 30000);

    const handleNotificationsUpdated = (event: Event) => {
      const customEvent = event as CustomEvent<{ nombreNonLues?: number }>;
      if (typeof customEvent.detail?.nombreNonLues === "number") {
        setNombreNonLues(customEvent.detail.nombreNonLues);
      }
    };

    window.addEventListener("notifications:updated", handleNotificationsUpdated as EventListener);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener(
        "notifications:updated",
        handleNotificationsUpdated as EventListener
      );
    };
  }, []);

  return (
    <aside className="barre-laterale">
      <div className="workspace-user-card">
        <button
          type="button"
          className="btn-notification"
          aria-label={`Notifications non lues: ${nombreNonLues}`}
          title="Notifications"
          onClick={() => navigate("/notifications")}
        >
          <span className="icone-notification" aria-hidden="true">🔔</span>
          <span className="compteur-notification">{valeurBadge}</span>
        </button>
        <strong>{user.name}</strong>
        <span className="workspace-user-role">{user.poste || "Poste non renseigne"}</span>
      </div>
      <ul className="liste-menu">
        {items
          .filter((item) => !item.adminOnly || user.role === "admin")
          .map((item) => (
            <li
              key={item.key}
              className={`element-menu ${activeKey === item.key ? "active" : ""}`.trim()}
              onClick={() => navigate(item.route)}
            >
              <span className="libelle-menu">{item.label}</span>
            </li>
          ))}
      </ul>
    </aside>
  );
}

export default NavVerticale;