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
  const [contacts, setContacts] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [serviceFilter, setServiceFilter] = useState("all");

  const startConversation = async (destinataireId: number) => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) return navigate("/");

    setStatus("Création de la conversation...");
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
      setStatus("Conversation ouverte !");
      // Rediriger vers la page Conversations avec l'ID de la conversation en query param
      navigate(`/conversations?convId=${res.data.id}`);
    } catch (error) {
      setStatus(error.response?.data?.message || "Impossible d'ouvrir la conversation");
      console.error(error);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) return navigate("/");

    axios
      .get("http://localhost:8000/api/user", { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setUser(res.data))
      .catch(() => navigate("/"));

    axios
      .get("http://localhost:8000/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setContacts(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [navigate]);

  if (!user) {
    return <h3 className="dashboard-loading">Chargement...</h3>;
  }

  const availableServices = [
    ...new Set(
      contacts
        .map((u) => (u.service || "").trim())
        .filter((service) => service.length > 0)
    ),
  ];

  const filteredContacts = contacts
    .filter((u) => u.id !== user.id)
    .filter((u) => {
      const search = searchTerm.trim().toLowerCase();
      if (!search) return true;

      return (
        u.name.toLowerCase().includes(search) ||
        u.email.toLowerCase().includes(search) ||
        (u.poste || "").toLowerCase().includes(search) ||
        (u.service || "").toLowerCase().includes(search)
      );
    })
    .filter((u) => {
      if (serviceFilter === "all") return true;
      return (u.service || "").trim() === serviceFilter;
    });

  return (
    <div className="app-dashboard">
      <NavHorizontale user={user} onSearch={setSearchTerm} />
      <div className="app-content">
        <NavVerticale user={user} activeKey="utilisateurs" />

        <main className="app-main">
      {status && <div className="dashboard-message">{status}</div>}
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
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <select
              className="user-filter-select"
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
            >
              <option value="all">Tous les services</option>
              {availableServices.map((service) => (
                <option key={service} value={service}>
                  {service}
                </option>
              ))}
            </select>
          </div>

          <div className="user-kpi-grid">
          {filteredContacts.length === 0 ? (
            <p className="user-empty-state">Aucun utilisateur ne correspond a votre recherche.</p>
          ) : (
            filteredContacts.map((u) => (
              <div key={u.id} className="user-kpi-card">
                <p className="user-kpi-name">{u.name}</p>
                <p className="user-kpi-poste">{u.poste || "Poste non renseigne"}</p>
                <p className="user-kpi-meta">{u.email}</p>
                <p className="user-kpi-meta">Service: {u.service || "Non renseigne"}</p>
                <button className="btn-secondary" onClick={() => startConversation(u.id)}>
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
