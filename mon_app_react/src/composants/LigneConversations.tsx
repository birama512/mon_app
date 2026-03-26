import { ReactNode } from "react";
import BadgeNonLu from "./BadgeNonLu";

type LigneConversationsProps = {
  avatar: ReactNode;
  nom: string;
  heure?: string;
  apercu: string;
  estSelectionnee?: boolean;
  estNonLue?: boolean;
  nonLuCount?: number;
  onClick: () => void;
  onDelete?: () => void;
};

function LigneConversations({
  avatar,
  nom,
  heure,
  apercu,
  estSelectionnee = false,
  estNonLue = false,
  nonLuCount = 0,
  onClick,
  onDelete,
}: LigneConversationsProps) {
  return (
    <div
      className="whatsapp-item"
      onClick={onClick}
      style={{
        cursor: "pointer",
        backgroundColor: estSelectionnee ? "#f0f0f0" : "transparent",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "0.5rem",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0, flex: 1 }}>
        {avatar}
        <div className="whatsapp-content">
          <div className="whatsapp-header">
            <span className="whatsapp-name" style={{ fontWeight: estNonLue ? 700 : 500 }}>
              {nom}
            </span>
            <span
              className="whatsapp-time"
              style={{ color: estNonLue ? "#15803d" : undefined, fontWeight: estNonLue ? 700 : 500 }}
            >
              {heure || ""}
            </span>
          </div>
          <div
            className="whatsapp-preview"
            style={{
              fontWeight: estNonLue ? 600 : 400,
              color: estNonLue ? "#0f172a" : "#64748b",
            }}
          >
            {apercu}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <BadgeNonLu count={nonLuCount} />
        {onDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            aria-label="Supprimer"
            title="Supprimer"
            style={{
              width: "32px",
              height: "32px",
              backgroundColor: "#7f1d1d",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "0.95rem",
              fontWeight: "600",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              lineHeight: 1,
            }}
          >
            {"\uD83D\uDDD1"}
          </button>
        )}
      </div>
    </div>
  );
}

export default LigneConversations;
