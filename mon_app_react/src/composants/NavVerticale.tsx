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
  const [unreadCount, setUnreadCount] = useState(0);
  const badgeValue = unreadCount > 99 ? "99+" : String(unreadCount);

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

    const fetchUnreadNotifications = () => {
      axios
        .get("http://localhost:8000/api/notifications", {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          const notifications = Array.isArray(res.data) ? res.data : [];
          const unread = notifications.filter((n: { est_lu?: boolean }) => !n.est_lu).length;
          setUnreadCount(unread);
        })
        .catch(() => setUnreadCount(0));
    };

    fetchUnreadNotifications();
    const intervalId = window.setInterval(fetchUnreadNotifications, 10000);

    const handleNotificationsUpdated = (event: Event) => {
      const customEvent = event as CustomEvent<{ unreadCount?: number }>;
      if (typeof customEvent.detail?.unreadCount === "number") {
        setUnreadCount(customEvent.detail.unreadCount);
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
          aria-label={`Notifications non lues: ${unreadCount}`}
          title="Notifications"
          onClick={() => navigate("/notifications")}
        >
          <span className="icone-notification" aria-hidden="true">🔔</span>
          <span className="compteur-notification">{badgeValue}</span>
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