import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import NavHorizontale from "../composants/NavHorizontale";
import NavVerticale from "../composants/NavVerticale.tsx";import '../styles/Profil.css';
type AppUser = {
  id: number;
  name: string;
  email?: string;
  poste?: string;
  photo_profil?: string;
  role: string;
};

const API_ORIGIN = `${window.location.protocol}//${window.location.hostname}:8000`;

const recupererUrlPhotoUtilisateur = (photo?: string) => {
  if (!photo) return "";
  const valeur = String(photo).trim();
  if (!valeur) return "";

  if (valeur.startsWith("http://") || valeur.startsWith("https://")) return valeur;
  if (valeur.startsWith("/storage/")) return `${API_ORIGIN}${valeur}`;
  if (valeur.startsWith("storage/")) return `${API_ORIGIN}/${valeur}`;
  return `${API_ORIGIN}/storage/${valeur}`;
};

function Profil() {
  const navigate = useNavigate();
  const [user, setUser] = useState<AppUser | null>(null);
  const [modeEdition, setModeEdition] = useState(false);
  const [nom, setNom] = useState("");
  const [poste, setPoste] = useState("");
  const [fichierPhoto, setFichierPhoto] = useState<File | null>(null);
  const [apercuPhoto, setApercuPhoto] = useState("");
  const [supprimerPhoto, setSupprimerPhoto] = useState(false);
  const [statut, setStatut] = useState("");
  const [enregistrementEnCours, setEnregistrementEnCours] = useState(false);

  const initiales = user?.name
    ? user.name
        .split(" ")
        .map((w) => w[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    axios
      .get("http://localhost:8000/api/user", { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        setUser(res.data);
        setNom(res.data.name);
        setPoste(res.data.poste || "");
        setApercuPhoto(recupererUrlPhotoUtilisateur(res.data.photo_profil));
      })
      .catch(() => navigate("/"));
  }, [navigate]);

  const enregistrer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!user) return;

    setStatut("");
    setEnregistrementEnCours(true);
    const formData = new FormData();
    formData.append("name", nom);
    formData.append("poste", poste);
    formData.append("_method", "PUT");
    formData.append("remove_photo", supprimerPhoto ? "1" : "0");
    if (fichierPhoto) {
      formData.append("photo_profil", fichierPhoto);
    }

    try {
      const updateRes = await axios.post(`http://localhost:8000/api/users/${user.id}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setUser(updateRes.data);
      setApercuPhoto(recupererUrlPhotoUtilisateur(updateRes.data.photo_profil));
      setFichierPhoto(null);
      setSupprimerPhoto(false);
      setModeEdition(false);
      setStatut("Profil mis a jour avec succes.");
    } catch (err) {
      setStatut("Impossible de mettre a jour le profil.");
      console.error(err);
    } finally {
      setEnregistrementEnCours(false);
    }
  };

  const gererChangementPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFichierPhoto(file);
    setSupprimerPhoto(false);

    if (!file) {
      setApercuPhoto(recupererUrlPhotoUtilisateur(user?.photo_profil));
      return;
    }

    const urlObjet = URL.createObjectURL(file);
    setApercuPhoto(urlObjet);
  };

  const gererSuppressionPhoto = () => {
    setFichierPhoto(null);
    setApercuPhoto("");
    setSupprimerPhoto(true);
  };

  const annulerEdition = () => {
    if (!user) return;
    setModeEdition(false);
    setNom(user.name || "");
    setPoste(user.poste || "");
    setFichierPhoto(null);
    setSupprimerPhoto(false);
    setApercuPhoto(recupererUrlPhotoUtilisateur(user.photo_profil));
  };

  if (!user) return <div className="page-wrapper"><p>Chargement...</p></div>;

  return (
    <div className="app-dashboard">
      <NavHorizontale user={user} />
      <div className="app-content">
        <NavVerticale user={user} />
        <main className="app-main">
          <h2>Profil</h2>
          {statut && <div className="dashboard-message">{statut}</div>}
          <div className="card profile-card">
            <div className="profile-header">
              <div className="profile-photo-block">
                {apercuPhoto ? (
                  <img className="profile-photo-preview" src={apercuPhoto} alt="Profil utilisateur" />
                ) : (
                  <div className="profile-photo-fallback">{initiales}</div>
                )}
              </div>
              <div className="profile-heading">
                <h3>{user.name}</h3>
                <p>{user.email}</p>
                <span className="profile-role-badge">{user.role}</span>
              </div>
            </div>

            {!modeEdition ? (
              <div className="profile-view-grid">
                <div className="profile-view-row">
                  <span>Nom</span>
                  <strong>{user.name}</strong>
                </div>
                <div className="profile-view-row">
                  <span>Email</span>
                  <strong>{user.email || "Non renseigne"}</strong>
                </div>
                <div className="profile-view-row">
                  <span>Poste</span>
                  <strong>{user.poste || "Non renseigne"}</strong>
                </div>
                <div className="profile-view-row">
                  <span>Role</span>
                  <strong>{user.role}</strong>
                </div>
                <div className="profile-edit-action">
                  <button className="btn-primary profile-edit-btn" onClick={() => setModeEdition(true)}>
                    Modifier mes informations
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={enregistrer} className="profile-form">
                <label>Nom</label>
                <input value={nom} onChange={(e) => setNom(e.target.value)} />
                <label>Poste</label>
                <input value={poste} onChange={(e) => setPoste(e.target.value)} />
                <label>Photo de profil</label>
                <input type="file" accept="image/*" onChange={gererChangementPhoto} />
                <button type="button" className="btn-secondary profile-remove-photo" onClick={gererSuppressionPhoto}>
                  Supprimer ma photo
                </button>
                <div className="profile-actions">
                  <button className="btn-primary" type="submit" disabled={enregistrementEnCours}>
                    {enregistrementEnCours ? "Enregistrement..." : "Enregistrer"}
                  </button>
                  <button type="button" onClick={annulerEdition}>Annuler</button>
                </div>
              </form>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default Profil;
