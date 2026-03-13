import { useEffect, useMemo, useState } from "react";
import { useParams, Link, useNavigate } from "react-router";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import {
  Star,
  Users,
  Clock,
  Award,
  CheckCircle,
  BookOpen,
  Download,
  Play
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Card, CardContent } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "../components/ui/alert-dialog";
import { apiRequest } from "../lib/api";
import { getToken, getUser } from "../lib/auth";
import { toast } from "sonner";

interface Course {
  _id: string;
  title: string;
  description: string;
  thumbnailUrl?: string;
  category: string;
  level: "beginner" | "intermediate" | "advanced";
  instructor?: { name: string };
  lessons: { _id: string; title: string; description?: string; fileUrl?: string }[];
  objectives?: string[];
  price: number;
  durationHours?: number;
}

interface ReviewsResponse {
  avgRating: number;
  count: number;
}

interface EnrollmentsResponse {
  data: { course?: { _id: string } }[];
}

const levelLabel = {
  beginner: "Debutant",
  intermediate: "Intermediaire",
  advanced: "Avance"
} as const;

const placeholderImage =
  "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80";

export function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [avgRating, setAvgRating] = useState(4.8);
  const [reviewCount, setReviewCount] = useState(0);
  const [enrollmentRequested, setEnrollmentRequested] = useState(false);
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [loading, setLoading] = useState(true);

  const token = getToken();
  const user = getUser();
  const isLoggedIn = !!token;

  useEffect(() => {
    if (!id) return;

    const loadCourse = async () => {
      try {
        setLoading(true);
        const [courseRes, reviewRes] = await Promise.all([
          apiRequest<{ data: Course }>(`/courses/${id}`),
          apiRequest<ReviewsResponse>(`/courses/${id}/reviews`)
        ]);

        setCourse(courseRes.data);
        setAvgRating(reviewRes.avgRating || 4.8);
        setReviewCount(reviewRes.count || 0);

        if (token && user?.role === "student") {
          const enrollmentRes = await apiRequest<EnrollmentsResponse>("/student/enrollments/me", {
            token
          });
          const enrolled = (enrollmentRes.data || []).some((e) => e.course?._id === id);
          setEnrollmentRequested(enrolled);
        }
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Erreur de chargement");
      } finally {
        setLoading(false);
      }
    };

    loadCourse();
  }, [id, token, user?.role]);

  const resources = useMemo(() => {
    if (!course) return [];
    return course.lessons
      .filter((lesson) => lesson.fileUrl)
      .map((lesson) => lesson.title);
  }, [course]);

  const handleEnrollment = async () => {
    if (!isLoggedIn) {
      setShowLoginDialog(true);
      return;
    }
    if (user?.role !== "student") {
      toast.error("Seul un etudiant peut s'inscrire a un cours");
      return;
    }

    try {
      await apiRequest(`/student/courses/${id}/enroll`, {
        method: "POST",
        token
      });
      setEnrollmentRequested(true);
      toast.success("Inscription envoyee");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Echec de l'inscription");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">Chargement...</div>
        <Footer />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl mb-4">Cours non trouve</h2>
            <Link to="/courses">
              <Button>Retour aux cours</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <div className="bg-gradient-to-br from-primary via-primary to-[#1a1a2e] text-primary-foreground">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Badge variant="secondary" className="bg-white/20 text-white border-0">
                  {course.category}
                </Badge>
                <Badge variant="outline" className="border-white/40 text-white">
                  {levelLabel[course.level]}
                </Badge>
              </div>
              <h1 className="text-3xl md:text-4xl mb-4">{course.title}</h1>
              <p className="text-xl text-primary-foreground/90 mb-6">{course.description}</p>
              <div className="flex flex-wrap items-center gap-6 mb-6">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold">{avgRating}</span>
                  <span className="text-primary-foreground/80">({reviewCount} avis)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  <span>- etudiants</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  <span>{(course.durationHours || 0).toFixed(0)}h</span>
                </div>
              </div>
              <div className="text-sm text-primary-foreground/80">
                Formateur: {course.instructor?.name || "Formateur"}
              </div>
            </div>
            <div className="aspect-video bg-muted rounded-xl overflow-hidden">
              <img
                src={course.thumbnailUrl || placeholderImage}
                alt={course.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="w-full justify-start">
                  <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
                  <TabsTrigger value="curriculum">Programme</TabsTrigger>
                  <TabsTrigger value="resources">Ressources</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6">
                  <Card>
                    <CardContent className="pt-6">
                      <h2 className="text-2xl mb-4">A propos de ce cours</h2>
                      <p className="text-muted-foreground mb-6">{course.description}</p>

                      <h3 className="text-xl mb-4">Objectifs d'apprentissage</h3>
                      <ul className="space-y-3">
                        {(course.objectives || []).length > 0 ? (
                          course.objectives?.map((objective, index) => (
                            <li key={index} className="flex items-start gap-3">
                              <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                              <span>{objective}</span>
                            </li>
                          ))
                        ) : (
                          <li className="text-muted-foreground">Objectifs a venir</li>
                        )}
                      </ul>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="curriculum" className="space-y-4">
                  <Card>
                    <CardContent className="pt-6">
                      <h3 className="text-xl mb-4">Lecons du cours</h3>
                      <ul className="space-y-2">
                        {course.lessons.map((lesson, index) => (
                          <li key={lesson._id} className="flex items-center gap-3 py-2">
                            <Play className="w-4 h-4 text-muted-foreground" />
                            <span className="text-muted-foreground">
                              {index + 1}. {lesson.title}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="resources" className="space-y-4">
                  <Card>
                    <CardContent className="pt-6">
                      <h2 className="text-2xl mb-4">Ressources incluses</h2>
                      <ul className="space-y-3">
                        {resources.length > 0 ? (
                          resources.map((resource, index) => (
                            <li key={index} className="flex items-center gap-3">
                              <Download className="w-5 h-5 text-primary" />
                              <span>{resource}</span>
                            </li>
                          ))
                        ) : (
                          <li className="text-muted-foreground">Aucune ressource pour le moment</li>
                        )}
                      </ul>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>

            <div className="lg:col-span-1">
              <Card className="sticky top-24">
                <CardContent className="pt-6">
                  <div className="text-center mb-6">
                    <div className="text-4xl font-bold text-primary mb-2">{course.price}EUR</div>
                    <div className="text-sm text-muted-foreground">Paiement unique</div>
                  </div>

                  {enrollmentRequested ? (
                    <Button className="w-full" disabled>
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Inscrit
                    </Button>
                  ) : (
                    <Button className="w-full" onClick={handleEnrollment}>
                      Demander a s'inscrire a la formation
                    </Button>
                  )}

                  <div className="mt-6 pt-6 border-t border-border space-y-4">
                    <h3 className="font-semibold mb-3">Ce cours inclut :</h3>
                    <div className="flex items-center gap-3 text-sm">
                      <BookOpen className="w-5 h-5 text-muted-foreground" />
                      <span>{course.lessons.length} lecons</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <Clock className="w-5 h-5 text-muted-foreground" />
                      <span>{(course.durationHours || 0).toFixed(0)}h de formation</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <Award className="w-5 h-5 text-muted-foreground" />
                      <span>Certificat a l'issue</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <Users className="w-5 h-5 text-muted-foreground" />
                      <span>Acces a la communaute</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <AlertDialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Connexion requise</AlertDialogTitle>
            <AlertDialogDescription>
              Vous devez vous connecter ou vous inscrire pour demander l'acces a cette formation.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={() => navigate("/login")}>Se connecter</AlertDialogAction>
            <AlertDialogAction onClick={() => navigate("/register")}>S'inscrire</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Footer />
    </div>
  );
}

