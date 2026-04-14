import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import NavHorizontale from "../composants/NavHorizontale.jsx";
import NavVerticale from "../composants/NavVerticale.tsx";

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
  messages_count?: number;
  created_at?: string;
  updated_at?: string;
};

const recupererTimestampDerniereActivite = (conv: Conversation): number => {
  const timestampDernierMessage = (conv.messages || []).reduce<number>((latest, msg) => {
    const ts = new Date(msg.created_at || 0).getTime();
    return Number.isNaN(ts) ? latest : Math.max(latest, ts);
  }, 0);

  if (timestampDernierMessage > 0) {
    return timestampDernierMessage;
  }

  const tsConversation = new Date(conv.updated_at || conv.created_at || 0).getTime();
  return Number.isNaN(tsConversation) ? 0 : tsConversation;
};

type Kpis = {
  users: number;
  conversations: number;
  messages: number;
  onlineUsers: number;
  notifications: number;
};

const STATUT_PROMESSE_REUSSIE = "fulfilled";

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<AppUser | null>(null);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [recentesConversations, setRecentesConversations] = useState<Conversation[]>([]);
  const [kpis, setKpis] = useState<Kpis>({
    users: 0,
    conversations: 0,
    messages: 0,
    onlineUsers: 0,
    notifications: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error] = useState("");
  const authToken = localStorage.getItem("token") || sessionStorage.getItem("token");
  useEffect(() => {
    const recupererDonneesTableauBord = async () => {
      if (!authToken) {
        navigate("/");
        return;
      }

      try {
        const entetesAuth = { Authorization: `Bearer ${authToken}` };
        const utilisateurActuelRes = await axios.get("http://localhost:8000/api/user", {
          headers: entetesAuth,
        });

        const utilisateurActuel = utilisateurActuelRes.data as AppUser;
        setUser(utilisateurActuel);

        const requetes = [
          axios.get("http://localhost:8000/api/conversations?with_messages=1", { headers: entetesAuth }),
          axios.get("http://localhost:8000/api/notifications/compter-non-lues", { headers: entetesAuth }),
        ];

        if (utilisateurActuel.role === "admin") {
          requetes.push(axios.get("http://localhost:8000/api/users", { headers: entetesAuth }));
        }

        const resultats = await Promise.allSettled(requetes);

        const reponseConversations = resultats[0];
        const reponseNotifications = resultats[1];
        const reponseUtilisateurs = resultats[2];

        const donneesUtilisateurs: AppUser[] =
          reponseUtilisateurs &&
          reponseUtilisateurs.status === STATUT_PROMESSE_REUSSIE &&
          Array.isArray(reponseUtilisateurs.value.data)
            ? reponseUtilisateurs.value.data
            : [];

        const donneesConversations: Conversation[] =
          reponseConversations.status === STATUT_PROMESSE_REUSSIE &&
          Array.isArray(reponseConversations.value.data)
            ? reponseConversations.value.data
            : [];

        const nombreNotifications =
          reponseNotifications &&
          reponseNotifications.status === STATUT_PROMESSE_REUSSIE
            ? Number(reponseNotifications.value.data?.nombre_non_lues ?? 0)
            : 0;

        const nombreMessages = donneesConversations.reduce(
          (somme, conv) => somme + Number(conv.messages_count ?? conv.messages?.length ?? 0),
          0
        );
        const utilisateursEnLigne = donneesUtilisateurs.filter((u) => u.statut === true).length;

        const conversationsPriveesRecentes = donneesConversations
          .filter((conv) => conv.type !== "groupe")
          .sort((a, b) => recupererTimestampDerniereActivite(b) - recupererTimestampDerniereActivite(a))
          .slice(0, 2);

        setUsers(donneesUtilisateurs);
        setRecentesConversations(conversationsPriveesRecentes);
        setKpis({
          users: donneesUtilisateurs.length,
          conversations: donneesConversations.length,
          messages: nombreMessages,
          onlineUsers: utilisateursEnLigne,
          notifications: nombreNotifications,
        });
      } catch (err) {
        console.error("dashboard data fetch failed", err);
        navigate("/");
      } finally {
        setLoading(false);
      }
    };

    recupererDonneesTableauBord();
  }, [authToken, navigate]);

  useEffect(() => {
    const gererNotificationsMisesAJour = (event: Event) => {
      const evenementPersonnalise = event as CustomEvent<{ nombreNonLues?: number }>;
      const nombreNonLus = evenementPersonnalise.detail?.nombreNonLues;

      if (typeof nombreNonLus === "number") {
        setKpis((prev) => ({
          ...prev,
          notifications: nombreNonLus,
        }));
      }
    };

    window.addEventListener("notifications:updated", gererNotificationsMisesAJour as EventListener);

    return () => {
      window.removeEventListener(
        "notifications:updated",
        gererNotificationsMisesAJour as EventListener
      );
    };
  }, []);

  if (loading) {
    return <h3 className="dashboard-loading">Chargement...</h3>;
  }

  if (!user) {
    return <h3 className="dashboard-loading">Chargement...</h3>;
  }

  const nombreAdmins = users.filter((u) => u.role === "admin").length;
  const nombreMembres = users.filter((u) => u.role !== "admin").length;

  const recupererNomConversation = (conv: Conversation) => {
    if (conv.nom) return conv.nom;
    if (!conv.users || conv.users.length === 0) return `Conversation #${conv.id}`;

    const autresUtilisateurs = conv.users.filter((u) => u.id !== user?.id);
    if (autresUtilisateurs.length > 0) {
      return autresUtilisateurs[0].name;
    }

    return conv.users[0].name;
  };

  const recupererAvatarConversation = (conv: Conversation) => {
    const nomConversation = recupererNomConversation(conv);
    return nomConversation?.charAt(0).toUpperCase() || "U";
  };

  const getDernierMessage = (conv: Conversation) => {
    const dernierMessage = conv.messages?.[conv.messages.length - 1];
    if (!dernierMessage) return "Pas de messages";
    if (!dernierMessage.message && (dernierMessage.fichier || dernierMessage.fichier_url)) {
      return "Fichier joint";
    }
    return dernierMessage.message.length > 50
      ? `${dernierMessage.message.substring(0, 50)}...`
      : dernierMessage.message;
  };

  const getHeureDernierMessage = (conv: Conversation) => {
    const dernierMessage = conv.messages?.[conv.messages.length - 1];
    const valeurDate = dernierMessage?.created_at || conv.updated_at || conv.created_at;
    if (!valeurDate) return "";
    return new Date(valeurDate).toLocaleTimeString("fr-FR", {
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
                <div className="card kpi-card">
                  <p className="kpi-label">Conversations</p>
                  <p className="kpi-value">{kpis.conversations}</p>
                </div>
                <div className="card kpi-card">
                  <p className="kpi-label">Messages</p>
                  <p className="kpi-value">{kpis.messages}</p>
                </div>
                {user.role !== "admin" && (
                  <div className="card kpi-card">
                    <p className="kpi-label">Notifications</p>
                    <p className="kpi-value">{kpis.notifications}</p>
                  </div>
                )}
                {user.role === "admin" && (
                  <>
                    <div className="card kpi-card">
                      <p className="kpi-label">Utilisateurs</p>
                      <p className="kpi-value">{kpis.users}</p>
                    </div>
                    <div className="card kpi-card">
                      <p className="kpi-label">Utilisateurs en ligne</p>
                      <p className="kpi-value">{kpis.onlineUsers}</p>
                    </div>
                  </>
                )}
              </section>

              <section
                className="admin-dashboard-panels"
                style={{ gridTemplateColumns: user.role === "admin" ? undefined : "1fr" }}
              >
                <div className="card">
                  <h3>Conversations recentes</h3>
                  {recentesConversations.length === 0 ? (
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
                      {recentesConversations.map((conv) => (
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
                          <div className="whatsapp-avatar">{recupererAvatarConversation(conv)}</div>
                          <div className="whatsapp-content">
                            <div className="whatsapp-header">
                              <span className="whatsapp-name">{recupererNomConversation(conv)}</span>
                              <span className="whatsapp-time">{getHeureDernierMessage(conv)}</span>
                            </div>
                            <div className="whatsapp-preview">{getDernierMessage(conv)}</div>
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
                      <p>Administrateurs: {nombreAdmins}</p>
                      <p>Utilisateurs: {nombreMembres}</p>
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
