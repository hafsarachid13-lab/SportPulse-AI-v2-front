import { AppLayout } from "@/components/AppLayout";
import { mockUsers } from "@/data/mockData";
import { Shield, CheckCircle2, XCircle } from "lucide-react";
const roleColor = {
    admin: "bg-accent/15 text-accent",
    editor: "bg-sport-athletics/15 text-sport-athletics",
    viewer: "bg-muted text-muted-foreground",
};
export default function AdminUsersPage() {
    return (<AppLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-heading font-bold">Gestion des utilisateurs</h1>
          <button className="gradient-accent text-accent-foreground px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity">
            + Ajouter un utilisateur
          </button>
        </div>

        <div className="bg-card rounded-lg shadow-card border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left px-4 py-3 font-semibold">Nom</th>
                <th className="text-left px-4 py-3 font-semibold">Email</th>
                <th className="text-left px-4 py-3 font-semibold">Rôle</th>
                <th className="text-left px-4 py-3 font-semibold">Statut</th>
                <th className="text-right px-4 py-3 font-semibold">Dernière connexion</th>
              </tr>
            </thead>
            <tbody>
              {mockUsers.map(u => (<tr key={u.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-medium">{u.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${roleColor[u.role]}`}>
                      <Shield className="w-3 h-3"/>{u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {u.active ? (<span className="flex items-center gap-1 text-importance-low"><CheckCircle2 className="w-3.5 h-3.5"/>Actif</span>) : (<span className="flex items-center gap-1 text-importance-high"><XCircle className="w-3.5 h-3.5"/>Inactif</span>)}
                  </td>
                  <td className="px-4 py-3 text-right text-muted-foreground">{u.lastLogin}</td>
                </tr>))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>);
}
