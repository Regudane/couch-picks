/*
  Couch Picks signs in through the same Microsoft registration as the Loose Ends, HSK and Recomp phone apps
  (Microsoft Entra ID, "Loose Ends phone app"). clientId and tenantId are not secrets: every Microsoft sign-in
  page shows them. Sign-in uses PKCE, so there is no client secret anywhere.
  folder is where the app keeps its files in the signed-in person's OneDrive.
*/
window.CP_CONFIG = {
  clientId: "e87d8d85-f150-4139-9499-35d30b51d24f",
  tenantId: "54c351fc-5d25-42f9-9e27-d831f522613b",
  folder: "Apps/Couch Picks",
  version: "1.0.0",
};
