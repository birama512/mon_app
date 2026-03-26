import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useSearchParams } from "react-router-dom";
import NavHorizontale from "../composants/NavHorizontale";
import NavVerticale from "../composants/NavVerticale.tsx";
import ListeConversations from "../composants/ListeConversations";
import BadgeNonLu from "../composants/BadgeNonLu";
import '../styles/Conversations.css';

type AppUser = {
  id: number;
  name: string;
  role: string;
  email?: string;
};

type Message = {
  id: number;
  message: string;
  created_at: string;
  expediteur_id: number;
  fichier?: string | null;
  fichier_url?: string | null;
  lecteurs?: {
    id: number;
    name?: string;
    pivot?: {
      lu_a?: string | null;
    };
  }[];
};

type Conversation = {
  id: number;
  nom?: string;
  type: "privee" | "groupe";
  users?: AppUser[];
  messages?: Message[];
  created_at: string;
  updated_at: string;
};

function Conversations() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [user, setUser] = useState<AppUser | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConvId, setSelectedConvId] = useState<number | null>(null);
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(null);
  const [messageText, setMessageText] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showChatMenu, setShowChatMenu] = useState(false);
  const [deleteMode, setDeleteMode] = useState(false);
  const [highlightedMessageId, setHighlightedMessageId] = useState<number | null>(null);
  const [availableUsers, setAvailableUsers] = useState<AppUser[]>([]);
  const [showNewConversation, setShowNewConversation] = useState(false);
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [createStatus, setCreateStatus] = useState("");
  const [globalSearch, setGlobalSearch] = useState("");

  const token = localStorage.getItem("token") || sessionStorage.getItem("token");

  const authHeaders = {
    headers: { Authorization: `Bearer ${token}` },
  };

  const getLastMessageDate = (conv: Conversation) => {
    const latestMessageDate = (conv.messages || []).reduce<number>((latest, msg) => {
      const createdAt = new Date(msg.created_at).getTime();
      return Number.isNaN(createdAt) ? latest : Math.max(latest, createdAt);
    }, 0);

    if (latestMessageDate > 0) {
      return latestMessageDate;
    }

    const updatedAt = new Date(conv.updated_at).getTime();
    return Number.isNaN(updatedAt) ? 0 : updatedAt;
  };

  const getLatestMessage = (conv: Conversation) => {
    if (!conv.messages || conv.messages.length === 0) return null;

    return conv.messages.reduce((latest: Message, msg: Message) => {
      return new Date(msg.created_at).getTime() > new Date(latest.created_at).getTime()
        ? msg
        : latest;
    });
  };

  const getConversationName = (conv: Conversation) => {
    const otherUser = conv.users?.find((u) => u.id !== user?.id);
    return otherUser?.name || "Conversation privée";
  };

  const getLastMessage = (conv: Conversation) => {
    const lastMsg = getLatestMessage(conv);
    if (!lastMsg) return "Pas de messages";
    if (!lastMsg.message && (lastMsg.fichier || lastMsg.fichier_url)) {
      return "Fichier joint";
    }
    return lastMsg.message.length > 50
      ? lastMsg.message.substring(0, 50) + "..."
      : lastMsg.message;
  };

  const hasUnreadMessages = (conv: Conversation, currentUserId?: number) => {
    if (!currentUserId) return false;

    return (conv.messages || []).some((msg) => {
      if (msg.expediteur_id === currentUserId) return false;

      const isReadByCurrentUser = (msg.lecteurs || []).some(
        (reader) => reader.id === currentUserId && !!reader.pivot?.lu_a
      );

      return !isReadByCurrentUser;
    });
  };

  const getUnreadCount = (conv: Conversation, currentUserId?: number) => {
    if (!currentUserId) return 0;

    return (conv.messages || []).filter((msg) => {
      if (msg.expediteur_id === currentUserId) return false;

      const isReadByCurrentUser = (msg.lecteurs || []).some(
        (reader) => reader.id === currentUserId && !!reader.pivot?.lu_a
      );

      return !isReadByCurrentUser;
    }).length;
  };

  const sortConversations = (items: Conversation[], currentUserId?: number) => {
    return [...items].sort((a, b) => {
      const aHasUnread = hasUnreadMessages(a, currentUserId);
      const bHasUnread = hasUnreadMessages(b, currentUserId);

      if (aHasUnread !== bHasUnread) {
        return aHasUnread ? -1 : 1;
      }

      return getLastMessageDate(b) - getLastMessageDate(a);
    });
  };

  const normalizeForSearch = (value: string) =>
    (value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

  const getFilteredConversations = (): Conversation[] => {
    const query = normalizeForSearch(globalSearch);
    if (!query) return conversations;

    return conversations.filter((conv) => {
      const name = normalizeForSearch(getConversationName(conv));
      const latest = getLatestMessage(conv);
      const rawMessage = latest?.message || (!latest?.message && (latest?.fichier || latest?.fichier_url) ? "fichier joint" : "");
      const message = normalizeForSearch(rawMessage);
      return name.includes(query) || message.includes(query);
    });
  };

  const markConversationMessagesAsReadLocally = (
    conv: Conversation,
    currentUserId?: number,
    readAt?: string
  ) => {
    if (!currentUserId) return conv;

    const luAt = readAt || new Date().toISOString();

    return {
      ...conv,
      messages: (conv.messages || []).map((msg) => {
        if (msg.expediteur_id === currentUserId) {
          return msg;
        }

        const existingReaders = msg.lecteurs || [];
        const existingReaderIndex = existingReaders.findIndex(
          (reader) => reader.id === currentUserId
        );

        if (existingReaderIndex >= 0) {
          const updatedReaders = [...existingReaders];
          updatedReaders[existingReaderIndex] = {
            ...updatedReaders[existingReaderIndex],
            pivot: {
              ...(updatedReaders[existingReaderIndex].pivot || {}),
              lu_a: luAt,
            },
          };

          return {
            ...msg,
            lecteurs: updatedReaders,
          };
        }

        return {
          ...msg,
          lecteurs: [
            ...existingReaders,
            {
              id: currentUserId,
              pivot: { lu_a: luAt },
            },
          ],
        };
      }),
    };
  };

  const markConversationAsRead = async (convId: number, currentUserId?: number) => {
    if (!currentUserId) return;

    try {
      const readAt = new Date().toISOString();
      await axios.post(
        `http://localhost:8000/api/conversations/${convId}/read`,
        {},
        authHeaders
      );

      setConversations((prev) =>
        sortConversations(
          prev.map((conv) =>
            conv.id === convId
              ? markConversationMessagesAsReadLocally(conv, currentUserId, readAt)
              : conv
          ),
          currentUserId
        )
      );

      setSelectedConv((prev) => {
        if (!prev || prev.id !== convId) return prev;
        return markConversationMessagesAsReadLocally(prev, currentUserId, readAt);
      });
    } catch {
      // If read sync fails, keep UI usable and avoid blocking chat selection.
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }

    const loadInitialData = async () => {
      let currentUser: AppUser;

      try {
        const userRes = await axios.get("http://localhost:8000/api/user", authHeaders);

        currentUser = userRes.data as AppUser;
        setUser(currentUser);
      } catch {
        navigate("/");
        setLoading(false);
        return;
      }

      try {
        const [conversationsRes, usersRes] = await Promise.allSettled([
          axios.get("http://localhost:8000/api/conversations", authHeaders),
          axios.get("http://localhost:8000/api/users/contacts", authHeaders),
        ]);

        if (usersRes.status === "fulfilled" && Array.isArray(usersRes.value.data)) {
          setAvailableUsers(
            usersRes.value.data.filter((candidate: AppUser) => candidate.id !== currentUser.id)
          );
        }

        if (conversationsRes.status !== "fulfilled") {
          throw conversationsRes.reason;
        }

        const conversationsData: Conversation[] = Array.isArray(conversationsRes.value.data)
          ? conversationsRes.value.data
          : [];

        if (usersRes.status !== "fulfilled") {
          const uniqueUsers = new Map<number, AppUser>();
          conversationsData.forEach((conv) => {
            (conv.users || []).forEach((participant) => {
              if (participant.id !== currentUser.id) {
                uniqueUsers.set(participant.id, participant);
              }
            });
          });
          setAvailableUsers(Array.from(uniqueUsers.values()));
        }

        // Filtrer SEULEMENT les conversations privées pour la liste principale
        const privateConvs = conversationsData.filter(
          (c: Conversation) => c.type === "privee"
        );
        const sorted = sortConversations(privateConvs, currentUser.id);

        // Ouvrir automatiquement la conversation ciblée via l'URL
        const convId = Number(searchParams.get("convId"));
        const msgId = Number(searchParams.get("msgId"));
        if (!Number.isNaN(convId) && convId > 0) {
          const targetConv = sorted.find((c: Conversation) => c.id === convId);
          if (targetConv) {
            setSelectedConvId(targetConv.id);
            setSelectedConv(targetConv);
            void markConversationAsRead(targetConv.id, currentUser.id);
            if (!Number.isNaN(msgId) && msgId > 0) {
              setHighlightedMessageId(msgId);
            }
          }
        }

        setConversations(sorted);
      } catch (err: any) {
        if (err?.response?.status === 401) {
          setError("Session expirée. Reconnectez-vous.");
        } else if (!err?.response) {
          setError("API indisponible (serveur ou base de données). Vérifiez Laravel/MySQL.");
        } else {
          setError(err?.response?.data?.message || "Impossible de charger les conversations");
        }
      } finally {
        setLoading(false);
      }
    };

    void loadInitialData();
  }, [navigate, token, searchParams]);

  const handleSelectConversation = (conv: Conversation) => {
    setSelectedConvId(conv.id);
    setSelectedConv(conv);
    setShowChatMenu(false);
    setDeleteMode(false);
    setHighlightedMessageId(null);
    void markConversationAsRead(conv.id, user?.id);
  };

  const createConversationWithUser = async (targetUserId: number) => {
    if (!targetUserId || !user) return;

    const existingConversation = conversations.find((conv) => {
      const ids = (conv.users || []).map((u) => u.id);
      return ids.includes(user.id) && ids.includes(targetUserId);
    });

    if (existingConversation) {
      handleSelectConversation(existingConversation);
      setShowNewConversation(false);
      setUserSearchTerm("");
      setCreateStatus("");
      return;
    }

    try {
      setCreateStatus("Création de la conversation...");

      const createdRes = await axios.post(
        "http://localhost:8000/api/conversations",
        {
          type: "privee",
          users: [targetUserId],
        },
        authHeaders
      );

      const detailRes = await axios.get(
        `http://localhost:8000/api/conversations/${createdRes.data.id}`,
        authHeaders
      );

      const createdConversation = detailRes.data as Conversation;

      setConversations((prev) => sortConversations([...prev, createdConversation], user.id));
      setSelectedConvId(createdConversation.id);
      setSelectedConv(createdConversation);
      setShowNewConversation(false);
      setUserSearchTerm("");
      setCreateStatus("");
    } catch (err: any) {
      setCreateStatus(err?.response?.data?.message || "Impossible de créer la conversation");
    }
  };

  const filteredAvailableUsers = availableUsers.filter((candidate) => {
    const q = userSearchTerm.trim().toLowerCase();
    if (!q) return true;

    return (
      candidate.name.toLowerCase().includes(q) ||
      (candidate.email || "").toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    if (!highlightedMessageId || !selectedConv) return;

    let attempts = 0;
    const maxAttempts = 8;

    const timer = setInterval(() => {
      const target = document.getElementById(`private-message-${highlightedMessageId}`);
      attempts += 1;

      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        clearInterval(timer);
      } else if (attempts >= maxAttempts) {
        clearInterval(timer);
      }
    }, 180);

    const clearHighlightTimer = setTimeout(() => {
      setHighlightedMessageId(null);
    }, 3500);

    return () => {
      clearInterval(timer);
      clearTimeout(clearHighlightTimer);
    };
  }, [highlightedMessageId, selectedConv]);

  const getConversationAvatar = (conv: Conversation) => {
    const otherUser = conv.users?.find((u) => u.id !== user?.id);
    return otherUser?.name?.charAt(0).toUpperCase() || "U";
  };

  const getLastMessageTime = (conv: Conversation) => {
    const lastMsg = getLatestMessage(conv);
    if (!lastMsg) return "";
    return formatConversationDate(lastMsg.created_at);
  };

  const getFileUrl = (msg: Message) => {
    if (msg.fichier_url) return msg.fichier_url;
    if (!msg.fichier) return null;
    if (msg.fichier.startsWith("http://") || msg.fichier.startsWith("https://")) {
      return msg.fichier;
    }
    return `http://localhost:8000/storage/${msg.fichier}`;
  };

  const getFileName = (msg: Message) => {
    const source = msg.fichier || msg.fichier_url || "";
    if (!source) return "fichier";

    const cleanSource = source.split("?")[0];
    const parts = cleanSource.split("/");
    const lastPart = parts[parts.length - 1] || "fichier";

    try {
      return decodeURIComponent(lastPart);
    } catch {
      return lastPart;
    }
  };

  const isImageFile = (msg: Message) => {
    const fileName = getFileName(msg).toLowerCase();
    return [".jpg", ".jpeg", ".png", ".gif", ".webp"].some((ext) =>
      fileName.endsWith(ext)
    );
  };

  const isSameDay = (a: Date, b: Date) => {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  };

  const getDayKey = (dateValue: string) => {
    const d = new Date(dateValue);
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  };

  const formatConversationDate = (dateValue: string) => {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "";

    const now = new Date();
    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);

    if (isSameDay(date, now)) {
      return date.toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    if (isSameDay(date, yesterday)) {
      return "Hier";
    }

    if (date.getFullYear() === now.getFullYear()) {
      return date.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
      });
    }

    return date.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    });
  };

  const formatMessageTime = (dateValue: string) => {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "";

    const now = new Date();
    if (isSameDay(date, now)) {
      return date.toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    return (
      date.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
      }) +
      " " +
      date.toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      })
    );
  };

  const formatReadAt = (dateValue?: string | null) => {
    if (!dateValue) return "";

    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "";

    const now = new Date();
    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);

    if (isSameDay(date, now)) {
      return date.toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    if (isSameDay(date, yesterday)) {
      return (
        "Hier " +
        date.toLocaleTimeString("fr-FR", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    }

    return (
      date.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
      }) +
      " " +
      date.toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      })
    );
  };

  const getGroupReadLabel = (msg: Message) => {
    const readers = (msg.lecteurs || []).filter(
      (reader) => reader.id !== msg.expediteur_id && !!reader.pivot?.lu_a
    );

    if (readers.length === 0) return "";

    const labels = readers.map((reader) => {
      const readAt = formatReadAt(reader.pivot?.lu_a);
      const readerName = reader.name || `Utilisateur #${reader.id}`;
      return readAt ? `${readerName} (${readAt})` : readerName;
    });

    return `Vu par ${labels.join(", ")}`;
  };

  const getDayLabel = (dateValue: string) => {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "";

    const now = new Date();
    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);

    if (isSameDay(date, now)) return "Aujourd'hui";
    if (isSameDay(date, yesterday)) return "Hier";

    return date.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const addEmoji = (emoji: string) => {
    setMessageText((prev) => prev + emoji);
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!messageText.trim() && !selectedFile) || !selectedConvId || !user) return;

    try {
      setError("");
      const formData = new FormData();
      formData.append("conversation_id", String(selectedConvId));
      if (messageText.trim()) {
        formData.append("message", messageText.trim());
      }
      if (selectedFile) {
        formData.append("fichier", selectedFile);
      }

      const res = await axios.post("http://localhost:8000/api/messages", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      // Mettre à jour la conversation sélectionnée avec le nouveau message
      setSelectedConv((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          messages: [...(prev.messages || []), res.data],
        };
      });

      // Mettre à jour la liste des conversations
      setConversations((prev) =>
        sortConversations(
          prev.map((conv) =>
            conv.id === selectedConvId
              ? {
                  ...conv,
                  messages: [...(conv.messages || []), res.data],
                  updated_at: res.data.created_at || new Date().toISOString(),
                }
              : conv
          ),
          user.id
        )
      );

      setMessageText("");
      setSelectedFile(null);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Impossible d'envoyer le message");
      console.error(err);
    }
  };

  const deleteConversation = async (conversationId: number) => {
    if (!conversationId) return;
    if (!window.confirm("Supprimer cette conversation ?")) return;

    try {
      await axios.delete(
        `http://localhost:8000/api/conversations/${conversationId}`,
        authHeaders
      );

      setConversations((prev) => prev.filter((conv) => conv.id !== conversationId));

      if (selectedConvId === conversationId) {
        setSelectedConv(null);
        setSelectedConvId(null);
        setMessageText("");
      }
    } catch (err) {
      setError("Impossible de supprimer la conversation");
    }
  };

  const deleteMessage = async (messageId: number) => {
    try {
      await axios.delete(`http://localhost:8000/api/messages/${messageId}`, authHeaders);

      setSelectedConv((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          messages: (prev.messages || []).filter((msg) => msg.id !== messageId),
        };
      });

      setConversations((prev) =>
        sortConversations(
          prev.map((conv) => {
            if (conv.id !== selectedConvId) return conv;
            const remainingMessages = (conv.messages || []).filter(
              (msg) => msg.id !== messageId
            );
            const lastRemainingMessage = remainingMessages.reduce<Message | null>(
              (latest, msg) => {
                if (!latest) return msg;
                return new Date(msg.created_at).getTime() >
                  new Date(latest.created_at).getTime()
                  ? msg
                  : latest;
              },
              null
            );

            return {
              ...conv,
              messages: remainingMessages,
              // Après suppression, l'aperçu doit reprendre l'heure du dernier message restant
              updated_at: lastRemainingMessage?.created_at || conv.updated_at,
            };
          }),
          user?.id
        )
      );
    } catch (err: any) {
      setError(err?.response?.data?.message || "Impossible de supprimer le message");
    }
  };

  if (!user) {
    return <h3 style={{ padding: "2rem" }}>Chargement...</h3>;
  }

  return (
    <div className="app-dashboard">
      <NavHorizontale user={user} onSearch={setGlobalSearch} />
      <div className="app-content">
        <NavVerticale user={user} activeKey="conversations" />

        <main className="app-main">
          <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: "1rem", height: "100%", minHeight: 0 }}>
            {/* Liste des conversations - Colonne gauche */}
            <div
              style={{
                backgroundColor: "white",
                borderRadius: "8px",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              }}
            >
              {loading && <p style={{ padding: "1rem", margin: 0 }}>Chargement...</p>}
              {error && <p style={{ padding: "1rem", margin: 0, color: "red" }}>{error}</p>}

              <div style={{ padding: "0.75rem", borderBottom: "1px solid #e2e8f0" }}>
                {!showNewConversation ? (
                  <button
                    type="button"
                    onClick={() => {
                      setCreateStatus("");
                      setShowNewConversation(true);
                    }}
                    style={{
                      width: "100%",
                      border: "none",
                      borderRadius: "8px",
                      backgroundColor: "#2d81ff",
                      color: "white",
                      padding: "0.55rem 0.7rem",
                      cursor: "pointer",
                      fontWeight: 700,
                    }}
                  >
                    + Nouvelle conversation
                  </button>
                ) : (
                  <div style={{ display: "grid", gap: "0.5rem" }}>
                    <input
                      type="search"
                      value={userSearchTerm}
                      onChange={(e) => setUserSearchTerm(e.target.value)}
                      placeholder="Rechercher un utilisateur..."
                      style={{
                        padding: "0.5rem",
                        border: "1px solid #cbd5e1",
                        borderRadius: "8px",
                        fontSize: "0.9rem",
                      }}
                    />
                    <div
                      style={{
                        maxHeight: "190px",
                        overflowY: "auto",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        backgroundColor: "#f8fafc",
                      }}
                    >
                      {filteredAvailableUsers.length === 0 ? (
                        <div style={{ padding: "0.6rem", fontSize: "0.85rem", color: "#64748b" }}>
                          Aucun utilisateur trouvé.
                        </div>
                      ) : (
                        filteredAvailableUsers.map((candidate) => (
                          <div
                            key={candidate.id}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: "0.5rem",
                              padding: "0.5rem 0.6rem",
                              borderBottom: "1px solid #e2e8f0",
                              backgroundColor: "white",
                            }}
                          >
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: "0.88rem", fontWeight: 700, color: "#0f172a" }}>
                                {candidate.name}
                              </div>
                              {!!candidate.email && (
                                <div
                                  style={{
                                    fontSize: "0.76rem",
                                    color: "#64748b",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  {candidate.email}
                                </div>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => createConversationWithUser(candidate.id)}
                              style={{
                                border: "none",
                                borderRadius: "7px",
                                backgroundColor: "#16a34a",
                                color: "white",
                                padding: "0.35rem 0.55rem",
                                cursor: "pointer",
                                fontWeight: 700,
                                fontSize: "0.76rem",
                                flexShrink: 0,
                              }}
                            >
                              Message
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                    <div style={{ display: "flex", justifyContent: "flex-end" }}>
                      <button
                        type="button"
                        onClick={() => {
                          setShowNewConversation(false);
                          setUserSearchTerm("");
                          setCreateStatus("");
                        }}
                        style={{
                          border: "1px solid #cbd5e1",
                          borderRadius: "8px",
                          backgroundColor: "white",
                          color: "#334155",
                          padding: "0.5rem 0.6rem",
                          cursor: "pointer",
                          fontWeight: 600,
                        }}
                      >
                        Annuler
                      </button>
                    </div>
                    {!!createStatus && (
                      <span style={{ fontSize: "0.78rem", color: "#b91c1c" }}>{createStatus}</span>
                    )}
                  </div>
                )}
              </div>

              <div
                className="whatsapp-list"
                style={{
                  flex: 1,
                  overflowY: "auto",
                }}
              >
                {getFilteredConversations().length === 0 ? (
                  <div style={{ padding: "2rem", textAlign: "center", color: "#666" }}>
                    {globalSearch.trim() ? "Aucune conversation trouvée" : "Aucune conversation"}
                  </div>
                ) : (
                  getFilteredConversations().map((conv) => {
                    const unreadCount = getUnreadCount(conv, user?.id);
                    const isUnread = unreadCount > 0;

                    return (
                      <div
                        key={conv.id}
                        className="whatsapp-item"
                        onClick={() => handleSelectConversation(conv)}
                        style={{
                          cursor: "pointer",
                          backgroundColor: selectedConvId === conv.id ? "#f0f0f0" : "transparent",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "0.5rem",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0, flex: 1 }}>
                          <div className="whatsapp-avatar">
                            {getConversationAvatar(conv)}
                          </div>
                          <div className="whatsapp-content">
                            <div className="whatsapp-header">
                              <span
                                className="whatsapp-name"
                                style={{ fontWeight: isUnread ? 700 : 500 }}
                              >
                                {getConversationName(conv)}
                              </span>
                              <span
                                className="whatsapp-time"
                                style={{ color: isUnread ? "#15803d" : undefined, fontWeight: isUnread ? 700 : 500 }}
                              >
                                {getLastMessageTime(conv)}
                              </span>
                            </div>
                            <div
                              className="whatsapp-preview"
                              style={{
                                fontWeight: isUnread ? 600 : 400,
                                color: isUnread ? "#0f172a" : "#64748b",
                              }}
                            >
                              {getLastMessage(conv)}
                            </div>
                          </div>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          {isUnread && (
                            <span
                              style={{
                                minWidth: "20px",
                                height: "20px",
                                padding: "0 6px",
                                borderRadius: "999px",
                                backgroundColor: "#16a34a",
                                color: "white",
                                fontSize: "0.72rem",
                                fontWeight: 700,
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              {unreadCount > 99 ? "99+" : unreadCount}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteConversation(conv.id);
                            }}
                            aria-label="Supprimer la conversation"
                            title="Supprimer"
                            style={{
                              width: "32px",
                              height: "32px",
                              backgroundColor: "#7f1d1d",
                              color: "white",
                              border: "none",
                              borderRadius: "6px",
                              cursor: "pointer",
                              fontSize: "0.95rem",
                              fontWeight: "600",
                              flexShrink: 0,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              lineHeight: 1,
                            }}
                          >
                            {"\uD83D\uDDD1"}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Zone de chat - Colonne droite */}
            {selectedConv ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                  backgroundColor: "white",
                  borderRadius: "8px",
                  overflow: "hidden",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                }}
              >
                {/* Header */}
                <div
                  style={{
                    padding: "1rem",
                    borderBottom: "1px solid #e2e8f0",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <div
                      style={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "50%",
                        background: "linear-gradient(135deg, #2d81ff 0%, #1f65d9 100%)",
                        color: "white",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "700",
                        fontSize: "1rem",
                      }}
                    >
                      {getConversationAvatar(selectedConv)}
                    </div>
                    <h2 style={{ margin: 0, color: "#0f172a", fontSize: "1.1rem" }}>
                      {getConversationName(selectedConv)}
                    </h2>
                  </div>

                  <div style={{ position: "relative" }}>
                    <button
                      type="button"
                      onClick={() => setShowChatMenu((prev) => !prev)}
                      aria-label="Menu conversation"
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "8px",
                        border: "1px solid #e2e8f0",
                        backgroundColor: "white",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "3px",
                        cursor: "pointer",
                      }}
                    >
                      <span style={{ width: "4px", height: "4px", borderRadius: "50%", backgroundColor: "#0f172a" }} />
                      <span style={{ width: "4px", height: "4px", borderRadius: "50%", backgroundColor: "#0f172a" }} />
                      <span style={{ width: "4px", height: "4px", borderRadius: "50%", backgroundColor: "#0f172a" }} />
                    </button>

                    {showChatMenu && (
                      <div
                        style={{
                          position: "absolute",
                          top: "42px",
                          right: 0,
                          minWidth: "190px",
                          border: "1px solid #e2e8f0",
                          borderRadius: "8px",
                          backgroundColor: "white",
                          boxShadow: "0 10px 24px rgba(2, 6, 23, 0.12)",
                          zIndex: 5,
                          overflow: "hidden",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteMode((prev) => !prev);
                            setShowChatMenu(false);
                          }}
                          style={{
                            width: "100%",
                            textAlign: "left",
                            padding: "0.7rem 0.9rem",
                            border: "none",
                            backgroundColor: "white",
                            cursor: "pointer",
                            fontWeight: 600,
                            color: deleteMode ? "#7f1d1d" : "#0f172a",
                          }}
                        >
                          {deleteMode ? "Annuler" : "Supprimer des messages"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Messages */}
                <div
                  style={{
                    flex: 1,
                    overflowY: "auto",
                    padding: "1rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.75rem",
                    minHeight: 0,
                  }}
                >
                  {(selectedConv.messages || []).length === 0 ? (
                    <div style={{ textAlign: "center", color: "#999", margin: "auto" }}>
                      Aucun message. Commencez une conversation!
                    </div>
                  ) : (
                    [...(selectedConv.messages || [])]
                      .sort(
                        (a, b) =>
                          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
                      )
                      .map((msg, index, arr) => {
                        const currentDay = getDayKey(msg.created_at);
                        const previousDay =
                          index > 0 ? getDayKey(arr[index - 1].created_at) : null;
                        const showDaySeparator = index === 0 || currentDay !== previousDay;

                        return (
                          <div key={msg.id} id={`private-message-${msg.id}`}>
                            {showDaySeparator && (
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "center",
                                  margin: "0.5rem 0",
                                }}
                              >
                                <span
                                  style={{
                                    backgroundColor: "#e2e8f0",
                                    color: "#475569",
                                    borderRadius: "999px",
                                    padding: "0.2rem 0.7rem",
                                    fontSize: "0.75rem",
                                    fontWeight: 600,
                                  }}
                                >
                                  {getDayLabel(msg.created_at)}
                                </span>
                              </div>
                            )}
                            <div
                              style={{
                                display: "flex",
                                justifyContent:
                                  msg.expediteur_id === user.id ? "flex-end" : "flex-start",
                                alignItems: "center",
                                gap: "0.5rem",
                              }}
                            >
                              {deleteMode && msg.expediteur_id === user.id && (
                                <button
                                  type="button"
                                  onClick={() => deleteMessage(msg.id)}
                                  title="Supprimer le message"
                                  style={{
                                    border: "none",
                                    borderRadius: "6px",
                                    backgroundColor: "#fee2e2",
                                    color: "#991b1b",
                                    cursor: "pointer",
                                    padding: "0.35rem 0.55rem",
                                    fontSize: "0.75rem",
                                    fontWeight: 700,
                                  }}
                                >
                                  Suppr.
                                </button>
                              )}
                              <div
                                style={{
                                  maxWidth: "70%",
                                  padding: "0.75rem 1rem",
                                  borderRadius: "12px",
                                  backgroundColor:
                                    msg.expediteur_id === user.id ? "#2d81ff" : "#f0f0f0",
                                  color: msg.expediteur_id === user.id ? "white" : "#000",
                                  wordWrap: "break-word",
                                  outline:
                                    highlightedMessageId === msg.id
                                      ? "2px solid #f59e0b"
                                      : "none",
                                  boxShadow:
                                    highlightedMessageId === msg.id
                                      ? "0 0 0 3px rgba(245, 158, 11, 0.2)"
                                      : "none",
                                }}
                              >
                                {msg.message && (
                                  <div
                                    style={{
                                      display: "inline-flex",
                                      alignItems: "flex-end",
                                      gap: "0.4rem",
                                      flexWrap: "wrap",
                                    }}
                                  >
                                    <span style={{ whiteSpace: "pre-wrap" }}>{msg.message}</span>
                                    <span
                                      style={{
                                        fontSize: "0.64rem",
                                        lineHeight: 1,
                                        opacity: 0.72,
                                        transform: "translateY(2px)",
                                      }}
                                    >
                                      {formatMessageTime(msg.created_at)}
                                    </span>
                                  </div>
                                )}
                                {getFileUrl(msg) && (
                                  <div
                                    style={{
                                      marginTop: msg.message ? "0.6rem" : 0,
                                      display: "flex",
                                      flexDirection: "column",
                                      gap: "0.35rem",
                                    }}
                                  >
                                    <a
                                      href={getFileUrl(msg) || "#"}
                                      target="_blank"
                                      rel="noreferrer"
                                      style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "0.55rem",
                                        padding: "0.32rem 0.55rem",
                                        borderRadius: "9px",
                                        backgroundColor:
                                          msg.expediteur_id === user.id
                                            ? "rgba(255, 255, 255, 0.18)"
                                            : "#e2e8f0",
                                        color: msg.expediteur_id === user.id ? "#eff6ff" : "#0f172a",
                                        textDecoration: "none",
                                        maxWidth: "100%",
                                      }}
                                    >
                                      <span style={{ fontSize: "0.82rem", lineHeight: 1 }}>
                                        {isImageFile(msg) ? "Image" : "Fichier"}
                                      </span>
                                      <span
                                        style={{
                                          fontSize: "0.76rem",
                                          fontWeight: 700,
                                          overflow: "hidden",
                                          textOverflow: "ellipsis",
                                          whiteSpace: "nowrap",
                                        }}
                                      >
                                        {isImageFile(msg) ? "Voir l'image" : getFileName(msg)}
                                      </span>
                                    </a>
                                  </div>
                                )}
                                {!msg.message && (
                                  <div
                                    style={{
                                      marginTop: "0.45rem",
                                      fontSize: "0.64rem",
                                      lineHeight: 1,
                                      opacity: 0.72,
                                      textAlign: msg.expediteur_id === user.id ? "right" : "left",
                                      transform: "translateY(2px)",
                                    }}
                                  >
                                    {formatMessageTime(msg.created_at)}
                                  </div>
                                )}
                                {selectedConv.type === "groupe" &&
                                  msg.expediteur_id === user.id &&
                                  !!getGroupReadLabel(msg) && (
                                  <div
                                    style={{
                                      marginTop: "0.45rem",
                                      fontSize: "0.68rem",
                                      lineHeight: 1.3,
                                      opacity: 0.8,
                                      textAlign: "right",
                                      color: msg.expediteur_id === user.id ? "#dbeafe" : "#475569",
                                      whiteSpace: "pre-wrap",
                                    }}
                                  >
                                    {getGroupReadLabel(msg)}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                  )}
                </div>

                {/* Form */}
                <form
                  onSubmit={sendMessage}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr auto",
                    gap: "0.75rem",
                    padding: "1rem",
                    borderTop: "1px solid #e2e8f0",
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                      {["😀", "😂", "👍", "❤️", "🔥", "🎉"].map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => addEmoji(emoji)}
                          style={{
                            border: "1px solid #e2e8f0",
                            background: "#f8fafc",
                            borderRadius: "6px",
                            cursor: "pointer",
                            padding: "0.2rem 0.45rem",
                            fontSize: "1rem",
                          }}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="Écrire un message..."
                      style={{
                        padding: "0.75rem",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        fontSize: "1rem",
                      }}
                    />
                    <input
                      type="file"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                      style={{ fontSize: "0.9rem" }}
                    />
                    {selectedFile && (
                      <div style={{ fontSize: "0.85rem", color: "#334155" }}>
                        Fichier: {selectedFile.name}
                      </div>
                    )}
                  </div>
                  <button
                    type="submit"
                    style={{
                      padding: "0.55rem 1rem",
                      height: "fit-content",
                      alignSelf: "end",
                      backgroundColor: "#2d81ff",
                      color: "white",
                      border: "none",
                      borderRadius: "7px",
                      cursor: "pointer",
                      fontWeight: "600",
                      fontSize: "0.9rem",
                    }}
                  >
                    Envoyer
                  </button>
                </form>
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "white",
                  borderRadius: "8px",
                  color: "#999",
                  fontSize: "1.1rem",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                }}
              >
                Sélectionnez une conversation
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default Conversations;
