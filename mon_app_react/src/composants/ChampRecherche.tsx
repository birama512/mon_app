import React from "react";

interface ChampRechercheProps {
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
}

/**
 * Composant réutilisable pour un champ de recherche
 * Utilisé dans les listes de conversations, groupes, contacts, etc.
 */
function ChampRecherche({ 
  placeholder = "Rechercher...", 
  value, 
  onChange, 
  className 
}: ChampRechercheProps) {
  return (
    <input
      type="search"
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className={className}
      style={{
        width: "100%",
        padding: "0.5rem",
        border: "1px solid #cbd5e1",
        borderRadius: "8px",
        fontSize: "0.9rem",
      }}
    />
  );
}

export default ChampRecherche;
