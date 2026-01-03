import { useState, useEffect } from 'react';
import { Users, Shield, GraduationCap, User, Plus, Edit2, Trash2, UserCog } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loading from '../../components/common/Loading';
import Modal from '../../components/common/Modal';
import AddUserForm from '../../components/forms/AddUserForm';
import { userService } from '../../services/userService';
import { useNotification } from '../../context/NotificationContext';
import './AdminUsers.scss';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const { showNotification } = useNotification();

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [activeTab, users]);

  const fetchUsers = async () => {
    try {
      const data = await userService.getUsers();
      setUsers(data.data.users);
    } catch (error) {
      console.error('Error fetching users:', error);
      showNotification('Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    if (activeTab === 'all') {
      setFilteredUsers(users);
    } else {
      setFilteredUsers(users.filter((u) => u.role === activeTab));
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      await userService.deleteUser(userId);
      showNotification('User deleted successfully', 'success');
      fetchUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      showNotification('Failed to delete user', 'error');
    }
  };

  const handleCreateUser = async (userData) => {
    setIsCreating(true);
    try {
      await userService.createUser(userData);
      showNotification('User created successfully', 'success');
      setIsModalOpen(false);
      fetchUsers();
    } catch (error) {
      console.error('Error creating user:', error);
      showNotification(error.response?.data?.message || 'Failed to create user', 'error');
    } finally {
      setIsCreating(false);
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin':
        return <Shield size={16} color="#00C853" />;
      case 'instructor':
        return <GraduationCap size={16} color="#00C853" />;
      case 'student':
        return <User size={16} color="#00C853" />;
      default:
        return <User size={16} color="#00C853" />;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return '#D32F2F';
      case 'instructor':
        return '#1976D2';
      case 'student':
        return '#00C853';
      default:
        return '#404040';
    }
  };

  const tabs = [
    { key: 'all', label: 'All Users', icon: Users, count: users.length },
    { key: 'admin', label: 'Admins', icon: Shield, count: users.filter((u) => u.role === 'admin').length },
    { key: 'instructor', label: 'Instructors', icon: GraduationCap, count: users.filter((u) => u.role === 'instructor').length },
    { key: 'student', label: 'Students', icon: User, count: users.filter((u) => u.role === 'student').length }
  ];

  if (loading) return <Loading fullScreen />;

  return (
    <DashboardLayout>
      <div className="admin-users">
        <div className="page-header">
          <div className="tabs-container">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  className={`tab-button ${activeTab === tab.key ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.key)}
                >
                  <Icon size={18} />
                  <span>{tab.label}</span>
                  <span className="tab-count">{tab.count}</span>
                </button>
              );
            })}
          </div>
          <Button variant="primary" onClick={() => setIsModalOpen(true)}>
            <Plus size={16} />
            <span>Add User</span>
          </Button>
        </div>

        <div className="users-grid">
          {filteredUsers.length > 0 ? (
            filteredUsers.map((user) => (
              <Card key={user._id} className="user-card">
                <div className="user-card-header">
                  <div className="user-avatar">
                    {user.firstName[0]}{user.lastName[0]}
                  </div>
                  <div className="user-info">
                    <h3>{user.firstName} {user.lastName}</h3>
                    <p className="user-email">{user.email}</p>
                  </div>
                </div>

                <div className="user-card-body">
                  <div className="user-role">
                    {getRoleIcon(user.role)}
                    <span style={{ color: getRoleColor(user.role), textTransform: 'capitalize' }}>
                      {user.role}
                    </span>
                  </div>
                  <div className="user-status">
                    <span className={`status-badge ${user.isActive ? 'active' : 'inactive'}`}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>

                <div className="user-card-footer">
                  <Button variant="outline" size="small">
                    <UserCog size={14} />
                    <span>Change Role</span>
                  </Button>
                  <div className="action-buttons">
                    <button className="icon-button edit">
                      <Edit2 size={16} />
                    </button>
                    <button className="icon-button delete" onClick={() => handleDeleteUser(user._id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <Card>
              <p className="empty-state">No users found in this category.</p>
            </Card>
          )}
        </div>

        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Add New User"
          size="medium"
        >
          <AddUserForm
            onSubmit={handleCreateUser}
            onCancel={() => setIsModalOpen(false)}
            loading={isCreating}
          />
        </Modal>
      </div>
    </DashboardLayout>
  );
};

export default AdminUsers;
