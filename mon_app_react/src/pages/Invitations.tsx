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
  const [formulaireInvitation, setFormulaireInvitation] = useState<InvitationForm>({
    nom: "",
    prenom: "",
    poste: "",
    service: "",
    email: "",
  });
  const [statut, setStatut] = useState("");
  const [autoriserInvitation, setAutoriserInvitation] = useState(false);
  const [authRequise, setAuthRequise] = useState(false);

  const gererInvitation = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatut("");
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");

    try {
      console.log("📤 Envoi de l'invitation avec les données:", formulaireInvitation);
      const response = await axios.post(
        "http://localhost:8000/api/invitations",
        formulaireInvitation,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log("✅ Réponse API:", response.data);
      setStatut("Invitation enregistree avec succes.");
      setFormulaireInvitation({
        nom: "",
        prenom: "",
        poste: "",
        service: "",
        email: "",
      });
    } catch (err: any) {
      console.error("❌ Erreur lors de l'invitation:", err);
      const errorMessage = err?.response?.data?.message || err?.message || "Erreur lors de l'invitation";
      console.error("Message d'erreur:", errorMessage);
      setStatut(errorMessage);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) return setAuthRequise(true);

    axios
      .get("http://localhost:8000/api/user", { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        setUser(res.data);
        setAutoriserInvitation(res.data.role === "admin");
      })
      .catch(() => setAuthRequise(true));
  }, []);

  useEffect(() => {
    if (authRequise) {
      navigate("/");
    }
  }, [authRequise, navigate]);

  if (authRequise) {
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

          {!autoriserInvitation ? (
            <p>Vous n'avez pas l'autorisation d'inviter des utilisateurs.</p>
          ) : (
            <form className="invite-form" onSubmit={gererInvitation}>
              <div className="invitation-form-grid">
                <input
                  type="text"
                  placeholder="Nom"
                  value={formulaireInvitation.nom}
                  onChange={(e) => setFormulaireInvitation((prev) => ({ ...prev, nom: e.target.value }))}
                  required
                />
                <input
                  type="text"
                  placeholder="Prénom"
                  value={formulaireInvitation.prenom}
                  onChange={(e) => setFormulaireInvitation((prev) => ({ ...prev, prenom: e.target.value }))}
                  required
                />
                <input
                  type="text"
                  placeholder="Poste"
                  value={formulaireInvitation.poste}
                  onChange={(e) => setFormulaireInvitation((prev) => ({ ...prev, poste: e.target.value }))}
                  required
                />
                <input
                  type="text"
                  placeholder="Service"
                  value={formulaireInvitation.service}
                  onChange={(e) => setFormulaireInvitation((prev) => ({ ...prev, service: e.target.value }))}
                  required
                />
                <input
                  type="email"
                  placeholder="Email invite (utilise pour creer le compte)"
                  value={formulaireInvitation.email}
                  onChange={(e) => setFormulaireInvitation((prev) => ({ ...prev, email: e.target.value }))}
                  required
                />
              </div>
              <button type="submit">Enregistrer l'invitation</button>
            </form>
          )}

          {statut && <p className="status">{statut}</p>}
        </main>
      </div>
    </div>
  );
}

export default Invitations;
