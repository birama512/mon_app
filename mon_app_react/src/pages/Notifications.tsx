import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import NavHorizontale from "../composants/NavHorizontale.jsx";
import NavVerticale from "../composants/NavVerticale.tsx";
import LigneNotification from "../composants/LigneNotification.tsx";
import '../styles/Notifications.css';

type AppUser = {
  id: number;
  name: string;
  email?: string;
  poste?: string;
  role: string;
};

type AppNotification = {
  id: number;
  message: string;
  conversation_id?: number | null;
  message_id?: number | null;
  conversation?: {
    type?: "privee" | "groupe";
  };
  est_lu?: boolean;
  created_at?: string;
};

function Notifications() {
  const navigate = useNavigate();
  const [user, setUser] = useState<AppUser | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const emitUnreadCount = (items: AppNotification[]) => {
    const unreadCount = items.filter((item) => !item.est_lu).length;
    window.dispatchEvent(
      new CustomEvent("notifications:updated", {
        detail: { unreadCount },
      })
    );
  };

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };

    Promise.all([
      axios.get("http://localhost:8000/api/user", { headers }),
      axios.get("http://localhost:8000/api/notifications", { headers }),
    ])
      .then(async ([userRes, notifRes]) => {
        setUser(userRes.data);

        const fetchedNotifications: AppNotification[] = Array.isArray(notifRes.data)
          ? notifRes.data
          : [];
        const hasUnread = fetchedNotifications.some((item) => !item.est_lu);

        if (hasUnread) {
          await axios.post("http://localhost:8000/api/notifications/read-all", {}, { headers });
          const allRead = fetchedNotifications.map((item) => ({ ...item, est_lu: true }));
          setNotifications(allRead);
          emitUnreadCount(allRead);
        } else {
          setNotifications(fetchedNotifications);
          emitUnreadCount(fetchedNotifications);
        }
      })
      .catch(() => navigate("/"))
      .finally(() => setLoading(false));
  }, [navigate]);

  const openNotification = async (notification: AppNotification) => {

    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };

    try {
      if (!notification.est_lu) {
        await axios.put(
          `http://localhost:8000/api/notifications/${notification.id}`,
          {},
          { headers }
        );
      }

      setNotifications((prev) => {
        const next = prev.map((item) =>
          item.id === notification.id ? { ...item, est_lu: true } : item
        );
        emitUnreadCount(next);
        return next;
      });

      if (notification.conversation_id) {
        await axios.post(
          `http://localhost:8000/api/conversations/${notification.conversation_id}/read`,
          {},
          { headers }
        );

        const targetPath =
          notification.conversation?.type === "groupe"
            ? "/groupes"
            : "/conversations";
        const messageQuery = notification.message_id
          ? `&msgId=${notification.message_id}`
          : "";

        navigate(`${targetPath}?convId=${notification.conversation_id}${messageQuery}`);
      }
    } catch {
      if (notification.conversation_id) {
        const targetPath =
          notification.conversation?.type === "groupe"
            ? "/groupes"
            : "/conversations";
        const messageQuery = notification.message_id
          ? `&msgId=${notification.message_id}`
          : "";

        navigate(`${targetPath}?convId=${notification.conversation_id}${messageQuery}`);
      }
    }
  };

  const deleteNotification = async (notificationId: number) => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };

    try {
      await axios.delete(`http://localhost:8000/api/notifications/${notificationId}`, {
        headers,
      });

      setNotifications((prev) => {
        const next = prev.filter((notification) => notification.id !== notificationId);
        emitUnreadCount(next);
        return next;
      });
    } catch {
      // Keep UI stable even if deletion fails.
    }
  };

  if (!user) return <div className="page-wrapper"><p>Chargement...</p></div>;

  const formatNotificationTime = (dateValue?: string) => {
    if (!dateValue) return "";
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "";

    const now = new Date();
    const sameDay =
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate();

    if (sameDay) {
      return date.toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    return date.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  return (
    <div className="app-dashboard">
      <NavHorizontale user={user} />
      <div className="app-content">
        <NavVerticale user={user} />
        <main className="app-main">
          <h2>Notifications</h2>
          <div className="card">
            {loading ? (
              <p>Chargement...</p>
            ) : notifications.length === 0 ? (
              <p>Aucune notification pour le moment.</p>
            ) : (
              <ul className="simple-list" style={{ width: "100%", textAlign: "left" }}>
                {notifications.map((notification) => (
                  <LigneNotification
                    key={notification.id}
                    message={notification.message}
                    estLu={notification.est_lu}
                    dateTexte={formatNotificationTime(notification.created_at)}
                    onClick={() => openNotification(notification)}
                    onDelete={() => deleteNotification(notification.id)}
                  />
                ))}
              </ul>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default Notifications;
