import { StudentLayout } from "../../components/StudentLayout";
import { User, BookOpen } from "lucide-react";
import { getUser } from "../../lib/auth";

export function StudentDashboard() {
  const user = getUser();

  return (
    <StudentLayout>
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="mb-2">Mon profil etudiant</h1>
          <p className="text-muted-foreground">
            Bienvenue {user?.name || "Etudiant"}, votre espace est pret.
          </p>
        </div>

        <div className="bg-white border border-border rounded-xl p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <User className="w-7 h-7" />
            </div>
            <div>
              <div className="text-lg font-semibold">{user?.name || "Etudiant"}</div>
              <div className="text-sm text-muted-foreground">{user?.email || "-"}</div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-border rounded-xl p-8 text-center">
          <BookOpen className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <h2 className="text-xl mb-2">Aucun cours pour le moment</h2>
          <p className="text-muted-foreground">
            Votre compte est cree. Inscrivez-vous a un cours pour commencer.
          </p>
        </div>
      </div>
    </StudentLayout>
  );
}

