type LigneNotificationProps = {
  message: string;
  estLu?: boolean;
  dateTexte?: string;
  onClick: () => void;
  onDelete: () => void;
};

function LigneNotification({ message, estLu = false, dateTexte = "", onClick, onDelete }: LigneNotificationProps) {
  return (
    <li
      onClick={onClick}
      style={{
        cursor: "pointer",
        opacity: estLu ? 0.92 : 1,
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
        borderRadius: "10px",
        padding: "0.55rem 0.65rem",
        backgroundColor: estLu ? "transparent" : "#f1f5f9",
        textAlign: "left",
        width: "100%",
        justifyContent: "flex-start",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "0.25rem",
          minWidth: 0,
          flex: 1,
          alignItems: "flex-start",
          width: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.6rem",
            minWidth: 0,
            width: "100%",
            justifyContent: "flex-start",
          }}
        >
          {!estLu && (
            <span
              style={{
                width: "9px",
                height: "9px",
                borderRadius: "999px",
                backgroundColor: "#2563eb",
                flexShrink: 0,
              }}
            />
          )}
          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              flex: 1,
              textAlign: "left",
            }}
          >
            <span style={{ fontWeight: estLu ? 500 : 700 }}>{message}</span>
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            style={{
              border: "none",
              borderRadius: "6px",
              backgroundColor: "#7f1d1d",
              color: "white",
              cursor: "pointer",
              padding: "0.35rem 0.6rem",
              fontSize: "0.75rem",
              fontWeight: 700,
              flexShrink: 0,
              marginLeft: "auto",
            }}
          >
            Supprimer
          </button>
        </div>
        <span style={{ fontSize: "0.78rem", color: "#64748b", textAlign: "left" }}>{dateTexte}</span>
      </div>
    </li>
  );
}

export default LigneNotification;
