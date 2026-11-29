/*
  Couch Picks signs in through the same Microsoft registration as the Loose Ends, HSK and Recomp phone apps
  (Microsoft Entra ID, "Loose Ends phone app"). clientId and tenantId are not secrets: every Microsoft sign-in
  page shows them. Sign-in uses PKCE, so there is no client secret anywhere.
  folder is where the app keeps its files in the signed-in person's OneDrive.
  claude.keyFile: the marking scripts' settings in OneDrive. Like Atlas on the laptop, the app reads its Claude API key
  from there (read only) unless a key is pasted in Settings. claude.workspace: Charlie's key isn't tied to one
  workspace, so each request names his Default workspace (an ID from the Claude Console, not a secret).
*/
window.CP_CONFIG = {
  clientId: "e87d8d85-f150-4139-9499-35d30b51d24f",
  tenantId: "54c351fc-5d25-42f9-9e27-d831f522613b",
  folder: "Apps/Couch Picks",
  version: "1.0.1",
  claude: {
    keyFile: "Laptop backups/Desktop/Coding related/Python scripts/config.json",
    workspace: "wrkspc_018nwaNVtNTdzkn5FeZ8KG6q",
  },
};
