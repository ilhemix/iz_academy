import { TeacherLayout } from "../../components/TeacherLayout";
import { Link } from "react-router";
import { BookOpen, Users, Star, Upload, MessageSquare, PlusCircle, FileText } from "lucide-react";
import { Card, CardContent } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { useEffect, useState } from "react";
import { apiRequest } from "../../lib/api";
import { getToken, getUser } from "../../lib/auth";
import { toast } from "sonner";

interface TeacherCourse {
  _id: string;
  title: string;
  category: string;
  lessons: { _id: string; title: string }[];
  isPublished?: boolean;
}

interface CoursesResponse {
  data: TeacherCourse[];
}

export function TeacherCourses() {
  const [isResourceDialogOpen, setIsResourceDialogOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [resourceTitle, setResourceTitle] = useState("");
  const [resourceFile, setResourceFile] = useState("");
  const [courses, setCourses] = useState<TeacherCourse[]>([]);
  const [loading, setLoading] = useState(true);

  const token = getToken();

  const loadCourses = async () => {
    const user = getUser();
    if (!token || user?.role !== "instructor") return;
    try {
      setLoading(true);
      const response = await apiRequest<CoursesResponse>("/instructor/courses/mine", { token });
      setCourses(response.data || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erreur de chargement des cours");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleAddResource = async () => {
    if (!selectedCourseId || !resourceTitle || !token) return;
    try {
      const formData = new FormData();
      formData.append("title", resourceTitle);
      formData.append("description", resourceFile || "");

      await apiRequest(`/instructor/courses/${selectedCourseId}/lessons`, {
        method: "POST",
        token,
        isFormData: true,
        body: formData
      });

      toast.success("Ressource ajoutee");
      setIsResourceDialogOpen(false);
      setResourceTitle("");
      setResourceFile("");
      setSelectedCourseId(null);
      loadCourses();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Echec ajout ressource");
    }
  };

  const activeCourses = courses.filter((c) => c.isPublished !== false);
  const completedCourses = courses.filter((c) => c.isPublished === false);

  const CourseCard = ({ course }: { course: TeacherCourse }) => (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h3>{course.title}</h3>
                <Badge variant={course.isPublished !== false ? "default" : "secondary"}>
                  {course.isPublished !== false ? "Actif" : "Archive"}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{course.category}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 py-4 border-y border-border">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">0</div>
              <div className="text-xs text-muted-foreground">Etudiants</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">-</div>
              <div className="text-xs text-muted-foreground">Note moyenne</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{course.lessons.length}</div>
              <div className="text-xs text-muted-foreground">Lecons</div>
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Ressources ajoutees</span>
              <span className="font-medium">{course.lessons.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Commentaires en attente</span>
              <Badge variant="secondary">0</Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setSelectedCourseId(course._id);
                setIsResourceDialogOpen(true);
              }}
            >
              <Upload className="w-4 h-4 mr-2" />
              Ressource
            </Button>
            <Button variant="outline">
              <MessageSquare className="w-4 h-4 mr-2" />
              Commentaires
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <TeacherLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="mb-2">Mes cours</h1>
            <p className="text-muted-foreground">Gerez vos cours et ajoutez des ressources</p>
          </div>
          <Button asChild>
            <Link to="/teacher/create-course">
              <PlusCircle className="w-5 h-5 mr-2" />
              Creer un cours
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-primary mb-1">{courses.length}</div>
                  <div className="text-sm text-muted-foreground">Total cours</div>
                </div>
                <div className="p-3 bg-primary/10 rounded-lg">
                  <BookOpen className="w-8 h-8 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-blue-600 mb-1">0</div>
                  <div className="text-sm text-muted-foreground">Etudiants</div>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Users className="w-8 h-8 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-yellow-600 mb-1">-</div>
                  <div className="text-sm text-muted-foreground">Note moyenne</div>
                </div>
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <Star className="w-8 h-8 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-green-600 mb-1">
                    {courses.reduce((acc, c) => acc + c.lessons.length, 0)}
                  </div>
                  <div className="text-sm text-muted-foreground">Ressources</div>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <FileText className="w-8 h-8 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="active" className="w-full">
          <TabsList>
            <TabsTrigger value="active">Cours actifs ({activeCourses.length})</TabsTrigger>
            <TabsTrigger value="completed">Cours archives ({completedCourses.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-4 mt-6">
            {loading ? (
              <div>Chargement...</div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {activeCourses.map((course) => (
                  <CourseCard key={course._id} course={course} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed" className="space-y-4 mt-6">
            <div className="grid md:grid-cols-2 gap-6">
              {completedCourses.map((course) => (
                <CourseCard key={course._id} course={course} />
              ))}
            </div>
          </TabsContent>
        </Tabs>

        <Dialog open={isResourceDialogOpen} onOpenChange={setIsResourceDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Ajouter une ressource</DialogTitle>
              <DialogDescription>Ajoutez une nouvelle ressource pour vos etudiants</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="resource-title">Titre de la ressource</Label>
                <Input
                  id="resource-title"
                  value={resourceTitle}
                  onChange={(e) => setResourceTitle(e.target.value)}
                  placeholder="Ex: Guide React"
                />
              </div>
              <div>
                <Label htmlFor="resource-file">Fichier ou lien</Label>
                <Input
                  id="resource-file"
                  value={resourceFile}
                  onChange={(e) => setResourceFile(e.target.value)}
                  placeholder="URL ou nom du fichier"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsResourceDialogOpen(false)}>
                Annuler
              </Button>
              <Button onClick={handleAddResource}>Ajouter</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TeacherLayout>
  );
}

