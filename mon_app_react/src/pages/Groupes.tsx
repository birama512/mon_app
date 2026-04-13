import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useSearchParams } from "react-router-dom";
import NavHorizontale from "../composants/NavHorizontale";
import NavVerticale from "../composants/NavVerticale.tsx";
import '../styles/Groupes.css';

type AppUser = {
  id: number;
  name: string;
  role: string;
};

type Group = {
  id: number;
  nom?: string;
  photo?: string;
  type?: "groupe";
  users?: AppUser[];
  messages?: Message[];
  cree_par?: number;
  created_at?: string;
  updated_at?: string;
};

type Message = {
  id: number;
  message: string;
  created_at: string;
  expediteur_id: number;
  lecteurs?: {
    id: number;
    pivot?: {
      lu_a?: string | null;
    };
  }[];
};

const API_ORIGIN = `${window.location.protocol}//${window.location.hostname}:8000`;

const recupererPhotoGroupeUrl = (photo?: string) => {
  if (!photo) return "";
  const valeur = String(photo).trim();
  if (!valeur) return "";

  if (valeur.startsWith("http://") || valeur.startsWith("https://")) {
    return valeur;
  }

  if (valeur.startsWith("/storage/")) {
    return `${API_ORIGIN}${valeur}`;
  }

  if (valeur.startsWith("storage/")) {
    return `${API_ORIGIN}/${valeur}`;
  }

  return `${API_ORIGIN}/storage/${valeur}`;
};

