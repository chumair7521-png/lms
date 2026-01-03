import { useState, useEffect } from 'react';
import { Users, BookOpen, Shield, GraduationCap, User, TrendingUp, Clock, CheckCircle, XCircle, Calendar, UserPlus, BookPlus } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import Loading from '../../components/common/Loading';
import { userService } from '../../services/userService';
import { courseService } from '../../services/courseService';
import './AdminDashboard.scss';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    courses: 0,
    admins: 0,
    instructors: 0,
    students: 0,
    publishedCourses: 0,
    draftCourses: 0
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentCourses, setRecentCourses] = useState([]);
  const [coursesByCategory, setCoursesByCategory] = useState({});
  const [coursesByDifficulty, setCoursesByDifficulty] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [usersData, coursesData] = await Promise.all([
        userService.getUsers(),
        courseService.getCourses()
      ]);

      const users = usersData.data.users;
      const courses = coursesData.data.courses;

      // Calculate stats
      setStats({
        users: users.length,
        courses: courses.length,
        admins: users.filter((u) => u.role === 'admin').length,
        instructors: users.filter((u) => u.role === 'instructor').length,
        students: users.filter((u) => u.role === 'student').length,
        publishedCourses: courses.filter((c) => c.isPublished).length,
        draftCourses: courses.filter((c) => !c.isPublished).length
      });

      // Recent users (last 5)
      setRecentUsers(users.slice(0, 5));

      // Recent courses (last 5)
      setRecentCourses(courses.slice(0, 5));

      // Group courses by category
      const categoryGroups = courses.reduce((acc, course) => {
        const category = course.category || 'General';
        acc[category] = (acc[category] || 0) + 1;
        return acc;
      }, {});
      setCoursesByCategory(categoryGroups);

      // Group courses by difficulty
      const difficultyGroups = courses.reduce((acc, course) => {
        const difficulty = course.difficulty || 'beginner';
        acc[difficulty] = (acc[difficulty] || 0) + 1;
        return acc;
      }, {});
      setCoursesByDifficulty(difficultyGroups);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (loading) return <Loading fullScreen />;

  return (
    <DashboardLayout>
      <div className="admin-dashboard">
        {/* Stats Grid */}
        <div className="stats-grid">
          <Card className="stat-card">
            <div className="stat-header">
              <Users size={20} color="#00C853" />
              <h3>Total Users</h3>
            </div>
            <p className="stat-number">{stats.users}</p>
            <div className="stat-footer">
              <TrendingUp size={14} />
              <span>Active platform users</span>
            </div>
          </Card>

          <Card className="stat-card">
            <div className="stat-header">
              <BookOpen size={20} color="#00C853" />
              <h3>Total Courses</h3>
            </div>
            <p className="stat-number">{stats.courses}</p>
            <div className="stat-footer">
              <CheckCircle size={14} />
              <span>{stats.publishedCourses} published</span>
            </div>
          </Card>

          <Card className="stat-card">
            <div className="stat-header">
              <Shield size={20} color="#00C853" />
              <h3>Admins</h3>
            </div>
            <p className="stat-number">{stats.admins}</p>
            <div className="stat-footer">
              <Users size={14} />
              <span>System administrators</span>
            </div>
          </Card>

          <Card className="stat-card">
            <div className="stat-header">
              <GraduationCap size={20} color="#00C853" />
              <h3>Instructors</h3>
            </div>
            <p className="stat-number">{stats.instructors}</p>
            <div className="stat-footer">
              <BookOpen size={14} />
              <span>Course creators</span>
            </div>
          </Card>

          <Card className="stat-card">
            <div className="stat-header">
              <User size={20} color="#00C853" />
              <h3>Students</h3>
            </div>
            <p className="stat-number">{stats.students}</p>
            <div className="stat-footer">
              <GraduationCap size={14} />
              <span>Enrolled learners</span>
            </div>
          </Card>

          <Card className="stat-card">
            <div className="stat-header">
              <XCircle size={20} color="#F57C00" />
              <h3>Draft Courses</h3>
            </div>
            <p className="stat-number" style={{ color: '#F57C00' }}>{stats.draftCourses}</p>
            <div className="stat-footer">
              <Clock size={14} />
              <span>Pending publication</span>
            </div>
          </Card>
        </div>

        {/* Two Column Layout */}
        <div className="dashboard-grid">
          {/* Recent Users */}
          <Card className="detail-card">
            <div className="card-header">
              <div className="header-left">
                <UserPlus size={20} color="#00C853" />
                <h2>Recent Users</h2>
              </div>
            </div>
            <div className="users-list">
              {recentUsers.length > 0 ? (
                recentUsers.map((user) => (
                  <div key={user._id} className="user-item">
                    <div className="user-avatar">
                      {user.firstName?.[0]}{user.lastName?.[0]}
                    </div>
                    <div className="user-info">
                      <p className="user-name">{user.firstName} {user.lastName}</p>
                      <p className="user-email">{user.email}</p>
                    </div>
                    <div className="user-meta">
                      <span className={`role-badge ${user.role}`}>{user.role}</span>
                      <span className="user-date">
                        <Calendar size={12} />
                        {formatDate(user.createdAt)}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="empty-state">No users yet</p>
              )}
            </div>
          </Card>

          {/* Recent Courses */}
          <Card className="detail-card">
            <div className="card-header">
              <div className="header-left">
                <BookPlus size={20} color="#00C853" />
                <h2>Recent Courses</h2>
              </div>
            </div>
            <div className="courses-list">
              {recentCourses.length > 0 ? (
                recentCourses.map((course) => (
                  <div key={course._id} className="course-item">
                    <div className="course-info">
                      <p className="course-title">{course.title}</p>
                      <p className="course-category">{course.category}</p>
                    </div>
                    <div className="course-meta">
                      <span className={`status-badge ${course.isPublished ? 'published' : 'draft'}`}>
                        {course.isPublished ? 'Published' : 'Draft'}
                      </span>
                      <span className={`difficulty-badge ${course.difficulty}`}>
                        {course.difficulty}
                      </span>
                      <span className="course-date">
                        <Calendar size={12} />
                        {formatDate(course.createdAt)}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="empty-state">No courses yet</p>
              )}
            </div>
          </Card>

          {/* Course Statistics */}
          <Card className="detail-card">
            <div className="card-header">
              <div className="header-left">
                <TrendingUp size={20} color="#00C853" />
                <h2>Course Statistics</h2>
              </div>
            </div>
            <div className="stats-section">
              <div className="stat-group">
                <h3>By Status</h3>
                <div className="stat-items">
                  <div className="stat-item">
                    <CheckCircle size={16} color="#00C853" />
                    <span>Published</span>
                    <strong>{stats.publishedCourses}</strong>
                  </div>
                  <div className="stat-item">
                    <XCircle size={16} color="#F57C00" />
                    <span>Draft</span>
                    <strong>{stats.draftCourses}</strong>
                  </div>
                </div>
              </div>

              <div className="stat-group">
                <h3>By Difficulty</h3>
                <div className="stat-items">
                  <div className="stat-item">
                    <div className="difficulty-dot beginner"></div>
                    <span>Beginner</span>
                    <strong>{coursesByDifficulty.beginner || 0}</strong>
                  </div>
                  <div className="stat-item">
                    <div className="difficulty-dot intermediate"></div>
                    <span>Intermediate</span>
                    <strong>{coursesByDifficulty.intermediate || 0}</strong>
                  </div>
                  <div className="stat-item">
                    <div className="difficulty-dot advanced"></div>
                    <span>Advanced</span>
                    <strong>{coursesByDifficulty.advanced || 0}</strong>
                  </div>
                </div>
              </div>

              <div className="stat-group">
                <h3>By Category</h3>
                <div className="stat-items">
                  {Object.entries(coursesByCategory).map(([category, count]) => (
                    <div key={category} className="stat-item">
                      <BookOpen size={16} color="#00C853" />
                      <span>{category}</span>
                      <strong>{count}</strong>
                    </div>
                  ))}
                  {Object.keys(coursesByCategory).length === 0 && (
                    <p className="empty-state">No categories yet</p>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* System Overview */}
          <Card className="detail-card">
            <div className="card-header">
              <div className="header-left">
                <Shield size={20} color="#00C853" />
                <h2>System Overview</h2>
              </div>
            </div>
            <div className="overview-section">
              <div className="overview-item">
                <div className="overview-label">
                  <Users size={16} />
                  <span>User Distribution</span>
                </div>
                <div className="overview-bars">
                  <div className="bar-item">
                    <span className="bar-label">Admins</span>
                    <div className="bar-container">
                      <div
                        className="bar-fill admin"
                        style={{ width: `${stats.users ? (stats.admins / stats.users) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <span className="bar-value">{stats.admins}</span>
                  </div>
                  <div className="bar-item">
                    <span className="bar-label">Instructors</span>
                    <div className="bar-container">
                      <div
                        className="bar-fill instructor"
                        style={{ width: `${stats.users ? (stats.instructors / stats.users) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <span className="bar-value">{stats.instructors}</span>
                  </div>
                  <div className="bar-item">
                    <span className="bar-label">Students</span>
                    <div className="bar-container">
                      <div
                        className="bar-fill student"
                        style={{ width: `${stats.users ? (stats.students / stats.users) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <span className="bar-value">{stats.students}</span>
                  </div>
                </div>
              </div>

              <div className="overview-item">
                <div className="overview-label">
                  <BookOpen size={16} />
                  <span>Course Status</span>
                </div>
                <div className="overview-bars">
                  <div className="bar-item">
                    <span className="bar-label">Published</span>
                    <div className="bar-container">
                      <div
                        className="bar-fill published"
                        style={{ width: `${stats.courses ? (stats.publishedCourses / stats.courses) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <span className="bar-value">{stats.publishedCourses}</span>
                  </div>
                  <div className="bar-item">
                    <span className="bar-label">Draft</span>
                    <div className="bar-container">
                      <div
                        className="bar-fill draft"
                        style={{ width: `${stats.courses ? (stats.draftCourses / stats.courses) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <span className="bar-value">{stats.draftCourses}</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
