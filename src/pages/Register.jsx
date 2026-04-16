import { AppLayout } from "@/components/AppLayout";
import { UserPlus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
export default function RegisterPage() {
    const navigate = useNavigate();
    return (<AppLayout>
      <div className="max-w-md mx-auto mt-12">
        <div className="bg-card rounded-xl shadow-elevated border border-border p-8">
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-xl gradient-accent flex items-center justify-center mx-auto mb-3">
              <UserPlus className="w-5 h-5 text-accent-foreground"/>
            </div>
            <h1 className="text-xl font-heading font-bold">Inscription</h1>
            <p className="text-sm text-muted-foreground">Créez votre compte SportVeille</p>
          </div>

          <form onSubmit={e => { e.preventDefault(); navigate("/dashboard"); }} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Nom complet</label>
              <input type="text" placeholder="Votre nom" className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"/>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Email</label>
              <input type="email" placeholder="votre@email.com" className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"/>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Mot de passe</label>
              <input type="password" placeholder="••••••••" className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"/>
            </div>
            <button type="submit" className="w-full gradient-accent text-accent-foreground py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity">
              Créer mon compte
            </button>
          </form>
          <p className="text-center text-sm text-muted-foreground mt-4">
            Déjà un compte ? <Link to="/login" className="text-accent font-semibold hover:underline">Se connecter</Link>
          </p>
        </div>
      </div>
    </AppLayout>);
}
