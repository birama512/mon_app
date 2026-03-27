import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import NavHorizontale from "../composants/NavHorizontale";
import NavVerticale from "../composants/NavVerticale.tsx";
import '../styles/Contacts.css';

type AppUser = {
  id: number;
  name: string;
  email: string;
  role: string;
  poste?: string;
  service?: string;
};

function Contacts() {
  const navigate = useNavigate();
  const [user, setUser] = useState<AppUser | null>(null);
  const [contactsUtilisateur, setContactsUtilisateur] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [statut, setStatut] = useState("");
  const [termeRecherche, setTermeRecherche] = useState("");
  const [filtreService, setFiltreService] = useState("all");

  const demarrerConversation = async (destinataireId: number) => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) return navigate("/");

    setStatut("Création de la conversation...");
    try {
      const res = await axios.post(
        "http://localhost:8000/api/conversations",
        {
          type: "privee",
          users: [destinataireId],
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setStatut("Conversation ouverte !");
      navigate(`/conversations?convId=${res.data.id}`);
    } catch (error: any) {
      setStatut(error.response?.data?.message || "Impossible d'ouvrir la conversation");
      console.error(error);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    axios
      .get("http://localhost:8000/api/user", { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setUser(res.data))
      .catch(() => navigate("/"));

    axios
      .get("http://localhost:8000/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setContactsUtilisateur(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [navigate]);

  if (!user) {
    return <h3 className="dashboard-loading">Chargement...</h3>;
  }

  const servicesDisponibles = [
    ...new Set(
      contactsUtilisateur
        .map((u) => (u.service || "").trim())
        .filter((service) => service.length > 0)
    ),
  ];

  const contactsFiltres = contactsUtilisateur
    .filter((u) => u.id !== user.id)
    .filter((u) => {
      const recherche = termeRecherche.trim().toLowerCase();
      if (!recherche) return true;

      return (
        u.name.toLowerCase().includes(recherche) ||
        u.email.toLowerCase().includes(recherche) ||
        (u.poste || "").toLowerCase().includes(recherche) ||
        (u.service || "").toLowerCase().includes(recherche)
      );
    })
    .filter((u) => {
      if (filtreService === "all") return true;
      return (u.service || "").trim() === filtreService;
    });

  return (
    <div className="app-dashboard">
      <NavHorizontale user={user} onSearch={setTermeRecherche} />
      <div className="app-content">
        <NavVerticale user={user} activeKey="utilisateurs" />

        <main className="app-main">
      {statut && <div className="dashboard-message">{statut}</div>}
      {loading ? (
        <p>Chargement...</p>
      ) : (
        <div className="card">
          <h2>Utilisateurs</h2>
          <div className="user-filters">
            <input
              className="user-search-input"
              type="search"
              placeholder="Rechercher par nom, email, poste ou service"
              value={termeRecherche}
              onChange={(e) => setTermeRecherche(e.target.value)}
            />

            <select
              className="user-filter-select"
              value={filtreService}
              onChange={(e) => setFiltreService(e.target.value)}
            >
              <option value="all">Tous les services</option>
              {servicesDisponibles.map((service) => (
                <option key={service} value={service}>
                  {service}
                </option>
              ))}
            </select>
          </div>

          <div className="user-kpi-grid">
          {contactsFiltres.length === 0 ? (
            <p className="user-empty-state">Aucun utilisateur ne correspond a votre recherche.</p>
          ) : (
            contactsFiltres.map((u) => (
              <div key={u.id} className="user-kpi-card">
                <p className="user-kpi-name">{u.name}</p>
                <p className="user-kpi-poste">{u.poste || "Poste non renseigne"}</p>
                <p className="user-kpi-meta">{u.email}</p>
                <p className="user-kpi-meta">Service: {u.service || "Non renseigne"}</p>
                <button className="btn-secondary" onClick={() => demarrerConversation(u.id)}>
                  Message
                </button>
              </div>
            ))
          )}
          </div>
        </div>
      )}
      </main>
    </div>
  </div>
  );
}

export default Contacts;
