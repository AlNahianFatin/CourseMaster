import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { getCourses } from "../../services/courses.api";
import CoursesFilters from "./CoursesFilters";
import CoursesGrid from "./CoursesGrid";
import CoursesPagination from "./CoursesPagination";

export default function CoursesSection() {
    const { user } = useSelector((state) => state.auth);
    const [courses, setCourses] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // query states
    const [page, setPage] = useState(1);
    const [limit] = useState(8);
    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("");
    const [category, setCategory] = useState("");
    const [tags, setTags] = useState("");

    // text actually sent to the API (search on submit, category/tags after a short pause)
    const [query, setQuery] = useState({ search: "", category: "", tags: "" });

    useEffect(() => {
        const timer = setTimeout(() => {
            setQuery((q) => {
                if (q.category === category && q.tags === tags) return q;
                setPage(1);
                return { ...q, category, tags };
            });
        }, 400);
        return () => clearTimeout(timer);
    }, [category, tags]);

    useEffect(() => {
        let ignore = false; // drop responses that arrive after a newer request
        const load = async () => {
            try {
                setLoading(true);
                setError(null);
                const res = await getCourses({
                    page,
                    limit,
                    sort: sort || undefined,
                    search: query.search || undefined,
                    category: query.category || undefined,
                    tags: query.tags || undefined,
                });
                if (ignore) return;
                setCourses(res.data.courses || []);
                setTotalPages(res.data.totalPages || 1);
            } catch {
                if (!ignore) setError("Failed to load courses");
            } finally {
                if (!ignore) setLoading(false);
            }
        };
        load();
        return () => { ignore = true; };
    }, [page, limit, sort, query]);

    const onSearchSubmit = (e) => {
        e.preventDefault();
        setPage(1);
        setQuery((q) => ({ ...q, search }));
    };

    const onSortChange = (value) => {
        setPage(1);
        setSort(value);
    };

    return (
        <div className="space-y-6">

            <CoursesFilters
                search={search} setSearch={setSearch}
                sort={sort} setSort={onSortChange}
                category={category} setCategory={setCategory}
                tags={tags} setTags={setTags}
                onSearchSubmit={onSearchSubmit}
            />

            {/* states */}
            {loading && (
                <div className="flex justify-center py-10">
                    <span className="loading loading-spinner loading-lg"></span>
                </div>
            )}

            {error && (
                <div className="alert alert-error">
                    <span>{error}</span>
                </div>
            )}

            {!loading && !error && courses.length === 0 && (
                <div className="rounded-xl border border-primary/20 bg-base-200 p-6 text-center">
                    <h3 className="text-lg font-semibold text-primary">
                        No courses found
                    </h3>
                    <p className="mt-1 text-base-content/70">
                        Try adjusting your search or filters.
                    </p>
                </div>
            )}


            {!loading && !error && courses.length > 0 && (
                <>
                    <CoursesGrid courses={courses} />
                    {user?.role === "admin" && (
                        <div className="flex justify-center pt-4">
                            <Link
                                to="/admin/courses"
                                className="btn btn-primary btn-wide"
                            >
                                Manage Courses
                            </Link>
                        </div>
                    )}
                </>
            )}

            <CoursesPagination
                page={page}
                totalPages={totalPages}
                setPage={setPage}
            />
        </div>
    );
}
