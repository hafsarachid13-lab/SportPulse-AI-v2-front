import { useState } from "react";
import { LogIn, Eye, EyeOff, Shield, PenTool } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DEMO_ACCOUNTS, getMe, login as loginAxios, loginAsDemo } from "@/services/authApiAxios";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
export default function LoginPage() {
  const [showPw, setShowPw] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const handleDemoLogin = async (role) => {
    setLoading(true);
    try {
      await loginAsDemo(role, rememberMe);
      const demoAccount = DEMO_ACCOUNTS[role];
      setUser({
        id: `demo-${role}`,
        name: demoAccount.name,
        email: demoAccount.email,
        role: demoAccount.role,
      });
      navigate(role === "admin" ? "/stats" : "/dashboard");
    } catch (error) {
      toast({
        title: "Connexion demo impossible",
        description: error?.message || "Le compte demo est indisponible.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await loginAxios({ email, password, remember_me: rememberMe === true });
      const currentUser = await getMe();
      setUser(currentUser);
      navigate("/dashboard");
    }
    catch (error) {
      toast({
        title: "Echec de connexion",
        description: error?.response?.data?.detail || error?.message || "Identifiants invalides.",
        variant: "destructive",
      });
    }
    finally {
      setLoading(false);
    }
  };
  return (<div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <div className="bg-card rounded-xl shadow-elevated border border-border p-8">
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-xl gradient-accent flex items-center justify-center mx-auto mb-3">
              <LogIn className="w-5 h-5 text-accent-foreground"/>
            </div>
            <h1 className="text-xl font-heading font-bold">Connexion</h1>
            <p className="text-sm text-muted-foreground">Accédez à votre espace de veille</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="votre@email.com" className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50" required/>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Mot de passe</label>
              <div className="relative">
                <input type={showPw ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm pr-10 focus:outline-none focus:ring-2 focus:ring-accent/50" required/>
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showPw ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                </button>
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-muted-foreground select-none cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-border text-accent focus:ring-accent/50"
              />
              Se souvenir de moi
            </label>
            <button type="submit" disabled={loading} className="w-full gradient-accent text-accent-foreground py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-60">
              {loading ? "Connexion..." : "Se connecter"}
            </button>
          </form>

          <div className="mt-6 space-y-3 border-t border-border pt-5">
            <div>
              <p className="text-sm font-semibold mb-1.5">Comptes demo</p>
              <p className="text-xs text-muted-foreground">Utilisez ces accès pour ouvrir directement le front admin ou journaliste.</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleDemoLogin("admin")}
                disabled={loading}
                className="rounded-lg border border-border bg-muted/30 p-3 text-left hover:bg-muted/60 transition-colors disabled:opacity-60"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="w-4 h-4 text-accent" />
                  <span className="text-sm font-semibold">Admin demo</span>
                </div>
                <p className="text-xs text-muted-foreground">admin.demo@sporty-feed.local</p>
                <p className="text-xs text-muted-foreground">Admin123!</p>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin("journaliste")}
                disabled={loading}
                className="rounded-lg border border-border bg-muted/30 p-3 text-left hover:bg-muted/60 transition-colors disabled:opacity-60"
              >
                <div className="flex items-center gap-2 mb-2">
                  <PenTool className="w-4 h-4 text-sport-athletics" />
                  <span className="text-sm font-semibold">Journaliste demo</span>
                </div>
                <p className="text-xs text-muted-foreground">journaliste.demo@sporty-feed.local</p>
                <p className="text-xs text-muted-foreground">Journaliste123!</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>);
}