function Groups() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [user, setUser] = useState<AppUser | null>(null);
  const [groupes, setGroupes] = useState<Group[]>([]);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [afficherFormulaireCreation, setAfficherFormulaireCreation] = useState(false);
  const [nomGroupe, setNomGroupe] = useState("");
  const [membresSelectionnes, setMembresSelectionnes] = useState<number[]>([]);
  const [groupeSelectionneId, setGroupeSelectionneId] = useState<number | null>(null);
  const [groupeSelectionne, setGroupeSelectionne] = useState<Group | null>(null);
  const [texteMessage, setTexteMessage] = useState("");
  const [afficherMenuGroupe, setAfficherMenuGroupe] = useState(false);
  const [modeSuppression, setModeSuppression] = useState(false);
  const [afficherPanneauMembres, setAfficherPanneauMembres] = useState(false);
  const [afficherPanneauParametres, setAfficherPanneauParametres] = useState(false);
  const [nomParametres, setNomParametres] = useState("");
  const [photoParametresFichier, setPhotoParametresFichier] = useState<File | null>(null);
  const [idMessageSurligne, setIdMessageSurligne] = useState<number | null>(null);
  const [rechercheGlobale, setRechercheGlobale] = useState("");

  const token = localStorage.getItem("token") || sessionStorage.getItem("token");

  const authHeaders = {
    headers: { Authorization: `Bearer ${token}` },
  };

  const recupererDernierMessage = (group: Group) => {
    if (!group.messages || group.messages.length === 0) return null;
    return group.messages.reduce((latest: Message, msg: Message) => {
      return new Date(msg.created_at).getTime() > new Date(latest.created_at).getTime()
        ? msg
        : latest;
    });
  };

  const trierGroupesParRecence = (items: Group[], utilisateurActuelId?: number) =>
    [...items].sort((a, b) => {
      const aHasUnread = (a.messages || []).some((msg) => {
        if (!utilisateurActuelId || msg.expediteur_id === utilisateurActuelId) return false;
        const isRead = (msg.lecteurs || []).some(
          (reader) => reader.id === utilisateurActuelId && !!reader.pivot?.lu_a
        );
        return !isRead;
      });

      const bHasUnread = (b.messages || []).some((msg) => {
        if (!utilisateurActuelId || msg.expediteur_id === utilisateurActuelId) return false;
        const isRead = (msg.lecteurs || []).some(
          (reader) => reader.id === utilisateurActuelId && !!reader.pivot?.lu_a
        );
        return !isRead;
      });

      if (aHasUnread !== bHasUnread) {
        return aHasUnread ? -1 : 1;
      }

      const aLatest = recupererDernierMessage(a)?.created_at || a.updated_at || a.created_at || 0;
      const bLatest = recupererDernierMessage(b)?.created_at || b.updated_at || b.created_at || 0;

      return new Date(bLatest).getTime() - new Date(aLatest).getTime();
    });

  const formaterHeureListeGroupes = (dateValue?: string) => {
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
    });
  };

  const aMessagesNonLus = (group: Group, utilisateurActuelId?: number) => {
    if (!utilisateurActuelId) return false;

    return (group.messages || []).some((msg) => {
      if (msg.expediteur_id === utilisateurActuelId) return false;

      const estLuParUtilisateurActuel = (msg.lecteurs || []).some(
        (reader) => reader.id === utilisateurActuelId && !!reader.pivot?.lu_a
      );

      return !estLuParUtilisateurActuel;
    });
  };

  const recupererNombreNonLus = (group: Group, utilisateurActuelId?: number) => {
    if (!utilisateurActuelId) return 0;

    return (group.messages || []).filter((msg) => {
      if (msg.expediteur_id === utilisateurActuelId) return false;

      const estLuParUtilisateurActuel = (msg.lecteurs || []).some(
        (reader) => reader.id === utilisateurActuelId && !!reader.pivot?.lu_a
      );

      return !estLuParUtilisateurActuel;
    }).length;
  };

  const normaliserPourRecherche = (value: string) =>
    (value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

  const recupererGroupesFiltres = (): Group[] => {
    const query = normaliserPourRecherche(rechercheGlobale);
    if (!query) return groupes;

    return groupes.filter((group) => {
      const name = normaliserPourRecherche(group.nom || "Groupe sans nom");
      const latest = recupererDernierMessage(group);
      const lastMsg = normaliserPourRecherche(latest?.message || "");
      return name.includes(query) || lastMsg.includes(query);
    });
  };

  const marquerGroupeCommeLu = async (groupId: number, utilisateurActuelId?: number) => {
    if (!utilisateurActuelId) return;

    try {
      await axios.post(`http://localhost:8000/api/conversations/${groupId}/lire`, {}, authHeaders);
      const refreshRes = await axios.get(
        `http://localhost:8000/api/conversations/${groupId}`,
        authHeaders
      );

      setGroupes((prev) =>
        trierGroupesParRecence(
          prev.map((group) => (group.id === groupId ? refreshRes.data : group)),
          utilisateurActuelId
        )
      );
      if (groupeSelectionneId === groupId) {
        setGroupeSelectionne(refreshRes.data);
      }
    } catch {
    }
  };
  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }
    axios
      .get("http://localhost:8000/api/user", authHeaders)
      .then((res) => setUser(res.data))
      .catch(() => navigate("/"));
    axios
      .get("http://localhost:8000/api/conversations?type=groupe&with_messages=1", authHeaders)
      .then((res) => {
        const sortedGroups = trierGroupesParRecence(res.data, user?.id);
        setGroupes(sortedGroups);

        const convId = Number(searchParams.get("convId"));
        const msgId = Number(searchParams.get("msgId"));
        if (!Number.isNaN(convId) && convId > 0) {
          const targetGroup = sortedGroups.find((group: Group) => group.id === convId);
          if (targetGroup) {
            setGroupeSelectionneId(targetGroup.id);
            setGroupeSelectionne(targetGroup);
            void marquerGroupeCommeLu(targetGroup.id, user?.id);
            if (!Number.isNaN(msgId) && msgId > 0) {
              setIdMessageSurligne(msgId);
            }
          }
        }
      })
      .catch(() => setError("Impossible de charger les groupes"))
      .finally(() => setLoading(false));
    axios
      .get("http://localhost:8000/api/users", authHeaders)
      .then((res) => setUsers(res.data))
      .catch(() => console.error("Erreur lors du chargement des utilisateurs"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate, token, searchParams]);

  const gererCreationGroupe = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!nomGroupe.trim()) {
      setError("Le nom du groupe est requis");
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:8000/api/conversations",
        {
          type: "groupe",
          nom: nomGroupe,
          users: membresSelectionnes,
        },
        authHeaders
      );

      const nextGroups = trierGroupesParRecence([...groupes, res.data], user?.id);
      setGroupes(nextGroups);
      setGroupeSelectionneId(res.data.id);
      setGroupeSelectionne(res.data);
      setNomGroupe("");
      setMembresSelectionnes([]);
      setAfficherFormulaireCreation(false);
      setSuccess("Groupe créé avec succès!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Erreur lors de la création du groupe");
    }
  };

  const basculerSelectionMembre = (userId: number) => {
    setMembresSelectionnes((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const gererSelectionGroupe = (group: Group) => {
    setGroupeSelectionneId(group.id);
    setGroupeSelectionne(group);
    setAfficherMenuGroupe(false);
    setModeSuppression(false);
    setAfficherPanneauMembres(false);
    setAfficherPanneauParametres(false);
    setNomParametres(group.nom || "");
    setPhotoParametresFichier(null);
    setIdMessageSurligne(null);
    void marquerGroupeCommeLu(group.id, user?.id);
  };

  const recupererNomExpediteur = (senderId: number) => {
    if (senderId === user?.id) return "Vous";
    return groupeSelectionne?.users?.find((member) => member.id === senderId)?.name || "Utilisateur";
  };
  useEffect(() => {
    if (!groupeSelectionneId || !user?.id) return;
    void marquerGroupeCommeLu(groupeSelectionneId, user.id);
  }, [groupeSelectionneId, user?.id]);
  useEffect(() => {
    if (!user?.id) return;
    setGroupes((prev) => trierGroupesParRecence(prev, user.id));
  }, [user?.id]);

  const formaterHeureMessage = (dateValue: string) => {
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

  useEffect(() => {
    if (!idMessageSurligne) return;

    let attempts = 0;
    const maxAttempts = 8;

    const timer = setInterval(() => {
      const target = document.getElementById(`group-message-${idMessageSurligne}`);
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
  }, [idMessageSurligne, groupeSelectionne]);

  const isSelectedGroupCreator =
    !!groupeSelectionne && Number(groupeSelectionne.cree_par) === Number(user?.id);

  const recupererAvatarGroupe = (group: Group) =>
    (group.nom || "G").charAt(0).toUpperCase();

  const recupererPhotoGroupe = (group: Group) => {
    return recupererPhotoGroupeUrl(group.photo);
  };

  const getDernierMessage = (group: Group) => {
    const lastMsg = group.messages?.[group.messages.length - 1];
    if (!lastMsg) return "Pas de messages";
    return lastMsg.message.length > 50
      ? `${lastMsg.message.substring(0, 50)}...`
      : lastMsg.message;
  };

  const envoyerMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupeSelectionneId || !texteMessage.trim()) return;

    try {
      const res = await axios.post(
        "http://localhost:8000/api/messages",
        {
          conversation_id: groupeSelectionneId,
          message: texteMessage.trim(),
        },
        authHeaders
      );

      setGroupeSelectionne((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          messages: [...(prev.messages || []), res.data],
          updated_at: res.data.created_at,
        };
      });

      setGroupes((prev) =>
        trierGroupesParRecence(
          prev.map((g) =>
            g.id === groupeSelectionneId
              ? {
                  ...g,
                  messages: [...(g.messages || []), res.data],
                  updated_at: res.data.created_at,
                }
              : g
          ),
          user?.id
        )
      );

      setTexteMessage("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Impossible d'envoyer le message");
    }
  };

  const gererQuitterGroupe = async (groupId: number) => {
    if (!window.confirm("Êtes-vous sûr de vouloir quitter ce groupe?")) return;
    try {
      await axios.post(
        `http://localhost:8000/api/conversations/${groupId}/quitter`,
        {},
        authHeaders
      );
      setGroupes(trierGroupesParRecence(groupes.filter((g) => g.id !== groupId), user?.id));
      if (groupeSelectionneId === groupId) {
        setGroupeSelectionneId(null);
        setGroupeSelectionne(null);
      }
      setSuccess("Vous avez quitté le groupe!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Erreur lors du retrait");
    }
  };
  const gererSupprimerGroupe = async (groupId: number) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce groupe? Cette action est irréversible.")) return;
    try {
      await axios.delete(
        `http://localhost:8000/api/conversations/${groupId}/supprimer-groupe`,
        authHeaders
      );
      setGroupes(trierGroupesParRecence(groupes.filter((g) => g.id !== groupId), user?.id));
      if (groupeSelectionneId === groupId) {
        setGroupeSelectionneId(null);
        setGroupeSelectionne(null);
      }
      setSuccess("Groupe supprimé!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Erreur lors de la suppression");
    }
  };

  const gererRetirerMembre = async (groupId: number, userId: number) => {
    if (!isSelectedGroupCreator) return;

    try {
      const res = await axios.post(
        `http://localhost:8000/api/conversations/${groupId}/membres/retirer`,
        { user_id: userId },
        authHeaders
      );

      setGroupeSelectionne(res.data.conversation);
      setGroupes((prev) =>
        trierGroupesParRecence(prev.map((g) => (g.id === groupId ? res.data.conversation : g)), user?.id)
      );
      setSuccess("Membre retiré!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Erreur lors du retrait du membre");
    }
  };

  const supprimerMessage = async (messageId: number) => {
    if (!groupeSelectionneId || !isSelectedGroupCreator) return;
    if (!window.confirm("Supprimer ce message ?")) return;

    try {
      await axios.delete(`http://localhost:8000/api/messages/${messageId}`, authHeaders);

      setGroupeSelectionne((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          messages: (prev.messages || []).filter((m) => m.id !== messageId),
        };
      });

      setGroupes((prev) =>
        trierGroupesParRecence(
          prev.map((g) => {
            if (g.id !== groupeSelectionneId) return g;
            const remainingMessages = (g.messages || []).filter((m) => m.id !== messageId);
            const lastRemaining = remainingMessages[remainingMessages.length - 1];
            return {
              ...g,
              messages: remainingMessages,
              updated_at: lastRemaining?.created_at || g.updated_at,
            };
          }),
          user?.id
        )
      );
    } catch (err: any) {
      setError(err.response?.data?.message || "Impossible de supprimer le message");
    }
  };

  const gererMiseAJourParametresGroupe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupeSelectionne || !isSelectedGroupCreator) return;

    try {
      setError("");
      const formData = new FormData();
      formData.append("_method", "PUT");
      formData.append("nom", nomParametres.trim());
      if (photoParametresFichier) {
        formData.append("photo", photoParametresFichier);
      }

      const res = await axios.post(
        `http://localhost:8000/api/conversations/${groupeSelectionne.id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setGroupeSelectionne(res.data);
      setGroupes((prev) =>
        trierGroupesParRecence(prev.map((g) => (g.id === groupeSelectionne.id ? res.data : g)), user?.id)
      );
      setSuccess("Paramètres du groupe mis à jour");
      setTimeout(() => setSuccess(""), 3000);
      setAfficherPanneauParametres(false);
      setPhotoParametresFichier(null);
    } catch (err: any) {
      setError(err.response?.data?.message || "Impossible de mettre à jour le groupe");
    }
  };

  if (!user) {
    return <h3 className="dashboard-loading">Chargement...</h3>;
  }

  return (
    <div className="app-dashboard">
      <NavHorizontale user={user} onSearch={setRechercheGlobale} />
      <div className="app-content">
        <NavVerticale user={user} activeKey="groupes" />

        <main className="app-main">
          {error && <p className="error" style={{ color: "red", marginBottom: "1rem" }}>{error}</p>}
          {success && <p className="success" style={{ color: "green", marginBottom: "1rem" }}>{success}</p>}

          {!afficherFormulaireCreation && (
            <button
              onClick={() => setAfficherFormulaireCreation(true)}
              style={{
                padding: "0.75rem 1.5rem",
                marginBottom: "1.5rem",
                backgroundColor: "#2d81ff",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontWeight: "600",
              }}
            >
              + Créer un groupe
            </button>
          )}

          {afficherFormulaireCreation && (
            <form
              onSubmit={gererCreationGroupe}
              style={{
                marginBottom: "2rem",
                padding: "1.5rem",
                backgroundColor: "#f8fafc",
                borderRadius: "8px",
              }}
            >
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>
                  Nom du groupe
                </label>
                <input
                  type="text"
                  value={nomGroupe}
                  onChange={(e) => setNomGroupe(e.target.value)}
                  placeholder="Entrez le nom du groupe"
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    border: "1px solid #e2e8f0",
                    borderRadius: "4px",
                    fontSize: "1rem",
                  }}
                />
              </div>

              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>
                  Sélectionner les membres
                </label>
                <div
                  style={{
                    maxHeight: "200px",
                    overflowY: "auto",
                    border: "1px solid #e2e8f0",
                    borderRadius: "4px",
                    padding: "0.75rem",
                    backgroundColor: "white",
                  }}
                >
                  {users
                    .filter((u) => u.id !== user.id)
                    .map((u) => (
                      <div
                        key={u.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          padding: "0.5rem",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        <input
                          type="checkbox"
                          id={`member-${u.id}`}
                          checked={membresSelectionnes.includes(u.id)}
                          onChange={() => basculerSelectionMembre(u.id)}
                          style={{ marginRight: "0.75rem", cursor: "pointer" }}
                        />
                        <label
                          htmlFor={`member-${u.id}`}
                          style={{ cursor: "pointer", flex: 1 }}
                        >
                          {u.name}
                        </label>
                      </div>
                    ))}
                </div>
              </div>

              <div style={{ display: "flex", gap: "1rem" }}>
                <button
                  type="submit"
                  style={{
                    padding: "0.75rem 1.5rem",
                    backgroundColor: "#2d81ff",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontWeight: "600",
                  }}
                >
                  Créer
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAfficherFormulaireCreation(false);
                    setNomGroupe("");
                    setMembresSelectionnes([]);
                  }}
                  style={{
                    padding: "0.75rem 1.5rem",
                    backgroundColor: "#e2e8f0",
                    color: "#1f2937",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontWeight: "600",
                  }}
                >
                  Annuler
                </button>
              </div>
            </form>
          )}

          {loading && <p>Chargement...</p>}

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
              <div className="whatsapp-list" style={{ flex: 1, overflowY: "auto" }}>
                {recupererGroupesFiltres().length === 0 ? (
                  <div style={{ padding: "2rem", textAlign: "center", color: "#666" }}>
                    {rechercheGlobale.trim() ? "Aucun groupe trouvé" : "Aucun groupe disponible"}
                  </div>
                ) : (
                  recupererGroupesFiltres().map((group) => {
                    const latestMessage = recupererDernierMessage(group);
                    const unreadCount = recupererNombreNonLus(group, user?.id);
                    const isUnread = aMessagesNonLus(group, user?.id);

                    return (
                      <div
                        key={group.id}
                        className="whatsapp-item"
                        onClick={() => gererSelectionGroupe(group)}
                        style={{
                          cursor: "pointer",
                          backgroundColor: groupeSelectionneId === group.id ? "#f0f0f0" : "transparent",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "0.5rem",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0, flex: 1 }}>
                          {recupererPhotoGroupe(group) ? (
                            <img
                              src={recupererPhotoGroupe(group)}
                              alt="Profil du groupe"
                              style={{
                                width: "56px",
                                height: "56px",
                                borderRadius: "50%",
                                objectFit: "cover",
                                flexShrink: 0,
                              }}
                            />
                          ) : (
                            <div className="whatsapp-avatar">{recupererAvatarGroupe(group)}</div>
                          )}
                          <div className="whatsapp-content">
                            <div className="whatsapp-header">
                              <span className="whatsapp-name" style={{ fontWeight: isUnread ? 700 : 500 }}>
                                {group.nom || "Groupe"}
                              </span>
                              <span
                                className="whatsapp-time"
                                style={{ color: isUnread ? "#15803d" : undefined, fontWeight: isUnread ? 700 : 500 }}
                              >
                                {formaterHeureListeGroupes(latestMessage?.created_at || group.updated_at)}
                              </span>
                            </div>
                            <div
                              className="whatsapp-preview"
                              style={{
                                fontWeight: isUnread ? 600 : 400,
                                color: isUnread ? "#0f172a" : "#64748b",
                              }}
                            >
                              {getDernierMessage(group)}
                            </div>
                          </div>
                        </div>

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
                              flexShrink: 0,
                            }}
                          >
                            {unreadCount > 99 ? "99+" : unreadCount}
                          </span>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {groupeSelectionne ? (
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
                      {recupererPhotoGroupe(groupeSelectionne) ? (
                        <img
                          src={recupererPhotoGroupe(groupeSelectionne)}
                          alt="Profil du groupe"
                          style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }}
                        />
                      ) : (
                        recupererAvatarGroupe(groupeSelectionne)
                      )}
                    </div>
                    <div>
                      <h2 style={{ margin: 0, color: "#0f172a", fontSize: "1.1rem" }}>
                        {groupeSelectionne.nom || "Groupe"}
                      </h2>
                      <p style={{ margin: 0, fontSize: "0.82rem", color: "#64748b" }}>
                        {groupeSelectionne.users?.length || 0} membres
                      </p>
                    </div>
                  </div>

                  <div style={{ position: "relative" }}>
                    <button
                      type="button"
                      onClick={() => setAfficherMenuGroupe((prev) => !prev)}
                      aria-label="Menu groupe"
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

                    {afficherMenuGroupe && (
                      <div
                        style={{
                          position: "absolute",
                          top: "42px",
                          right: 0,
                          minWidth: "210px",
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
                            setAfficherPanneauMembres((prev) => !prev);
                            setAfficherMenuGroupe(false);
                          }}
                          style={{
                            width: "100%",
                            textAlign: "left",
                            padding: "0.7rem 0.9rem",
                            border: "none",
                            backgroundColor: "white",
                            cursor: "pointer",
                            fontWeight: 600,
                            color: "#0f172a",
                          }}
                        >
                          Membres
                        </button>

                        {isSelectedGroupCreator && (
                          <button
                            type="button"
                            onClick={() => {
                              setAfficherPanneauParametres((prev) => !prev);
                              setAfficherMenuGroupe(false);
                            }}
                            style={{
                              width: "100%",
                              textAlign: "left",
                              padding: "0.7rem 0.9rem",
                              border: "none",
                              backgroundColor: "white",
                              cursor: "pointer",
                              fontWeight: 600,
                              color: "#0f172a",
                            }}
                          >
                            Paramètres
                          </button>
                        )}

                        {isSelectedGroupCreator && (
                          <button
                            type="button"
                            onClick={() => {
                              setModeSuppression((prev) => !prev);
                              setAfficherMenuGroupe(false);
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
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setAfficherMenuGroupe(false);
                            gererQuitterGroupe(groupeSelectionne.id);
                          }}
                          style={{
                            width: "100%",
                            textAlign: "left",
                            padding: "0.7rem 0.9rem",
                            border: "none",
                            backgroundColor: "white",
                            cursor: "pointer",
                            fontWeight: 600,
                            color: "#991b1b",
                          }}
                        >
                          Quitter le groupe
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {afficherPanneauMembres && (
                  <div
                    style={{
                      margin: "0 1rem",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      backgroundColor: "#f8fafc",
                      padding: "0.75rem",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "0.55rem",
                      }}
                    >
                      <strong style={{ fontSize: "0.9rem", color: "#0f172a" }}>
                        Membres ({groupeSelectionne.users?.length || 0})
                      </strong>
                      <button
                        type="button"
                        onClick={() => setAfficherPanneauMembres(false)}
                        style={{
                          border: "none",
                          background: "transparent",
                          color: "#475569",
                          cursor: "pointer",
                          fontWeight: 600,
                        }}
                      >
                        Fermer
                      </button>
                    </div>

                    <div style={{ display: "grid", gap: "0.4rem" }}>
                      {(groupeSelectionne.users || []).map((member) => (
                        <div
                          key={member.id}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "0.45rem 0.55rem",
                            backgroundColor: "white",
                            borderRadius: "6px",
                            border: "1px solid #e2e8f0",
                          }}
                        >
                          <span>{member.name}</span>
                          {isSelectedGroupCreator && member.id !== user?.id && (
                            <button
                              type="button"
                              onClick={() => gererRetirerMembre(groupeSelectionne.id, member.id)}
                              style={{
                                border: "none",
                                borderRadius: "6px",
                                backgroundColor: "#fee2e2",
                                color: "#991b1b",
                                cursor: "pointer",
                                padding: "0.3rem 0.6rem",
                                fontSize: "0.8rem",
                                fontWeight: 700,
                              }}
                            >
                              Retirer
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {afficherPanneauParametres && isSelectedGroupCreator && (
                  <form
                    onSubmit={gererMiseAJourParametresGroupe}
                    style={{
                      margin: "0 1rem",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      backgroundColor: "#f8fafc",
                      padding: "0.85rem",
                      display: "grid",
                      gap: "0.6rem",
                    }}
                  >
                    <strong style={{ fontSize: "0.9rem", color: "#0f172a" }}>Paramètres du groupe</strong>

                    <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                      <span style={{ fontSize: "0.85rem", color: "#334155", minWidth: "70px" }}>
                        Aperçu
                      </span>
                      {photoParametresFichier ? (
                        <img
                          src={URL.createObjectURL(photoParametresFichier)}
                          alt="Apercu du groupe"
                          style={{ width: "46px", height: "46px", borderRadius: "50%", objectFit: "cover", border: "1px solid #cbd5e1" }}
                        />
                      ) : recupererPhotoGroupeUrl(groupeSelectionne.photo) ? (
                        <img
                          src={recupererPhotoGroupeUrl(groupeSelectionne.photo)}
                          alt="Apercu actuel du groupe"
                          style={{ width: "46px", height: "46px", borderRadius: "50%", objectFit: "cover", border: "1px solid #cbd5e1" }}
                        />
                      ) : (
                        <span style={{ fontSize: "0.82rem", color: "#64748b" }}>Aucune photo actuelle</span>
                      )}
                    </div>

                    <input
                      type="text"
                      value={nomParametres}
                      onChange={(e) => setNomParametres(e.target.value)}
                      placeholder="Nom du groupe"
                      style={{
                        padding: "0.6rem",
                        border: "1px solid #e2e8f0",
                        borderRadius: "6px",
                        fontSize: "0.9rem",
                      }}
                    />
                    <div style={{ display: "grid", gap: "0.3rem" }}>
                      <label style={{ fontSize: "0.82rem", color: "#334155", fontWeight: 600 }}>
                        Photo de profil du groupe
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setPhotoParametresFichier(e.target.files?.[0] || null)}
                        style={{
                          padding: "0.6rem",
                          border: "1px solid #e2e8f0",
                          borderRadius: "6px",
                          fontSize: "0.9rem",
                        }}
                      />
                      <span style={{ fontSize: "0.78rem", color: "#64748b" }}>
                        Sélectionne une image pour remplacer la photo de profil du groupe.
                      </span>
                    </div>
                    {photoParametresFichier && (
                      <span style={{ fontSize: "0.8rem", color: "#475569" }}>
                        Fichier sélectionné: {photoParametresFichier.name}
                      </span>
                    )}
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <button
                        type="submit"
                        style={{
                          border: "none",
                          borderRadius: "6px",
                          backgroundColor: "#2d81ff",
                          color: "white",
                          cursor: "pointer",
                          padding: "0.45rem 0.75rem",
                          fontWeight: 700,
                        }}
                      >
                        Enregistrer
                      </button>
                      <button
                        type="button"
                        onClick={() => setAfficherPanneauParametres(false)}
                        style={{
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          backgroundColor: "white",
                          color: "#334155",
                          cursor: "pointer",
                          padding: "0.45rem 0.75rem",
                          fontWeight: 600,
                        }}
                      >
                        Annuler
                      </button>
                    </div>
                  </form>
                )}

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
                  {(groupeSelectionne.messages || []).length === 0 ? (
                    <div style={{ textAlign: "center", color: "#999", margin: "auto" }}>
                      Aucun message. Commencez la discussion!
                    </div>
                  ) : (
                    (groupeSelectionne.messages || []).map((msg) => (
                      <div
                        key={msg.id}
                        id={`group-message-${msg.id}`}
                        style={{
                          display: "flex",
                          justifyContent: msg.expediteur_id === user.id ? "flex-end" : "flex-start",
                          alignItems: "center",
                          gap: "0.5rem",
                        }}
                      >
                        {modeSuppression && isSelectedGroupCreator && (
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
                            backgroundColor: msg.expediteur_id === user.id ? "#2d81ff" : "#f0f0f0",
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
                          <div
                            style={{
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              marginBottom: "0.28rem",
                              opacity: 0.9,
                            }}
                          >
                            {recupererNomExpediteur(msg.expediteur_id)}
                          </div>
                          {msg.message}
                          <div
                            style={{
                              marginTop: "0.35rem",
                              fontSize: "0.65rem",
                              opacity: 0.75,
                              textAlign: msg.expediteur_id === user.id ? "right" : "left",
                            }}
                          >
                            {formaterHeureMessage(msg.created_at)}
                          </div>
                        </div>
                      </div>
                    ))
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
                  <input
                    type="text"
                    value={texteMessage}
                    onChange={(e) => setTexteMessage(e.target.value)}
                    placeholder="Écrire un message dans le groupe..."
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
                Sélectionnez un groupe
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default Groups;
