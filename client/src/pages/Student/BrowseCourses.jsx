import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, BookOpen, X } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import CourseCard from '../../components/student/CourseCard';
import Loading from '../../components/common/Loading';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { courseService } from '../../services/courseService';
import { enrollmentService } from '../../services/enrollmentService';
import { useNotification } from '../../context/NotificationContext';
import './BrowseCourses.scss';

const BrowseCourses = () => {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrollingCourseId, setEnrollingCourseId] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [coursesResponse, enrollmentsResponse] = await Promise.all([
        courseService.getCourses(),
        enrollmentService.getMyEnrollments()
      ]);

      const coursesData = coursesResponse.data.courses || [];
      setCourses(coursesData);
      setEnrollments(enrollmentsResponse.data.enrollments || []);

      // Extract unique categories
      const uniqueCategories = [...new Set(coursesData.map(c => c.category).filter(Boolean))];
      setCategories(uniqueCategories);
    } catch (error) {
      console.error('Error fetching data:', error);
      showNotification('Failed to load courses', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (courseId) => {
    setEnrollingCourseId(courseId);
    try {
      await enrollmentService.enrollInCourse(courseId);
      showNotification('Successfully enrolled in course!', 'success');
      // Refresh enrollments
      const response = await enrollmentService.getMyEnrollments();
      setEnrollments(response.data.enrollments || []);
    } catch (error) {
      console.error('Error enrolling:', error);
      showNotification(error.response?.data?.message || 'Failed to enroll', 'error');
    } finally {
      setEnrollingCourseId(null);
    }
  };

  const handleContinue = (courseId) => {
    navigate(`/student/courses/${courseId}/learn`);
  };

  const getEnrollmentForCourse = (courseId) => {
    return enrollments.find(e => e.courseId._id === courseId || e.courseId === courseId);
  };

  const filteredCourses = courses.filter(course => {
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesTitle = course.title?.toLowerCase().includes(query);
      const matchesDescription = course.description?.toLowerCase().includes(query);
      const matchesCategory = course.category?.toLowerCase().includes(query);
      if (!matchesTitle && !matchesDescription && !matchesCategory) {
        return false;
      }
    }

    // Category filter
    if (selectedCategory && course.category !== selectedCategory) {
      return false;
    }

    // Difficulty filter
    if (selectedDifficulty && course.difficulty !== selectedDifficulty) {
      return false;
    }

    return true;
  });

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedDifficulty('');
  };

  const hasActiveFilters = searchQuery || selectedCategory || selectedDifficulty;

  if (loading) return <Loading fullScreen />;

  return (
    <DashboardLayout>
      <div className="browse-courses">
        <div className="browse-courses__header">
          <div className="header-text">
            <h1>Browse Courses</h1>
            <p>Discover new courses and expand your knowledge</p>
          </div>
        </div>

        <div className="browse-courses__filters">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button className="clear-btn" onClick={() => setSearchQuery('')}>
                <X size={16} />
              </button>
            )}
          </div>

          <div className="filter-group">
            <Filter size={18} />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
            >
              <option value="">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          {hasActiveFilters && (
            <Button variant="outline" size="small" onClick={clearFilters}>
              <X size={14} />
              Clear Filters
            </Button>
          )}
        </div>

        <div className="browse-courses__results">
          <p className="results-count">
            {filteredCourses.length} course{filteredCourses.length !== 1 ? 's' : ''} found
          </p>
        </div>

        {filteredCourses.length > 0 ? (
          <div className="browse-courses__grid">
            {filteredCourses.map(course => {
              const enrollment = getEnrollmentForCourse(course._id);
              return (
                <CourseCard
                  key={course._id}
                  course={course}
                  enrollment={enrollment}
                  onEnroll={handleEnroll}
                  onContinue={handleContinue}
                  isEnrolling={enrollingCourseId === course._id}
                />
              );
            })}
          </div>
        ) : (
          <Card className="empty-state">
            <BookOpen size={48} />
            <h3>No courses found</h3>
            <p>Try adjusting your search or filters</p>
            {hasActiveFilters && (
              <Button variant="outline" onClick={clearFilters}>
                Clear Filters
              </Button>
            )}
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default BrowseCourses;
