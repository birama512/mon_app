import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Login from "../pages/Login.tsx";
import Dashboard from "../pages/Dashboard.tsx";
import Conversations from "../pages/Conversations.tsx";
import Groupes from "../pages/Groupes.tsx";
import Contacts from "../pages/Contacts.tsx";
import Invitations from "../pages/Invitations.tsx";
import Profil from "../pages/Profil.tsx";
import Notifications from "../pages/Notifications.tsx";
import CreerCompte from "../pages/CreerCompte.tsx";

const AppRoutes = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/inscription" element={<CreerCompte />} />
        <Route path="/creer-compte" element={<CreerCompte />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/conversations" element={<Conversations />} />
        <Route path="/groupes" element={<Groupes />} />
        <Route path="/contacts" element={<Contacts />} />
        <Route path="/invitations" element={<Invitations />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/profil" element={<Profil />} />
      </Routes>
    </Router>
  );
};

export default AppRoutes;