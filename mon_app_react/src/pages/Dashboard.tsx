import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import NavHorizontale from "../composants/NavHorizontale.jsx";
import NavVerticale from "../composants/NavVerticale.tsx";
import CarteKPI from "../composants/CarteKPI.tsx";
import '../styles/Dashboard.css';

type AppUser = {
  id: number;
  name: string;
  role: string;
  poste?: string;
  statut?: boolean;
};

type ChatMessage = {
  id: number;
  message: string;
  created_at?: string;
  fichier?: string | null;
  fichier_url?: string | null;
};

type Conversation = {
  id: number;
  nom?: string;
  type?: "privee" | "groupe";
  users?: AppUser[];
  messages?: ChatMessage[];
  created_at?: string;
  updated_at?: string;
};

type Kpis = {
  users: number;
  conversations: number;
  messages: number;
  onlineUsers: number;
  notifications: number;
};

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<AppUser | null>(null);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [recentConversations, setRecentConversations] = useState<Conversation[]>([]);
  const [kpis, setKpis] = useState<Kpis>({
    users: 0,
    conversations: 0,
    messages: 0,
    onlineUsers: 0,
    notifications: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const authToken = localStorage.getItem("token") || sessionStorage.getItem("token");

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!authToken) {
        navigate("/");
        return;
      }

      try {
        const authHeaders = { Authorization: `Bearer ${authToken}` };
        const currentUserRes = await axios.get("http://localhost:8000/api/user", {
          headers: authHeaders,
        });

        const currentUser = currentUserRes.data as AppUser;
        setUser(currentUser);

        const requests = [
          axios.get("http://localhost:8000/api/conversations", { headers: authHeaders }),
          axios.get("http://localhost:8000/api/notifications", { headers: authHeaders }),
        ];

        if (currentUser.role === "admin") {
          requests.push(axios.get("http://localhost:8000/api/users", { headers: authHeaders }));
        }

        const settled = await Promise.allSettled(requests);

        const conversationsRes = settled[0];
        const notificationsRes = settled[1];
        const usersRes = settled[2];

        const usersData: AppUser[] =
          usersRes && usersRes.status === "fulfilled" && Array.isArray(usersRes.value.data)
            ? usersRes.value.data
            : [];

        const conversationsData: Conversation[] =
          conversationsRes.status === "fulfilled" && Array.isArray(conversationsRes.value.data)
            ? conversationsRes.value.data
            : [];

        const notificationsCount =
          notificationsRes &&
          notificationsRes.status === "fulfilled" &&
          Array.isArray(notificationsRes.value.data)
            ? notificationsRes.value.data.filter((item: { est_lu?: boolean }) => !item.est_lu)
                .length
            : 0;

        const totalMessages = conversationsData.reduce(
          (sum, conv) => sum + (conv.messages?.length || 0),
          0
        );
        const onlineUsers = usersData.filter((u) => u.statut === true).length;

        const recentPrivateConversations = conversationsData
          .filter((conv) => conv.type === "privee")
          .sort(
            (a, b) =>
              new Date(b.updated_at || b.created_at || 0).getTime() -
              new Date(a.updated_at || a.created_at || 0).getTime()
          )
          .slice(0, 2);

        setUsers(usersData);
        setRecentConversations(recentPrivateConversations);
        setKpis({
          users: usersData.length,
          conversations: conversationsData.length,
          messages: totalMessages,
          onlineUsers,
          notifications: notificationsCount,
        });
      } catch (err) {
        console.error("dashboard data fetch failed", err);
        navigate("/");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [authToken, navigate]);

  useEffect(() => {
    const handleNotificationsUpdated = (event: Event) => {
      const customEvent = event as CustomEvent<{ unreadCount?: number }>;
      const unreadCount = customEvent.detail?.unreadCount;

      if (typeof unreadCount === "number") {
        setKpis((prev) => ({
          ...prev,
          notifications: unreadCount,
        }));
      }
    };

    window.addEventListener("notifications:updated", handleNotificationsUpdated as EventListener);

    return () => {
      window.removeEventListener(
        "notifications:updated",
        handleNotificationsUpdated as EventListener
      );
    };
  }, []);

  if (loading) {
    return <h3 className="dashboard-loading">Chargement...</h3>;
  }

  if (!user) {
    return <h3 className="dashboard-loading">Chargement...</h3>;
  }

  const adminsCount = users.filter((u) => u.role === "admin").length;
  const membersCount = users.filter((u) => u.role !== "admin").length;

  const getConversationName = (conv: Conversation) => {
    if (conv.nom) return conv.nom;
    if (!conv.users || conv.users.length === 0) return `Conversation #${conv.id}`;

    const otherUsers = conv.users.filter((u) => u.id !== user?.id);
    if (otherUsers.length > 0) {
      return otherUsers[0].name;
    }

    return conv.users[0].name;
  };

  const getConversationAvatar = (conv: Conversation) => {
    const name = getConversationName(conv);
    return name?.charAt(0).toUpperCase() || "U";
  };

  const getLastMessage = (conv: Conversation) => {
    const lastMsg = conv.messages?.[conv.messages.length - 1];
    if (!lastMsg) return "Pas de messages";
    if (!lastMsg.message && (lastMsg.fichier || lastMsg.fichier_url)) {
      return "Fichier joint";
    }
    return lastMsg.message.length > 50
      ? `${lastMsg.message.substring(0, 50)}...`
      : lastMsg.message;
  };

  const getLastMessageTime = (conv: Conversation) => {
    const lastMsg = conv.messages?.[conv.messages.length - 1];
    const dateValue = lastMsg?.created_at || conv.updated_at || conv.created_at;
    if (!dateValue) return "";
    return new Date(dateValue).toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="app-dashboard">
      <NavHorizontale user={user} />
      <div className="app-content">
        <NavVerticale user={user} activeKey="dashboard" />

        <main className="app-main">
          <div className="card">
            <h2>
              {user.role === "admin"
                ? "Tableau de bord administrateur"
                : "Tableau de bord"}
            </h2>
          </div>

          {error ? (
            <div className="card info-box">
              <p>{error}</p>
            </div>
          ) : (
            <>
              <section className="admin-kpi-grid">
                <CarteKPI label="Conversations" valeur={kpis.conversations} />
                <CarteKPI label="Messages" valeur={kpis.messages} />
                {user.role !== "admin" && (
                  <CarteKPI label="Notifications" valeur={kpis.notifications} />
                )}
                {user.role === "admin" && (
                  <>
                    <CarteKPI label="Utilisateurs" valeur={kpis.users} />
                    <CarteKPI label="Utilisateurs en ligne" valeur={kpis.onlineUsers} />
                  </>
                )}
              </section>

              <section
                className="admin-dashboard-panels"
                style={{ gridTemplateColumns: user.role === "admin" ? undefined : "1fr" }}
              >
                <div className="card">
                  <h3>Conversations recentes</h3>
                  {recentConversations.length === 0 ? (
                    <p>Aucune conversation pour le moment.</p>
                  ) : (
                    <div
                      className="whatsapp-list dashboard-recent-list"
                      style={{
                        width: "100%",
                        maxWidth: "100%",
                        borderRadius: "8px",
                        overflow: "hidden",
                        overflowX: "hidden",
                        border: "1px solid #e2e8f0",
                        backgroundColor: "white",
                        boxSizing: "border-box",
                      }}
                    >
                      {recentConversations.map((conv) => (
                        <div
                          key={conv.id}
                          className="whatsapp-item dashboard-recent-item"
                          onClick={() => navigate(`/conversations?convId=${conv.id}`)}
                          style={{
                            cursor: "pointer",
                            width: "100%",
                            maxWidth: "100%",
                            minWidth: 0,
                            boxSizing: "border-box",
                          }}
                        >
                          <div className="whatsapp-avatar">{getConversationAvatar(conv)}</div>
                          <div className="whatsapp-content">
                            <div className="whatsapp-header">
                              <span className="whatsapp-name">{getConversationName(conv)}</span>
                              <span className="whatsapp-time">{getLastMessageTime(conv)}</span>
                            </div>
                            <div className="whatsapp-preview">{getLastMessage(conv)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {user.role === "admin" && (
                  <div className="card">
                    <h3>Repartition des roles</h3>
                    <div className="role-stats">
                      <p>Administrateurs: {adminsCount}</p>
                      <p>Utilisateurs: {membersCount}</p>
                    </div>
                  </div>
                )}
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
