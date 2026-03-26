import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import NavHorizontale from "../composants/NavHorizontale.jsx";
import NavVerticale from "../composants/NavVerticale.tsx";
import '../styles/Invitations.css';

type InvitationForm = {
  nom: string;
  prenom: string;
  poste: string;
  service: string;
  email: string;
};

function Invitations() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [form, setForm] = useState<InvitationForm>({
    nom: "",
    prenom: "",
    poste: "",
    service: "",
    email: "",
  });
  const [status, setStatus] = useState("");
  const [allowInvite, setAllowInvite] = useState(false);
  const [needAuth, setNeedAuth] = useState(false);

  const handleInvite = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("");
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");

    try {
      await axios.post(
        "http://localhost:8000/api/invitations",
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStatus("Invitation envoyée !");
      setForm({
        nom: "",
        prenom: "",
        poste: "",
        service: "",
        email: "",
      });
    } catch (err: any) {
      setStatus(err?.response?.data?.message || "Erreur lors de l'invitation");
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) return setNeedAuth(true);

    axios
      .get("http://localhost:8000/api/user", { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        setUser(res.data);
        setAllowInvite(res.data.role === "admin");
      })
      .catch(() => setNeedAuth(true));
  }, []);

  useEffect(() => {
    if (needAuth) {
      navigate("/");
    }
  }, [needAuth, navigate]);

  if (needAuth) {
    return null;
  }

  if (!user) {
    return <h3 className="dashboard-loading">Chargement...</h3>;
  }

  return (
    <div className="app-dashboard">
      <NavHorizontale user={user} />
      <div className="app-content">
        <NavVerticale user={user} activeKey="invitations" />
        <main className="app-main">
          <h2>Invitations</h2>

          {!allowInvite ? (
            <p>Vous n'avez pas l'autorisation d'inviter des utilisateurs.</p>
          ) : (
            <form className="invite-form" onSubmit={handleInvite}>
              <div className="invitation-form-grid">
                <input
                  type="text"
                  placeholder="Nom"
                  value={form.nom}
                  onChange={(e) => setForm((prev) => ({ ...prev, nom: e.target.value }))}
                  required
                />
                <input
                  type="text"
                  placeholder="Prénom"
                  value={form.prenom}
                  onChange={(e) => setForm((prev) => ({ ...prev, prenom: e.target.value }))}
                  required
                />
                <input
                  type="text"
                  placeholder="Poste"
                  value={form.poste}
                  onChange={(e) => setForm((prev) => ({ ...prev, poste: e.target.value }))}
                  required
                />
                <input
                  type="text"
                  placeholder="Service"
                  value={form.service}
                  onChange={(e) => setForm((prev) => ({ ...prev, service: e.target.value }))}
                  required
                />
                <input
                  type="email"
                  placeholder="Email d'invitation"
                  value={form.email}
                  onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                  required
                />
              </div>
              <button type="submit">Envoyer invitation</button>
            </form>
          )}

          {status && <p className="status">{status}</p>}
        </main>
      </div>
    </div>
  );
}

export default Invitations;
