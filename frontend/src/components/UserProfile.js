import React from "react";

const UserProfile = ({ user, keycloak }) => {
  const handleLogout = () => {
    keycloak.logout({ redirectUri: window.location.origin });
  };

  const isAdmin = user?.roles?.some(
    (role) => role === "ROLE_ADMIN" || role.includes("ADMIN")
  );

  const isStudent = user?.roles?.some(
    (role) => role === "ROLE_STUDENT" || role.includes("STUDENT")
  );

  return (
    <div className="user-info">
      <div className="user-details">
        <p className="user-name">
          {user?.given_name ||
            user?.name ||
            user?.preferred_username ||
            "Utilisateur"}
        </p>
        {user?.email && <p className="user-email">{user.email}</p>}
        <div className="user-roles">
          {isAdmin && <span className="role-badge">👑 ADMIN</span>}
          {isStudent && <span className="role-badge">🎓 STUDENT</span>}
        </div>
      </div>
      <button className="btn btn-logout" onClick={handleLogout}>
        🚪 Déconnexion
      </button>
    </div>
  );
};

export default UserProfile;
