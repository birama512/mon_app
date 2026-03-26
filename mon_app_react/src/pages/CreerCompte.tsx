import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import "../styles/CreerCompte.css";

type ApiErrorResponse = {
  message?: string;
  errors?: Record<string, string[]>;
};

function CreerCompte() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");
  const [chargement, setChargement] = useState(false);

  useEffect(() => {
    const invitedEmail = searchParams.get("email");
    if (invitedEmail) {
      setEmail(invitedEmail);
    }
  }, [searchParams]);

  const soumettre = async (e: React.FormEvent) => {
    e.preventDefault();
    setErreur("");
    setSucces("");

    if (motDePasse !== confirmation) {
      setErreur("Les mots de passe ne correspondent pas.");
      return;
    }

    if (motDePasse.length < 6) {
      setErreur("Le mot de passe doit contenir au moins 6 caracteres.");
      return;
    }

    try {
      setChargement(true);
      await axios.post("http://localhost:8000/api/register", {
        email,
        password: motDePasse,
        password_confirmation: confirmation,
      });

      setSucces("Compte cree avec succes. Vous pouvez maintenant vous connecter.");
      window.setTimeout(() => navigate("/"), 1200);
    } catch (error: unknown) {
      const axiosError = error as { response?: { status?: number; data?: ApiErrorResponse } };
      const status = axiosError.response?.status;
      const data = axiosError.response?.data;

      if (status === 404) {
        setErreur("Le service d'inscription n'est pas encore disponible sur l'API.");
      } else if (data?.message) {
        setErreur(data.message);
      } else if (data?.errors) {
        const firstError = Object.values(data.errors)[0]?.[0];
        setErreur(firstError || "Inscription impossible pour le moment.");
      } else {
        setErreur("Inscription impossible pour le moment.");
      }
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="creer-compte-page">
      <form className="creer-compte-form" onSubmit={soumettre} noValidate>
        <div className="creer-compte-card">
          <h2>Creer un compte</h2>
          <p className="creer-compte-subtitle">
            Utilisez l'email qui a ete invite par l'administrateur.
          </p>

          {erreur && (
            <div className="form-error" role="alert" aria-live="assertive">
              {erreur}
            </div>
          )}
          {succes && (
            <div className="form-success" role="status" aria-live="polite">
              {succes}
            </div>
          )}

          <div className="form-row">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre@email.com"
              required
            />
          </div>

          <div className="form-row">
            <label htmlFor="motdepasse">Mot de passe</label>
            <input
              id="motdepasse"
              type="password"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              placeholder="Minimum 6 caracteres"
              required
            />
          </div>

          <div className="form-row">
            <label htmlFor="confirmation">Confirmer le mot de passe</label>
            <input
              id="confirmation"
              type="password"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              placeholder="Retapez votre mot de passe"
              required
            />
          </div>

          <button className="submit-button" type="submit" disabled={chargement}>
            {chargement ? "Creation..." : "Creer le compte"}
          </button>

          <div className="creer-compte-footer">
            <span>Vous avez deja un compte ?</span>
            <button type="button" onClick={() => navigate("/")}>
              Se connecter
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default CreerCompte;
