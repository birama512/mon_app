import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate, useSearchParams } from "react-router-dom";
import NavHorizontale from "../composants/NavHorizontale";
import NavVerticale from "../composants/NavVerticale.tsx";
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

const STATUT_PROMESSE_REUSSIE = "fulfilled";

function Conversations() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [user, setUser] = useState<AppUser | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [conversationSelectionneeId, setConversationSelectionneeId] = useState<number | null>(null);
  const [conversationSelectionnee, setConversationSelectionnee] = useState<Conversation | null>(null);
  const [texteMessage, setTexteMessage] = useState("");
  const [fichierSelectionne, setFichierSelectionne] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState("");
  const [afficherMenuConversation, setAfficherMenuConversation] = useState(false);
  const [modeSuppression, setModeSuppression] = useState(false);
  const [idMessageSurligne, setIdMessageSurligne] = useState<number | null>(null);
  const [utilisateursDisponibles, setUtilisateursDisponibles] = useState<AppUser[]>([]);
  const [afficherNouvelleConversation, setAfficherNouvelleConversation] = useState(false);
  const [termeRechercheUtilisateur, setTermeRechercheUtilisateur] = useState("");
  const [statutCreation, setStatutCreation] = useState("");
  const [rechercheGlobale, setRechercheGlobale] = useState("");

  const token = localStorage.getItem("token") || sessionStorage.getItem("token");

  const authHeaders = {
    headers: { Authorization: `Bearer ${token}` },
  };

  const recupererDateDernierMessage = (conv: Conversation) => {
    const dateDernierMessage = (conv.messages || []).reduce<number>((latest, msg) => {
      const createdAt = new Date(msg.created_at).getTime();
      return Number.isNaN(createdAt) ? latest : Math.max(latest, createdAt);
    }, 0);

    if (dateDernierMessage > 0) {
      return dateDernierMessage;
    }

    const updatedAt = new Date(conv.updated_at).getTime();
    return Number.isNaN(updatedAt) ? 0 : updatedAt;
  };

  const recupererDernierMessage = (conv: Conversation) => {
    if (!conv.messages || conv.messages.length === 0) return null;

    return conv.messages.reduce((latest: Message, msg: Message) => {
      return new Date(msg.created_at).getTime() > new Date(latest.created_at).getTime()
        ? msg
        : latest;
    });
  };

  const recupererNomConversation = useCallback((conv: Conversation) => {
    const autreUtilisateur = conv.users?.find((u) => u.id !== user?.id);
    return autreUtilisateur?.name || "Conversation privée";
  }, [user?.id]);

  const recupererTexteDernierMessage = (conv: Conversation) => {
    const dernierMessage = recupererDernierMessage(conv);
    if (!dernierMessage) return "Pas de messages";
    if (!dernierMessage.message && (dernierMessage.fichier || dernierMessage.fichier_url)) {
      return "Fichier joint";
    }
    return dernierMessage.message.length > 50
      ? dernierMessage.message.substring(0, 50) + "..."
      : dernierMessage.message;
  };

  const aMessagesNonLus = (conv: Conversation, utilisateurActuelId?: number) => {
    if (!utilisateurActuelId) return false;

    return (conv.messages || []).some((msg) => {
      if (msg.expediteur_id === utilisateurActuelId) return false;

      const estLuParUtilisateurActuel = (msg.lecteurs || []).some(
        (reader) => reader.id === utilisateurActuelId && !!reader.pivot?.lu_a
      );

      return !estLuParUtilisateurActuel;
    });
  };

  const recupererNombreNonLus = (conv: Conversation, utilisateurActuelId?: number) => {
    if (!utilisateurActuelId) return 0;

    return (conv.messages || []).filter((msg) => {
      if (msg.expediteur_id === utilisateurActuelId) return false;

      const estLuParUtilisateurActuel = (msg.lecteurs || []).some(
        (reader) => reader.id === utilisateurActuelId && !!reader.pivot?.lu_a
      );

      return !estLuParUtilisateurActuel;
    }).length;
  };

  const trierConversations = (items: Conversation[], utilisateurActuelId?: number) => {
    return [...items].sort((a, b) => {
      const aHasUnread = aMessagesNonLus(a, utilisateurActuelId);
      const bHasUnread = aMessagesNonLus(b, utilisateurActuelId);

      if (aHasUnread !== bHasUnread) {
        return aHasUnread ? -1 : 1;
      }

      return recupererDateDernierMessage(b) - recupererDateDernierMessage(a);
    });
  };

  const normaliserPourRecherche = (value: string) =>
    (value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

  const recupererConversationsFiltrees = useCallback((): Conversation[] => {
    const requete = normaliserPourRecherche(rechercheGlobale);
    if (!requete) return conversations;

    return conversations.filter((conv) => {
      const name = normaliserPourRecherche(recupererNomConversation(conv));
      const latest = recupererDernierMessage(conv);
      const rawMessage = latest?.message || (!latest?.message && (latest?.fichier || latest?.fichier_url) ? "fichier joint" : "");
      const message = normaliserPourRecherche(rawMessage);
      return name.includes(requete) || message.includes(requete);
    });
  }, [conversations, rechercheGlobale, recupererNomConversation]);

  const marquerMessagesConversationCommeLusLocalement = (
    conv: Conversation,
    utilisateurActuelId?: number,
    luA?: string
  ) => {
    if (!utilisateurActuelId) return conv;

    const luAt = luA || new Date().toISOString();

    return {
      ...conv,
      messages: (conv.messages || []).map((msg) => {
        if (msg.expediteur_id === utilisateurActuelId) {
          return msg;
        }

        const existingReaders = msg.lecteurs || [];
        const existingReaderIndex = existingReaders.findIndex(
          (reader) => reader.id === utilisateurActuelId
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
              id: utilisateurActuelId,
              pivot: { lu_a: luAt },
            },
          ],
        };
      }),
    };
  };

  const marquerConversationCommeLue = async (conversationId: number, utilisateurActuelId?: number) => {
    if (!utilisateurActuelId) return;

    try {
      const luA = new Date().toISOString();
      await axios.post(
        `http://localhost:8000/api/conversations/${conversationId}/lire`,
        {},
        authHeaders
      );

      setConversations((prev) =>
        trierConversations(
          prev.map((conv) =>
            conv.id === conversationId
              ? marquerMessagesConversationCommeLusLocalement(conv, utilisateurActuelId, luA)
              : conv
          ),
          utilisateurActuelId
        )
      );

      setConversationSelectionnee((prev) => {
        if (!prev || prev.id !== conversationId) return prev;
        return marquerMessagesConversationCommeLusLocalement(prev, utilisateurActuelId, luA);
      });
    } catch {
    }
  };
  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }

    const chargerDonneesInitiales = async () => {
      let utilisateurActuel: AppUser;

      try {
        const userRes = await axios.get("http://localhost:8000/api/user", authHeaders);

        utilisateurActuel = userRes.data as AppUser;
        setUser(utilisateurActuel);
      } catch {
        navigate("/");
        setLoading(false);
        return;
      }

      try {
        const [reponseConversations, reponseUtilisateurs] = await Promise.allSettled([
          axios.get("http://localhost:8000/api/conversations?with_messages=1", authHeaders),
          axios.get("http://localhost:8000/api/users/contacts", authHeaders),
        ]);

        if (reponseUtilisateurs.status === STATUT_PROMESSE_REUSSIE && Array.isArray(reponseUtilisateurs.value.data)) {
          setUtilisateursDisponibles(
            reponseUtilisateurs.value.data.filter((candidate: AppUser) => candidate.id !== utilisateurActuel.id)
          );
        }

        if (reponseConversations.status !== STATUT_PROMESSE_REUSSIE) {
          throw reponseConversations.reason;
        }

        const donneesConversations: Conversation[] = Array.isArray(reponseConversations.value.data)
          ? reponseConversations.value.data
          : [];

        if (reponseUtilisateurs.status !== STATUT_PROMESSE_REUSSIE) {
          const utilisateursUniques = new Map<number, AppUser>();
          donneesConversations.forEach((conv) => {
            (conv.users || []).forEach((participant) => {
              if (participant.id !== utilisateurActuel.id) {
                utilisateursUniques.set(participant.id, participant);
              }
            });
          });
          setUtilisateursDisponibles(Array.from(utilisateursUniques.values()));
        }
        const conversationsPrivees = donneesConversations.filter(
          (c: Conversation) => c.type === "privee"
        );
        const conversationsTriees = trierConversations(conversationsPrivees, utilisateurActuel.id);
        const conversationId = Number(searchParams.get("conversationId"));
        const messageId = Number(searchParams.get("messageId"));
        if (!Number.isNaN(conversationId) && conversationId > 0) {
          const conversationCible = conversationsTriees.find((c: Conversation) => c.id === conversationId);
          if (conversationCible) {
            setConversationSelectionneeId(conversationCible.id);
            setConversationSelectionnee(conversationCible);
            void marquerConversationCommeLue(conversationCible.id, utilisateurActuel.id);
            if (!Number.isNaN(messageId) && messageId > 0) {
              setIdMessageSurligne(messageId);
            }
          }
        }

        setConversations(conversationsTriees);
      } catch (err: any) {
        if (err?.response?.status === 401) {
          setErreur("Session expirée. Reconnectez-vous.");
        } else if (!err?.response) {
          setErreur("API indisponible (serveur ou base de données). Vérifiez Laravel/MySQL.");
        } else {
          setErreur(err?.response?.data?.message || "Impossible de charger les conversations");
        }
      } finally {
        setLoading(false);
      }
    };

    void chargerDonneesInitiales();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate, token, searchParams]);

  const gererSelectionConversation = (conv: Conversation) => {
    setConversationSelectionneeId(conv.id);
    setConversationSelectionnee(conv);
    setAfficherMenuConversation(false);
    setModeSuppression(false);
    setIdMessageSurligne(null);
    void marquerConversationCommeLue(conv.id, user?.id);
  };

  const creerConversationAvecUtilisateur = async (utilisateurCibleId: number) => {
    if (!utilisateurCibleId || !user) return;

    const conversationExistante = conversations.find((conv) => {
      const ids = (conv.users || []).map((u) => u.id);
      return ids.includes(user.id) && ids.includes(utilisateurCibleId);
    });

    if (conversationExistante) {
      gererSelectionConversation(conversationExistante);
      setAfficherNouvelleConversation(false);
      setTermeRechercheUtilisateur("");
      setStatutCreation("");
      return;
    }

    try {
      setStatutCreation("Création de la conversation...");

      const reponseCreation = await axios.post(
        "http://localhost:8000/api/conversations",
        {
          type: "privee",
          users: [utilisateurCibleId],
        },
        authHeaders
      );

      const reponseDetail = await axios.get(
        `http://localhost:8000/api/conversations/${reponseCreation.data.id}`,
        authHeaders
      );

      const conversationCreee = reponseDetail.data as Conversation;

      setConversations((prev) => trierConversations([...prev, conversationCreee], user.id));
      setConversationSelectionneeId(conversationCreee.id);
      setConversationSelectionnee(conversationCreee);
      setAfficherNouvelleConversation(false);
      setTermeRechercheUtilisateur("");
      setStatutCreation("");
    } catch (err: any) {
      setStatutCreation(err?.response?.data?.message || "Impossible de créer la conversation");
    }
  };

  const utilisateursDisponiblesFiltres = utilisateursDisponibles.filter((candidate) => {
    const requeteRecherche = termeRechercheUtilisateur.trim().toLowerCase();
    if (!requeteRecherche) return true;

    return (
      candidate.name.toLowerCase().includes(requeteRecherche) ||
      (candidate.email || "").toLowerCase().includes(requeteRecherche)
    );
  });

  useEffect(() => {
    if (!idMessageSurligne || !conversationSelectionnee) return;

    let attempts = 0;
    const maxAttempts = 8;

    const timer = setInterval(() => {
      const target = document.getElementById(`private-message-${idMessageSurligne}`);
      attempts += 1;

      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        clearInterval(timer);
      } else if (attempts >= maxAttempts) {
        clearInterval(timer);
      }
    }, 180);

    const clearHighlightTimer = setTimeout(() => {
      setIdMessageSurligne(null);
    }, 3500);

    return () => {
      clearInterval(timer);
      clearTimeout(clearHighlightTimer);
    };
  }, [idMessageSurligne, conversationSelectionnee]);

  const recupererAvatarConversation = (conv: Conversation) => {
    const autreUtilisateur = conv.users?.find((u) => u.id !== user?.id);
    return autreUtilisateur?.name?.charAt(0).toUpperCase() || "U";
  };

  const recupererHeureDernierMessage = (conv: Conversation) => {
    const dernierMessage = recupererDernierMessage(conv);
    if (!dernierMessage) return "";
    return formaterDateConversation(dernierMessage.created_at);
  };

  const recupererUrlFichier = (msg: Message) => {
    if (msg.fichier_url) return msg.fichier_url;
    if (!msg.fichier) return null;
    if (msg.fichier.startsWith("http://") || msg.fichier.startsWith("https://")) {
      return msg.fichier;
    }
    return `http://localhost:8000/storage/${msg.fichier}`;
  };

  const recupererNomFichier = (msg: Message) => {
    const sourceFichier = msg.fichier || msg.fichier_url || "";
    if (!sourceFichier) return "fichier";

    const sourceNettoyee = sourceFichier.split("?")[0];
    const segments = sourceNettoyee.split("/");
    const dernierSegment = segments[segments.length - 1] || "fichier";

    try {
      return decodeURIComponent(dernierSegment);
    } catch {
      return dernierSegment;
    }
  };

  const estFichierImage = (msg: Message) => {
    const nomFichier = recupererNomFichier(msg).toLowerCase();
    return [".jpg", ".jpeg", ".png", ".gif", ".webp"].some((ext) =>
      nomFichier.endsWith(ext)
    );
  };

  const estMemeJour = (a: Date, b: Date) => {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  };

  const recupererCleJour = (dateValue: string) => {
    const d = new Date(dateValue);
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  };

  const formaterDateConversation = (dateValue: string) => {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "";

    const maintenant = new Date();
    const dateHier = new Date();
    dateHier.setDate(maintenant.getDate() - 1);

    if (estMemeJour(date, maintenant)) {
      return date.toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    if (estMemeJour(date, dateHier)) {
      return "Hier";
    }

    if (date.getFullYear() === maintenant.getFullYear()) {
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

  const formaterHeureMessage = (dateValue: string) => {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "";

    const maintenant = new Date();
    if (estMemeJour(date, maintenant)) {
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

  const formaterLuA = (dateValue?: string | null) => {
    if (!dateValue) return "";

    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "";

    const maintenant = new Date();
    const dateHier = new Date();
    dateHier.setDate(maintenant.getDate() - 1);

    if (estMemeJour(date, maintenant)) {
      return date.toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    if (estMemeJour(date, dateHier)) {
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

  const recupererLabelLectureGroupe = (msg: Message) => {
    const readers = (msg.lecteurs || []).filter(
      (reader) => reader.id !== msg.expediteur_id && !!reader.pivot?.lu_a
    );

    if (readers.length === 0) return "";

    const labels = readers.map((reader) => {
      const luA = formaterLuA(reader.pivot?.lu_a);
      const readerName = reader.name || `Utilisateur #${reader.id}`;
      return luA ? `${readerName} (${luA})` : readerName;
    });

    return `Vu par ${labels.join(", ")}`;
  };

  const recupererLibelleJour = (dateValue: string) => {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "";

    const maintenant = new Date();
    const dateHier = new Date();
    dateHier.setDate(maintenant.getDate() - 1);

    if (estMemeJour(date, maintenant)) return "Aujourd'hui";
    if (estMemeJour(date, dateHier)) return "Hier";

    return date.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const ajouterEmoji = (emoji: string) => {
    setTexteMessage((prev) => prev + emoji);
  };

  const envoyerMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!texteMessage.trim() && !fichierSelectionne) || !conversationSelectionneeId || !user) return;

    try {
      setErreur("");
      const formData = new FormData();
      formData.append("conversation_id", String(conversationSelectionneeId));
      if (texteMessage.trim()) {
        formData.append("message", texteMessage.trim());
      }
      if (fichierSelectionne) {
        formData.append("fichier", fichierSelectionne);
      }

      const res = await axios.post("http://localhost:8000/api/messages", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      setConversationSelectionnee((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          messages: [...(prev.messages || []), res.data],
        };
      });
      setConversations((prev) =>
        trierConversations(
          prev.map((conv) =>
            conv.id === conversationSelectionneeId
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

      setTexteMessage("");
      setFichierSelectionne(null);
    } catch (err: any) {
      setErreur(err?.response?.data?.message || "Impossible d'envoyer le message");
      console.error(err);
    }
  };

  const supprimerConversation = async (conversationId: number) => {
    if (!conversationId) return;
    if (!window.confirm("Supprimer cette conversation ?")) return;

    try {
      await axios.delete(
        `http://localhost:8000/api/conversations/${conversationId}`,
        authHeaders
      );

      setConversations((prev) => prev.filter((conv) => conv.id !== conversationId));

      if (conversationSelectionneeId === conversationId) {
        setConversationSelectionnee(null);
        setConversationSelectionneeId(null);
        setTexteMessage("");
      }
    } catch (err) {
      setErreur("Impossible de supprimer la conversation");
    }
  };

  const supprimerMessage = async (messageId: number) => {
    try {
      await axios.delete(`http://localhost:8000/api/messages/${messageId}`, authHeaders);

      setConversationSelectionnee((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          messages: (prev.messages || []).filter((msg) => msg.id !== messageId),
        };
      });

      setConversations((prev) =>
        trierConversations(
          prev.map((conv) => {
            if (conv.id !== conversationSelectionneeId) return conv;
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
              updated_at: lastRemainingMessage?.created_at || conv.updated_at,
            };
          }),
          user?.id
        )
      );
    } catch (err: any) {
      setErreur(err?.response?.data?.message || "Impossible de supprimer le message");
    }
  };

  const conversationsFiltrees = useMemo(() => recupererConversationsFiltrees(), [
    recupererConversationsFiltrees,
  ]);

  if (!user) {
    return <h3 style={{ padding: "2rem" }}>Chargement...</h3>;
  }

  return (
    <div className="app-dashboard">
      <NavHorizontale user={user} onSearch={setRechercheGlobale} />
      <div className="app-content">
        <NavVerticale user={user} activeKey="conversations" />

        <main className="app-main">
          <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: "1rem", height: "100%", minHeight: 0 }}>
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
              {erreur && <p style={{ padding: "1rem", margin: 0, color: "red" }}>{erreur}</p>}

              <div style={{ padding: "0.75rem", borderBottom: "1px solid #e2e8f0" }}>
                {!afficherNouvelleConversation ? (
                  <button
                    type="button"
                    onClick={() => {
                      setStatutCreation("");
                      setAfficherNouvelleConversation(true);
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
                    <input type="search" value={termeRechercheUtilisateur} onChange={(e) => setTermeRechercheUtilisateur(e.target.value)} placeholder="Rechercher un utilisateur..." style={{ padding: "0.5rem", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "0.9rem" }} />
                    <div
                      style={{
                        maxHeight: "190px",
                        overflowY: "auto",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        backgroundColor: "#f8fafc",
                      }}
                    >
                      {utilisateursDisponiblesFiltres.length === 0 ? (
                        <div style={{ padding: "0.6rem", fontSize: "0.85rem", color: "#64748b" }}>
                          Aucun utilisateur trouvé.
                        </div>
                      ) : (
                        utilisateursDisponiblesFiltres.map((candidate) => (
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
                                    whiteSpace: "maintenantrap",
                                  }}
                                >
                                  {candidate.email}
                                </div>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => creerConversationAvecUtilisateur(candidate.id)}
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
                          setAfficherNouvelleConversation(false);
                          setTermeRechercheUtilisateur("");
                          setStatutCreation("");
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
                    {!!statutCreation && (
                      <span style={{ fontSize: "0.78rem", color: "#b91c1c" }}>{statutCreation}</span>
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
                {conversationsFiltrees.length === 0 ? (
                  <div style={{ padding: "2rem", textAlign: "center", color: "#666" }}>
                    {rechercheGlobale.trim() ? "Aucune conversation trouvée" : "Aucune conversation"}
                  </div>
                ) : (
                  conversationsFiltrees.map((conv) => {
                    const unreadCount = recupererNombreNonLus(conv, user?.id);
                    const isUnread = unreadCount > 0;

                    return (
                      <div
                        key={conv.id}
                        className="whatsapp-item"
                        onClick={() => gererSelectionConversation(conv)}
                        style={{
                          cursor: "pointer",
                          backgroundColor: conversationSelectionneeId === conv.id ? "#f0f0f0" : "transparent",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "0.5rem",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0, flex: 1 }}>
                          <div className="whatsapp-avatar">
                            {recupererAvatarConversation(conv)}
                          </div>
                          <div className="whatsapp-content">
                            <div className="whatsapp-header">
                              <span
                                className="whatsapp-name"
                                style={{ fontWeight: isUnread ? 700 : 500 }}
                              >
                                {recupererNomConversation(conv)}
                              </span>
                              <span
                                className="whatsapp-time"
                                style={{ color: isUnread ? "#15803d" : undefined, fontWeight: isUnread ? 700 : 500 }}
                              >
                                {recupererHeureDernierMessage(conv)}
                              </span>
                            </div>
                            <div
                              className="whatsapp-preview"
                              style={{
                                fontWeight: isUnread ? 600 : 400,
                                color: isUnread ? "#0f172a" : "#64748b",
                              }}
                            >
                              {recupererTexteDernierMessage(conv)}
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
                              supprimerConversation(conv.id);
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
{conversationSelectionnee ? (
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
                      {recupererAvatarConversation(conversationSelectionnee)}
                    </div>
                    <h2 style={{ margin: 0, color: "#0f172a", fontSize: "1.1rem" }}>
                      {recupererNomConversation(conversationSelectionnee)}
                    </h2>
                  </div>

                  <div style={{ position: "relative" }}>
                    <button
                      type="button"
                      onClick={() => setAfficherMenuConversation((prev) => !prev)}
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

                    {afficherMenuConversation && (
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
                            setModeSuppression((prev) => !prev);
                            setAfficherMenuConversation(false);
                          }}
                          style={{
                            width: "100%",
                            textAlign: "left",
                            padding: "0.7rem 0.9rem",
                            border: "none",
                            backgroundColor: "white",
                            cursor: "pointer",
                            fontWeight: 600,
                            color: modeSuppression ? "#7f1d1d" : "#0f172a",
                          }}
                        >
                          {modeSuppression ? "Annuler" : "Supprimer des messages"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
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
                  {(conversationSelectionnee.messages || []).length === 0 ? (
                    <div style={{ textAlign: "center", color: "#999", margin: "auto" }}>
                      Aucun message. Commencez une conversation!
                    </div>
                  ) : (
                    [...(conversationSelectionnee.messages || [])]
                      .sort(
                        (a, b) =>
                          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
                      )
                      .map((msg, index, arr) => {
                        const currentDay = recupererCleJour(msg.created_at);
                        const previousDay =
                          index > 0 ? recupererCleJour(arr[index - 1].created_at) : null;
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
                                  {recupererLibelleJour(msg.created_at)}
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
                              {modeSuppression && msg.expediteur_id === user.id && (
                                <button
                                  type="button"
                                  onClick={() => supprimerMessage(msg.id)}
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
                                    idMessageSurligne === msg.id
                                      ? "2px solid #f59e0b"
                                      : "none",
                                  boxShadow:
                                    idMessageSurligne === msg.id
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
                                      {formaterHeureMessage(msg.created_at)}
                                    </span>
                                  </div>
                                )}
                                {recupererUrlFichier(msg) && (
                                  <div
                                    style={{
                                      marginTop: msg.message ? "0.6rem" : 0,
                                      display: "flex",
                                      flexDirection: "column",
                                      gap: "0.35rem",
                                    }}
                                  >
                                    <a
                                      href={recupererUrlFichier(msg) || "#"}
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
                                        {estFichierImage(msg) ? "Image" : "Fichier"}
                                      </span>
                                      <span
                                        style={{
                                          fontSize: "0.76rem",
                                          fontWeight: 700,
                                          overflow: "hidden",
                                          textOverflow: "ellipsis",
                                          whiteSpace: "maintenantrap",
                                        }}
                                      >
                                        {estFichierImage(msg) ? "Voir l'image" : recupererNomFichier(msg)}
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
                                    {formaterHeureMessage(msg.created_at)}
                                  </div>
                                )}
                                {conversationSelectionnee.type === "groupe" &&
                                  msg.expediteur_id === user.id &&
                                  !!recupererLabelLectureGroupe(msg) && (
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
                                    {recupererLabelLectureGroupe(msg)}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                  )}
                </div>
<form
                  onSubmit={envoyerMessage}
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
                          onClick={() => ajouterEmoji(emoji)}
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
                    <input type="text" value={texteMessage} onChange={(e) => setTexteMessage(e.target.value)} placeholder="Écrire un message..." style={{ padding: "0.75rem", border: "1px solid #e2e8f0", borderRadius: "8px", fontSize: "1rem" }} />
                    <input type="file" onChange={(e) => setFichierSelectionne(e.target.files?.[0] || null)} style={{ fontSize: "0.9rem" }} />
                    {fichierSelectionne && (
                      <div style={{ fontSize: "0.85rem", color: "#334155" }}>
                        Fichier: {fichierSelectionne.name}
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
