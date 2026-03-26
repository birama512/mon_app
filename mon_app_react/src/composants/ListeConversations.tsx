import { ReactNode } from "react";
import LigneConversations from "./LigneConversations";

export type ConversationItem = {
  id: number;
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

type ListeConversationsProps = {
  items: ConversationItem[];
  emptyText: string;
};

function ListeConversations({ items, emptyText }: ListeConversationsProps) {
  if (items.length === 0) {
    return <div style={{ padding: "2rem", textAlign: "center", color: "#666" }}>{emptyText}</div>;
  }

  return (
    <>
      {items.map((item) => (
        <LigneConversations
          key={item.id}
          avatar={item.avatar}
          nom={item.nom}
          heure={item.heure}
          apercu={item.apercu}
          estSelectionnee={item.estSelectionnee}
          estNonLue={item.estNonLue}
          nonLuCount={item.nonLuCount}
          onClick={item.onClick}
          onDelete={item.onDelete}
        />
      ))}
    </>
  );
}

export default ListeConversations;
