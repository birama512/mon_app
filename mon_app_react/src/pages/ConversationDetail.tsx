import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import NavHorizontale from "../composants/NavHorizontale";
import NavVerticale from "../composants/NavVerticale";
import '../styles/Conversations.css';

type AppUser = {
  id: number;
  name: string;
  role: string;
};

type Message = {
  id: number;
  message: string;
  created_at: string;
  expediteur_id: number;
  expediteur?: AppUser;
};

type Conversation = {
  id: number;
  nom?: string;
  type: "privee" | "groupe";
  users?: AppUser[];
  messages?: Message[];
};

function ConversationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [user, setUser] = useState<AppUser | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [showMembers, setShowMembers] = useState(false);

  const token = localStorage.getItem("token") || sessionStorage.getItem("token");

  const authHeaders = {
    headers: { Authorization: `Bearer ${token}` },
  };

  useEffect(() => {
    if (!id || !token) return;

    // Récupérer l'utilisateur actuel
    axios
      .get("http://localhost:8000/api/user", authHeaders)
      .then((res) => setUser(res.data))
      .catch(() => navigate("/"));

    // Récupérer la conversation
    axios
      .get(`http://localhost:8000/api/conversations/${id}`, authHeaders)
      .then((res) => {
        setConversation(res.data);
        setMessages(res.data.messages || []);
      })
      .catch(console.error);
  }, [id, token, navigate]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      const res = await axios.post(
        "http://localhost:8000/api/messages",
        {
          conversation_id: id,
          message: text.trim(),
        },
        authHeaders
      );
      setMessages((prev) => [...prev, res.data]);
      setText("");
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Erreur lors de l'envoi du message");
    }
  };

  const getConversationTitle = () => {
    if (!conversation || !user) return "Conversation";

    if (conversation.type === "groupe") {
      return conversation.nom || "Groupe sans nom";
    } else {
      // Pour les conversations privées, afficher le nom de l'autre utilisateur
      const otherUser = conversation.users?.find((u) => u.id !== user.id);
      return otherUser?.name || "Conversation privée";
    }
  };

  if (!user) {
    return <h3 style={{ padding: "2rem" }}>Chargement...</h3>;
  }

  return (
    <div className="app-dashboard">
      <NavHorizontale user={user} />
      <div className="app-content">
        <NavVerticale user={user} activeKey="conversations" />

        <main className="app-main">
          <div style={{ display: "flex", flexDirection: "column", height: "100%", gap: "1rem" }}>
            {/* Header */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "1rem",
                backgroundColor: "white",
                borderRadius: "8px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              }}
            >
              <div>
                <h2 style={{ margin: 0, color: "#0f172a" }}>{getConversationTitle()}</h2>
                {conversation?.type === "groupe" && (
                  <p style={{ margin: "0.5rem 0 0", color: "#666", fontSize: "0.9rem" }}>
                    {conversation.users?.length} membres
                  </p>
                )}
              </div>

              {/* Afficher le bouton pour voir les membres SEULEMENT pour les groupes */}
              {conversation?.type === "groupe" && (
                <button
                  onClick={() => setShowMembers(!showMembers)}
                  style={{
                    padding: "0.5rem 1rem",
                    backgroundColor: showMembers ? "#2d81ff" : "#f3f4f6",
                    color: showMembers ? "white" : "#0f172a",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: "600",
                    fontSize: "0.9rem",
                  }}
                >
                  {showMembers ? "Masquer" : "Membres"}
                </button>
              )}
            </div>

            {/* Afficher les membres SEULEMENT pour les groupes */}
            {showMembers && conversation?.type === "groupe" && (
              <div
                style={{
                  backgroundColor: "white",
                  borderRadius: "8px",
                  padding: "1rem",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                }}
              >
                <h3 style={{ margin: "0 0 1rem", fontSize: "1rem", color: "#0f172a" }}>
                  Membres ({conversation.users?.length})
                </h3>
                <ul
                  style={{
                    listStyle: "none",
                    margin: 0,
                    padding: 0,
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
                    gap: "0.75rem",
                  }}
                >
                  {(conversation.users || []).map((u) => (
                    <li
                      key={u.id}
                      style={{
                        padding: "0.75rem",
                        backgroundColor: "#f8fafc",
                        borderRadius: "6px",
                        border: "1px solid #e2e8f0",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                      }}
                    >
                      <div
                        style={{
                          width: "32px",
                          height: "32px",
                          borderRadius: "50%",
                          background: "linear-gradient(135deg, #2d81ff 0%, #1f65d9 100%)",
                          color: "white",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "0.85rem",
                          fontWeight: "700",
                          flexShrink: 0,
                        }}
                      >
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <span style={{ fontSize: "0.9rem" }}>{u.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Messages */}
            <div
              style={{
                flex: 1,
                backgroundColor: "white",
                borderRadius: "8px",
                padding: "1rem",
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                gap: "1rem",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              }}
            >
              {messages.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    color: "#999",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100%",
                  }}
                >
                  Aucun message. Commencez une conversation!
                </div>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: m.expediteur_id === user.id ? "flex-end" : "flex-start",
                    }}
                  >
                    <div
                      style={{
                        maxWidth: "70%",
                        padding: "0.75rem 1rem",
                        borderRadius: "12px",
                        backgroundColor:
                          m.expediteur_id === user.id ? "#2d81ff" : "#f0f0f0",
                        color: m.expediteur_id === user.id ? "white" : "#000",
                        wordWrap: "break-word",
                      }}
                    >
                      {m.message}
                    </div>
                    <small
                      style={{
                        marginTop: "0.25rem",
                        color: "#999",
                        fontSize: "0.75rem",
                      }}
                    >
                      {new Date(m.created_at).toLocaleTimeString("fr-FR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </small>
                  </div>
                ))
              )}
            </div>

            {/* Message Form */}
            {error && <p style={{ color: "red", margin: 0 }}>{error}</p>}
            <form
              onSubmit={sendMessage}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr auto",
                gap: "0.75rem",
              }}
            >
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Écrire un message..."
                style={{
                  padding: "0.75rem",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                  fontSize: "1rem",
                }}
              />
              <button
                type="submit"
                style={{
                  padding: "0.75rem 1.5rem",
                  backgroundColor: "#2d81ff",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
              >
                Envoyer
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}

export default ConversationDetail;
