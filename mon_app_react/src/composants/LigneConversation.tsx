import React from "react";
import BadgeNonLu from "./BadgeNonLu";

type AppUser = {
  id: number;
  name: string;
  role: string;
  email?: string;
};

type Message = {
  id: number;
  message: string;
  created_at: string;
  expediteur_id: number;
  fichier?: string | null;
  fichier_url?: string | null;
  lecteurs?: {
    id: number;
    name?: string;
    pivot?: {
      lu_a?: string | null;
    };
  }[];
};

type Conversation = {
  id: number;
  nom?: string;
  type: "privee" | "groupe";
  users?: AppUser[];
  messages?: Message[];
  created_at: string;
  updated_at: string;
};

interface LigneConversationProps {
  conversation: Conversation;
  isSelected: boolean;
  isUnread: boolean;
  unreadCount: number;
  getConversationName: (conv: Conversation) => string;
  getLastMessage: (conv: Conversation) => string;
  getLastMessageTime: (conv: Conversation) => string;
  onSelect: (conv: Conversation) => void;
  onDelete: (convId: number) => void;
  avatar?: React.ReactNode;
}

/**
 * Composant réutilisable pour une ligne de conversation
 * Affiche l'avatar, le nom, le message de prévisualisation et les actions
 */
function LigneConversation({
  conversation,
  isSelected,
  isUnread,
  unreadCount,
  getConversationName,
  getLastMessage,
  getLastMessageTime,
  onSelect,
  onDelete,
  avatar,
}: LigneConversationProps) {
  return (
    <div
      className="whatsapp-item"
      onClick={() => onSelect(conversation)}
      style={{
        cursor: "pointer",
        backgroundColor: isSelected ? "#f0f0f0" : "transparent",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "0.5rem",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0, flex: 1 }}>
        <div className="whatsapp-avatar">{avatar}</div>
        <div className="whatsapp-content">
          <div className="whatsapp-header">
            <span
              className="whatsapp-name"
              style={{ fontWeight: isUnread ? 700 : 500 }}
            >
              {getConversationName(conversation)}
            </span>
            <span
              className="whatsapp-time"
              style={{ color: isUnread ? "#15803d" : undefined, fontWeight: isUnread ? 700 : 500 }}
            >
              {getLastMessageTime(conversation)}
            </span>
          </div>
          <div
            className="whatsapp-preview"
            style={{
              fontWeight: isUnread ? 600 : 400,
              color: isUnread ? "#0f172a" : "#64748b",
            }}
          >
            {getLastMessage(conversation)}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        {isUnread && <BadgeNonLu count={unreadCount} />}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(conversation.id);
          }}
          aria-label="Supprimer la conversation"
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
          🗑️
        </button>
      </div>
    </div>
  );
}

export default LigneConversation;
