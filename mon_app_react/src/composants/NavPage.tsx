import { ReactNode } from "react";
import NavHorizontale from "./NavHorizontale";
import NavVerticale from "./NavVerticale";

type UserShape = {
  name?: string;
  role?: string;
  poste?: string;
};

type NavPageProps = {
  user: UserShape;
  activeKey?: "dashboard" | "conversations" | "groupes" | "utilisateurs" | "invitations";
  onSearch?: (value: string) => void;
  children: ReactNode;
};

function NavPage({ user, activeKey, onSearch, children }: NavPageProps) {
  return (
    <div className="app-dashboard">
      <NavHorizontale user={user} onSearch={onSearch} />
      <div className="app-content">
        <NavVerticale user={user as { name: string; role: string; poste?: string }} activeKey={activeKey} />
        <main className="app-main">{children}</main>
      </div>
    </div>
  );
}

export default NavPage;
