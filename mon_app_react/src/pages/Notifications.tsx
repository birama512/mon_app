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

  const emettreNombreNonLus = (items: AppNotification[]) => {
    const nombreNonLus = items.filter((item) => !item.est_lu).length;
    window.dispatchEvent(
      new CustomEvent("notifications:updated", {
        detail: { nombreNonLues: nombreNonLus },
      })
    );
  };

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    const entetes = { Authorization: `Bearer ${token}` };

    Promise.all([
      axios.get("http://localhost:8000/api/user", { headers: entetes }),
      axios.get("http://localhost:8000/api/notifications", { headers: entetes }),
    ])
      .then(async ([userRes, notifRes]) => {
        setUser(userRes.data);

        const notificationsRecuperees: AppNotification[] = Array.isArray(notifRes.data)
          ? notifRes.data
          : [];
        const aNonLu = notificationsRecuperees.some((item) => !item.est_lu);

        if (aNonLu) {
          await axios.post("http://localhost:8000/api/notifications/tout-lire", {}, { headers: entetes });
          const toutesLues = notificationsRecuperees.map((item) => ({ ...item, est_lu: true }));
          setNotifications(toutesLues);
          emettreNombreNonLus(toutesLues);
        } else {
          setNotifications(notificationsRecuperees);
          emettreNombreNonLus(notificationsRecuperees);
        }
      })
      .catch(() => navigate("/"))
      .finally(() => setLoading(false));
  }, [navigate]);

  const ouvrirNotification = async (notification: AppNotification) => {

    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    const entetes = { Authorization: `Bearer ${token}` };

    try {
      if (!notification.est_lu) {
        await axios.put(
          `http://localhost:8000/api/notifications/${notification.id}`,
          {},
          { headers: entetes }
        );
      }

      setNotifications((prev) => {
        const next = prev.map((item) =>
          item.id === notification.id ? { ...item, est_lu: true } : item
        );
        emettreNombreNonLus(next);
        return next;
      });

      if (notification.conversation_id) {
        await axios.post(
          `http://localhost:8000/api/conversations/${notification.conversation_id}/lire`,
          {},
          { headers: entetes }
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

  const supprimerNotification = async (notificationId: number) => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    const entetes = { Authorization: `Bearer ${token}` };

    try {
      await axios.delete(`http://localhost:8000/api/notifications/${notificationId}`, {
        headers: entetes,
      });

      setNotifications((prev) => {
        const next = prev.filter((notification) => notification.id !== notificationId);
        emettreNombreNonLus(next);
        return next;
      });
    } catch {
    }
  };

  if (!user) return <div className="page-wrapper"><p>Chargement...</p></div>;

  const formaterHeureNotification = (dateValue?: string) => {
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
                    dateTexte={formaterHeureNotification(notification.created_at)}
                    onClick={() => ouvrirNotification(notification)}
                    onDelete={() => supprimerNotification(notification.id)}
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
