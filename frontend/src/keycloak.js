import Keycloak from "keycloak-js";

// Configuration Keycloak
const keycloakConfig = {
  url: "http://localhost:8180/",
  realm: "elearning-realm",
  clientId: "react-client",
};

// Créer une instance Keycloak
const keycloak = new Keycloak(keycloakConfig);

export default keycloak;
