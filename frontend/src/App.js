import React, { useState, useEffect } from "react";
import "./App.css";
import keycloak from "./keycloak";
import { courseAPI, userAPI } from "./api";
import CourseList from "./components/CourseList";
import CourseManagement from "./components/CourseManagement";
import UserProfile from "./components/UserProfile";

function App() {
  const [keycloakInitialized, setKeycloakInitialized] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);
  const [error, setError] = useState(null);

  // Initialize Keycloak
  useEffect(() => {
    keycloak
      .init({
        onLoad: "login-required",
        checkLoginIframe: false,
        pkceMethod: "S256",
      })
      .then((authenticated) => {
        setAuthenticated(authenticated);
        setKeycloakInitialized(true);

        if (authenticated) {
          loadUserInfo();
          loadCourses();

          // Setup token refresh
          setInterval(() => {
            keycloak.updateToken(70).catch(() => {
              console.error("Failed to refresh token");
              keycloak.login();
            });
          }, 60000); // Check every minute
        }
      })
      .catch((error) => {
        console.error("Keycloak initialization failed:", error);
        setError("Échec de l'initialisation de l'authentification");
        setKeycloakInitialized(true);
      });
  }, []);

  const loadUserInfo = async () => {
    try {
      const response = await userAPI.getCurrentUser();
      setUser(response.data);
    } catch (err) {
      console.error("Failed to load user info:", err);
      setError("Impossible de charger les informations utilisateur");
    }
  };

  const loadCourses = async () => {
    setIsLoadingCourses(true);
    setError(null);
    try {
      const response = await courseAPI.getAllCourses();
      setCourses(response.data);
    } catch (err) {
      console.error("Failed to load courses:", err);
      if (err.response?.status === 403) {
        setError("Accès refusé. Vous n'avez pas les permissions nécessaires.");
      } else if (err.response?.status === 401) {
        setError("Session expirée. Veuillez vous reconnecter.");
        keycloak.login();
      } else {
        setError(
          "Erreur lors du chargement des cours: " +
            (err.response?.data?.message || err.message)
        );
      }
    } finally {
      setIsLoadingCourses(false);
    }
  };

  const handleCourseAdded = (newCourse) => {
    setCourses([...courses, newCourse]);
    loadCourses(); // Refresh the list
  };

  const isAdmin = user?.roles?.some(
    (role) => role === "ROLE_ADMIN" || role.includes("ADMIN")
  );

  if (!keycloakInitialized) {
    return (
      <div className="loading">
        <h2>🔐 Initialisation de l'authentification...</h2>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="loading">
        <h2>🔐 Authentification requise</h2>
        <p>Redirection vers Keycloak...</p>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">🎓 Plateforme E-Learning</h1>
          <UserProfile user={user} keycloak={keycloak} />
        </div>
      </header>

      <main className="main-content">
        {/* Course List Section - Accessible to STUDENT and ADMIN */}
        <section className="section">
          <div className="section-header">
            <h2 className="section-title">📚 Cours disponibles</h2>
          </div>
          <CourseList
            courses={courses}
            isLoading={isLoadingCourses}
            error={error}
          />
        </section>

        {/* Course Management Section - ADMIN only */}
        {isAdmin ? (
          <section className="section">
            <div className="section-header">
              <h2 className="section-title">⚙️ Gestion des cours</h2>
            </div>
            <CourseManagement onCourseAdded={handleCourseAdded} />
          </section>
        ) : (
          <section className="section">
            <div className="access-denied">
              <div className="access-denied-icon">🔒</div>
              <h3>Accès Administrateur Requis</h3>
              <p>Seuls les administrateurs peuvent gérer les cours.</p>
            </div>
          </section>
        )}
      </main>

      <footer className="app-footer">
        <p>© 2025 E-Learning Platform - Sécurisé avec OAuth2/OIDC (Keycloak)</p>
      </footer>
    </div>
  );
}

export default App;
