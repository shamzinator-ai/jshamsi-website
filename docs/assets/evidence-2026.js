function showSelectedRole() {
  const key = location.hash.slice(1);
  if (!key.startsWith("role-")) return;
  const entry = document.getElementById(key);
  const detail = entry?.querySelector("details");
  if (detail) detail.open = true;
}
addEventListener("hashchange", showSelectedRole);
showSelectedRole();
