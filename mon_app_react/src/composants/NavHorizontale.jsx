import { useNavigate } from "react-router-dom";
import { useState } from "react";

const API_ORIGIN =
  process.env.REACT_APP_API_BASE_URL ||
  `${window.location.protocol}//${window.location.hostname}:8000`;

const construireUrlPhoto = (photoPath) => {
  if (!photoPath) return "";

  const photo = String(photoPath).trim();
  if (!photo) return "";

  if (photo.startsWith("http://") || photo.startsWith("https://")) {
    return photo;
  }

  if (photo.startsWith("/storage/")) {
    return `${API_ORIGIN}${photo}`;
  }

  if (photo.startsWith("storage/")) {
    return `${API_ORIGIN}/${photo}`;
  }

  return `${API_ORIGIN}/storage/${photo}`;
};

/**
 * @param {Object} props
 * @param {Object} props.user
 * @param {Function} [props.onSearch] - Optional callback for search
 */
function NavHorizontale({ user, onSearch }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearch(value);
    if (onSearch) {
      onSearch(value);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    navigate("/");
  };

  const [profileOpen, setProfileOpen] = useState(false);
  const toggleProfileMenu = () => setProfileOpen((prev) => !prev);
  const goTo = (path) => {
    setProfileOpen(false);
    navigate(path);
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((w) => w[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";

  const profilePhotoUrl = construireUrlPhoto(user?.photo_profil);

  return (
    <header className="dashboard-header">
      <div>
        <h1>Ma messagerie</h1>
      </div>
      <div className="dashboard-header-actions">
        <input
          className="search-input"
          type="search"
          placeholder="Rechercher une conversation / contact..."
          value={search}
          onChange={handleSearchChange}
        />
        <div className="profile-dropdown-wrapper">
          <button className="profile-btn" onClick={toggleProfileMenu}>
            {profilePhotoUrl ? (
              <img className="avatar" src={profilePhotoUrl} alt="Profil utilisateur" />
            ) : (
              <span className="avatar">{initials}</span>
            )}
            <span className="profile-name">{user?.name || "Profil"}</span>
          </button>
          {profileOpen && (
            <div className="profile-menu">
              <button type="button" onClick={() => goTo("/profil")}>Modifier informations</button>
              <button type="button" onClick={logout}>Déconnexion</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default NavHorizontale;
