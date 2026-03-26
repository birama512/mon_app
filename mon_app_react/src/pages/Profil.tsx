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

const getUserPhotoUrl = (photo?: string) => {
  if (!photo) return "";
  if (photo.startsWith("http://") || photo.startsWith("https://")) return photo;
  return `http://localhost:8000/storage/${photo}`;
};

function Profil() {
  const navigate = useNavigate();
  const [user, setUser] = useState<AppUser | null>(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [poste, setPoste] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [removePhoto, setRemovePhoto] = useState(false);
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  const initials = user?.name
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
        setName(res.data.name);
        setPoste(res.data.poste || "");
        setPhotoPreview(getUserPhotoUrl(res.data.photo_profil));
      })
      .catch(() => navigate("/"));
  }, [navigate]);

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!user) return;

    setStatus("");
    setSaving(true);
    const formData = new FormData();
    formData.append("name", name);
    formData.append("poste", poste);
    formData.append("_method", "PUT");
    formData.append("remove_photo", removePhoto ? "1" : "0");
    if (photoFile) {
      formData.append("photo_profil", photoFile);
    }

    try {
      const updateRes = await axios.post(`http://localhost:8000/api/users/${user.id}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setUser(updateRes.data);
      setPhotoPreview(getUserPhotoUrl(updateRes.data.photo_profil));
      setPhotoFile(null);
      setRemovePhoto(false);
      setEditing(false);
      setStatus("Profil mis a jour avec succes.");
    } catch (err) {
      setStatus("Impossible de mettre a jour le profil.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const onPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setPhotoFile(file);
    setRemovePhoto(false);

    if (!file) {
      setPhotoPreview(getUserPhotoUrl(user?.photo_profil));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPhotoPreview(objectUrl);
  };

  const handleRemovePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview("");
    setRemovePhoto(true);
  };

  const cancelEditing = () => {
    if (!user) return;
    setEditing(false);
    setName(user.name || "");
    setPoste(user.poste || "");
    setPhotoFile(null);
    setRemovePhoto(false);
    setPhotoPreview(getUserPhotoUrl(user.photo_profil));
  };

  if (!user) return <div className="page-wrapper"><p>Chargement...</p></div>;

  return (
    <div className="app-dashboard">
      <NavHorizontale user={user} />
      <div className="app-content">
        <NavVerticale user={user} />
        <main className="app-main">
          <h2>Profil</h2>
          {status && <div className="dashboard-message">{status}</div>}
          <div className="card profile-card">
            <div className="profile-header">
              <div className="profile-photo-block">
                {photoPreview ? (
                  <img className="profile-photo-preview" src={photoPreview} alt="Profil utilisateur" />
                ) : (
                  <div className="profile-photo-fallback">{initials}</div>
                )}
              </div>
              <div className="profile-heading">
                <h3>{user.name}</h3>
                <p>{user.email}</p>
                <span className="profile-role-badge">{user.role}</span>
              </div>
            </div>

            {!editing ? (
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
                  <button className="btn-primary profile-edit-btn" onClick={() => setEditing(true)}>
                    Modifier mes informations
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={save} className="profile-form">
                <label>Nom</label>
                <input value={name} onChange={(e) => setName(e.target.value)} />
                <label>Poste</label>
                <input value={poste} onChange={(e) => setPoste(e.target.value)} />
                <label>Photo de profil</label>
                <input type="file" accept="image/*" onChange={onPhotoChange} />
                <button type="button" className="btn-secondary profile-remove-photo" onClick={handleRemovePhoto}>
                  Supprimer ma photo
                </button>
                <div className="profile-actions">
                  <button className="btn-primary" type="submit" disabled={saving}>
                    {saving ? "Enregistrement..." : "Enregistrer"}
                  </button>
                  <button type="button" onClick={cancelEditing}>Annuler</button>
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
