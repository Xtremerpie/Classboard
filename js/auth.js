// ============================================================
// ClassBoard — auth
// Test mode is a read-only visitor preview, not a real Supabase user.
// Database Row Level Security remains responsible for data access.
// ============================================================

const TEST_MODE_KEY = "classboard_test_mode";

function isTestMode() {
  return sessionStorage.getItem(TEST_MODE_KEY) === "1";
}

async function getSession() {
  const { data } = await classboardSupabase.auth.getSession();
  return data.session;
}

async function getProfile() {
  if (isTestMode()) {
    return { id: null, full_name: "Test Viewer", role: "student", is_test_mode: true };
  }
  const session = await getSession();
  if (!session) return null;
  const { data, error } = await classboardSupabase
    .from("profiles")
    .select("*")
    .eq("id", session.user.id)
    .single();
  if (error) {
    console.error(error);
    return null;
  }
  return data;
}

// Redirect to login if not authenticated or in test preview mode.
async function requireAuth() {
  if (isTestMode()) return getProfile();
  const session = await getSession();
  if (!session) {
    window.location.href = "login.html";
    return null;
  }
  return await getProfile();
}

// Test mode is always read-only and can never use teacher-only features.
async function requireTeacher() {
  if (isTestMode()) {
    showToast("Uploads are disabled in read-only test mode.", "error");
    window.location.href = "dashboard.html";
    return null;
  }
  const profile = await requireAuth();
  if (profile && profile.role !== "teacher") {
    showToast("Teachers only — redirecting.", "error");
    setTimeout(() => (window.location.href = "dashboard.html"), 1200);
    return null;
  }
  return profile;
}

async function signUp({ fullName, email, password, role, rollNumber }) {
  const { data, error } = await classboardSupabase.auth.signUp({ email, password });
  if (error) throw error;
  const userId = data.user?.id;
  if (userId) {
    const { error: profileError } = await classboardSupabase.from("profiles").insert({
      id: userId,
      full_name: fullName,
      role,
      roll_number: rollNumber || null,
    });
    if (profileError) throw profileError;
  }
  return data;
}

async function signIn({ email, password }) {
  const { data, error } = await classboardSupabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

async function signOut() {
  if (isTestMode()) {
    sessionStorage.removeItem(TEST_MODE_KEY);
    window.location.href = "index.html";
    return;
  }
  await classboardSupabase.auth.signOut();
  window.location.href = "login.html";
}

async function renderUserChip(profile) {
  const chip = document.getElementById("user-chip");
  if (!chip || !profile) return;
  if (profile.is_test_mode) {
    chip.innerHTML = '<div class="avatar">T</div><div><div>Test Viewer</div><div class="role-tag">Read-only test mode</div></div>';
  } else {
    const initials = (profile.full_name || "?")
      .split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
    chip.innerHTML = `
      <div class="avatar">${initials}</div>
      <div>
        <div>${escapeHtml(profile.full_name || "Unnamed")}</div>
        <div class="role-tag">${profile.role}</div>
      </div>
    `;
  }
  chip.style.cursor = "pointer";
  chip.title = "Exit / Sign out";
  chip.addEventListener("click", signOut);
}
