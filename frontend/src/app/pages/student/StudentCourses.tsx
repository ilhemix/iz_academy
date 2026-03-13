import { StudentLayout } from "../../components/StudentLayout";
import { Link } from "react-router";
import { Play, Clock, BookOpen, CheckCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { apiRequest } from "../../lib/api";
import { getToken, getUser } from "../../lib/auth";
import { toast } from "sonner";

interface Enrollment {
  progress: number;
  completedLessons: string[];
  course: {
    _id: string;
    title: string;
    description: string;
    durationHours?: number;
    thumbnailUrl?: string;
    lessons?: { _id: string }[];
    instructor?: { name: string };
  };
}

interface EnrollmentsResponse {
  data: Enrollment[];
}

const placeholderImage =
  "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80";

export function StudentCourses() {
  const [courses, setCourses] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadEnrollments = async () => {
      const token = getToken();
      const user = getUser();
      if (!token || user?.role !== "student") {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const res = await apiRequest<EnrollmentsResponse>("/student/enrollments/me", { token });
        setCourses(res.data || []);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Erreur de chargement");
      } finally {
        setLoading(false);
      }
    };

    loadEnrollments();
  }, []);

  return (
    <StudentLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="mb-2">Mes cours</h1>
          <p className="text-muted-foreground">
            Continuez votre apprentissage et progressez vers vos objectifs
          </p>
        </div>

        {loading ? (
          <div>Chargement...</div>
        ) : (
          <div className="space-y-6">
            {courses.map((enrollment) => {
              const course = enrollment.course;
              const totalLessons = course.lessons?.length || 0;
              const completed = enrollment.completedLessons?.length || 0;
              const totalDuration = course.durationHours || 0;
              return (
                <div
                  key={course._id}
                  className="bg-white border border-border rounded-xl overflow-hidden hover:shadow-lg transition"
                >
                  <div className="grid md:grid-cols-4 gap-6">
                    <div className="md:col-span-1 aspect-video md:aspect-square bg-muted overflow-hidden">
                      <img
                        src={course.thumbnailUrl || placeholderImage}
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="md:col-span-3 p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h2 className="mb-2">{course.title}</h2>
                          <p className="text-muted-foreground mb-2">{course.description}</p>
                          <p className="text-sm text-muted-foreground">
                            Par {course.instructor?.name || "Formateur"}
                          </p>
                        </div>
                        <Link
                          to={`/student/course/${course._id}`}
                          className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition flex items-center gap-2 whitespace-nowrap"
                        >
                          <Play className="w-4 h-4" />
                          Continuer
                        </Link>
                      </div>

                      <div className="mb-6">
                        <div className="flex items-center justify-between text-sm mb-2">
                          <span className="text-muted-foreground">Progression globale</span>
                          <span className="font-semibold">{enrollment.progress}%</span>
                        </div>
                        <div className="w-full h-3 bg-accent rounded-full overflow-hidden">
                          <div className="h-full bg-primary transition-all" style={{ width: `${enrollment.progress}%` }} />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="flex items-center gap-2">
                          <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                            <BookOpen className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-sm font-medium">{totalLessons}</div>
                            <div className="text-xs text-muted-foreground">Sections</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="p-2 bg-green-100 text-green-600 rounded-lg">
                            <CheckCircle className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-sm font-medium">
                              {completed}/{totalLessons}
                            </div>
                            <div className="text-xs text-muted-foreground">Lecons</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                            <Clock className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-sm font-medium">{totalDuration}h</div>
                            <div className="text-xs text-muted-foreground">Duree totale</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="p-2 bg-yellow-100 text-yellow-600 rounded-lg">
                            <Clock className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-sm font-medium">
                              {Math.max(0, Math.round(totalDuration * (1 - enrollment.progress / 100)))}h
                            </div>
                            <div className="text-xs text-muted-foreground">Restant</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {courses.length === 0 && (
              <div className="text-muted-foreground">Aucun cours inscrit pour le moment.</div>
            )}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}

