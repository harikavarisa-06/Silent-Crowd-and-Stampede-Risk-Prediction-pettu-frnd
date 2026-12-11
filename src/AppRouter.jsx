import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import App from "./App.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";

const publicPaths = new Set(["/", "/home", "/about", "/login", "/register"]);
const passwordIterations = 120000;

function toHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

function fromHex(hex) {
  return new Uint8Array(
    hex.match(/.{2}/g).map((byte) => Number.parseInt(byte, 16)),
  );
}

async function derivePasswordHash(password, salt) {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: fromHex(salt),
      iterations: passwordIterations,
      hash: "SHA-256",
    },
    keyMaterial,
    256,
  );
  return toHex(new Uint8Array(bits));
}

export default function AppRouter() {
  const location = useLocation();
  const navigate = useNavigate();
  const [account, setAccount] = useState(null);
  const [operator, setOperator] = useState(null);

  async function registerAccount({ name, email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = name.trim();
    if (account?.email === normalizedEmail) {
      return {
        error: "A demo profile for this email already exists. Sign in instead.",
      };
    }
    if (!normalizedName) {
      return { error: "Please enter your name." };
    }
    try {
      const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
      const passwordHash = await derivePasswordHash(password, salt);
      setAccount({
        name: normalizedName,
        email: normalizedEmail,
        salt,
        passwordHash,
      });
      setOperator({ name: normalizedName, email: normalizedEmail });
      navigate("/overview");
      return { success: true };
    } catch {
      return {
        error: "Secure browser verification is unavailable in this session.",
      };
    }
  }

  async function signIn({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    if (!account || account.email !== normalizedEmail) {
      return { error: "No registered profile found. Create a profile first." };
    }
    try {
      const passwordHash = await derivePasswordHash(password, account.salt);
      if (passwordHash !== account.passwordHash) {
        return { error: "That password does not match this demo profile." };
      }
      setOperator({ name: account.name, email: account.email });
      navigate("/overview");
      return { success: true };
    } catch {
      return {
        error: "Could not verify this demo profile in the current browser.",
      };
    }
  }

  function signOut() {
    setOperator(null);
    navigate("/login");
  }

  if (location.pathname === "/login") {
    return (
      <div className="auth-shell theme-dark">
        <LoginPage navigate={navigate} onLogin={signIn} />
      </div>
    );
  }

  if (location.pathname === "/register") {
    return (
      <div className="auth-shell theme-dark">
        <RegisterPage navigate={navigate} onRegister={registerAccount} />
      </div>
    );
  }

  if (!operator && !publicPaths.has(location.pathname)) {
    return <Navigate to="/login" replace />;
  }

  return (
    <App operatorName={operator?.name || "Demo Operator"} onLogout={signOut} />
  );
}
