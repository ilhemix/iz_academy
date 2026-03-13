import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { Search, Filter, Star, Users } from "lucide-react";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Badge } from "../components/ui/badge";
import { apiRequest } from "../lib/api";
import { toast } from "sonner";

interface CourseItem {
  _id: string;
  title: string;
  description: string;
  thumbnailUrl?: string;
  category: string;
  level: "beginner" | "intermediate" | "advanced";
  instructor?: { name: string };
  price: number;
  durationHours?: number;
}

interface CoursesResponse {
  data: CourseItem[];
}

const levelLabel: Record<CourseItem["level"], string> = {
  beginner: "Debutant",
  intermediate: "Intermediaire",
  advanced: "Avance"
};

const placeholderImage =
  "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80";

export function CoursesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [selectedInstructor, setSelectedInstructor] = useState("all");
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCourses = async () => {
      try {
        setLoading(true);
        const query = new URLSearchParams();
        if (searchTerm.trim()) query.set("search", searchTerm.trim());
        if (selectedCategory !== "all") query.set("category", selectedCategory);
        if (selectedLevel !== "all") query.set("level", selectedLevel);
        if (selectedInstructor !== "all") query.set("instructor", selectedInstructor);

        const suffix = query.toString() ? `?${query.toString()}` : "";
        const response = await apiRequest<CoursesResponse>(`/courses${suffix}`);
        setCourses(response.data || []);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Erreur de chargement des cours");
      } finally {
        setLoading(false);
      }
    };

    loadCourses();
  }, [searchTerm, selectedCategory, selectedLevel, selectedInstructor]);

  const categories = useMemo(
    () => ["all", ...new Set(courses.map((c) => c.category).filter(Boolean))],
    [courses]
  );
  const instructors = useMemo(
    () => ["all", ...new Set(courses.map((c) => c.instructor?.name).filter(Boolean) as string[])],
    [courses]
  );

  const filteredCourses =
    selectedInstructor === "all"
      ? courses
      : courses.filter((c) => c.instructor?.name === selectedInstructor);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <div className="bg-gradient-to-br from-primary via-primary to-[#1a1a2e] text-primary-foreground py-16 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl mb-4">Tous nos cours</h1>
          <p className="text-xl text-primary-foreground/90 max-w-2xl mx-auto">
            Decouvrez notre catalogue complet de formations
          </p>
        </div>
      </div>

      <div className="bg-white border-b border-border sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-4 lg:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Rechercher un cours..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Categorie" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat === "all" ? "Toutes les categories" : cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                <SelectTrigger>
                  <SelectValue placeholder="Niveau" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les niveaux</SelectItem>
                  <SelectItem value="beginner">Debutant</SelectItem>
                  <SelectItem value="intermediate">Intermediaire</SelectItem>
                  <SelectItem value="advanced">Avance</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-start-1">
              <Select value={selectedInstructor} onValueChange={setSelectedInstructor}>
                <SelectTrigger>
                  <SelectValue placeholder="Formateur" />
                </SelectTrigger>
                <SelectContent>
                  {instructors.map((instructor) => (
                    <SelectItem key={instructor} value={instructor}>
                      {instructor === "all" ? "Tous les formateurs" : instructor}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6 text-muted-foreground">
            {loading ? "Chargement..." : `${filteredCourses.length} cours trouves`}
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <Link
                key={course._id}
                to={`/course/${course._id}`}
                className="bg-card border border-border rounded-xl overflow-hidden hover:shadow-lg transition group"
              >
                <div className="aspect-video bg-muted overflow-hidden">
                  <img
                    src={course.thumbnailUrl || placeholderImage}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Badge variant="secondary">{course.category}</Badge>
                    <Badge variant="outline">{levelLabel[course.level]}</Badge>
                  </div>
                  <h3 className="mb-2 line-clamp-1">{course.title}</h3>
                  <p className="text-muted-foreground mb-4 line-clamp-2">{course.description}</p>
                  <div className="text-sm text-muted-foreground mb-3">
                    Par {course.instructor?.name || "Formateur"}
                  </div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span>4.8</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Users className="w-4 h-4" />
                      <span>-</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-border">
                    <span className="font-semibold text-lg">{course.price}EUR</span>
                    <span className="text-sm text-muted-foreground">
                      {(course.durationHours || 0).toFixed(0)}h
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {!loading && filteredCourses.length === 0 && (
            <div className="text-center py-12">
              <Filter className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl mb-2">Aucun cours trouve</h3>
              <p className="text-muted-foreground">Essayez de modifier vos filtres</p>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}

