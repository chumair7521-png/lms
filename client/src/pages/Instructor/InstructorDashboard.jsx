import { useState, useEffect } from 'react';
import { BookOpen, CheckCircle, FileEdit } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import Loading from '../../components/common/Loading';
import { courseService } from '../../services/courseService';

const InstructorDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyCourses();
  }, []);

  const fetchMyCourses = async () => {
    try {
      const data = await courseService.getMyCourses();
      setCourses(data.data.courses);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading fullScreen />;

  return (
    <DashboardLayout>
      <div>
        <h1 style={{ marginBottom: '2rem' }}>Instructor Dashboard</h1>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1.5rem',
            marginBottom: '2rem'
          }}
        >
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <BookOpen size={20} color="#00C853" />
              <h3 style={{ color: '#404040', fontSize: '0.875rem', margin: 0 }}>My Courses</h3>
            </div>
            <p style={{ fontSize: '3rem', fontWeight: 'bold', color: '#00C853', margin: 0 }}>
              {courses.length}
            </p>
          </Card>

          <Card>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <CheckCircle size={20} color="#00C853" />
              <h3 style={{ color: '#404040', fontSize: '0.875rem', margin: 0 }}>Published</h3>
            </div>
            <p style={{ fontSize: '3rem', fontWeight: 'bold', color: '#00C853', margin: 0 }}>
              {courses.filter((c) => c.isPublished).length}
            </p>
          </Card>

          <Card>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <FileEdit size={20} color="#00C853" />
              <h3 style={{ color: '#404040', fontSize: '0.875rem', margin: 0 }}>Draft</h3>
            </div>
            <p style={{ fontSize: '3rem', fontWeight: 'bold', color: '#00C853', margin: 0 }}>
              {courses.filter((c) => !c.isPublished).length}
            </p>
          </Card>
        </div>

        <h2>My Courses</h2>
        {courses.length > 0 ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: '1.5rem',
              marginTop: '1rem'
            }}
          >
            {courses.map((course) => (
              <Card key={course._id} hover>
                <h3>{course.title}</h3>
                <p style={{ color: '#404040', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                  {course.description.substring(0, 100)}...
                </p>
                <div style={{ marginTop: '1rem', fontSize: '0.75rem' }}>
                  <span
                    style={{
                      padding: '0.25rem 0.5rem',
                      background: course.isPublished ? '#E8F5E9' : '#E0E0E0',
                      color: course.isPublished ? '#00A344' : '#404040',
                      borderRadius: '0.25rem'
                    }}
                  >
                    {course.isPublished ? 'Published' : 'Draft'}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <p style={{ textAlign: 'center', color: '#404040', padding: '3rem' }}>
              You haven't created any courses yet.
            </p>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default InstructorDashboard;
