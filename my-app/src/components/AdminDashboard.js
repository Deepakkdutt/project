import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { 
  Row, 
  Col, 
  Card, 
  Table, 
  Button, 
  Input, 
  Modal, 
  Form, 
  InputNumber, 
  message, 
  Statistic, 
  Tag, 
  Space,
  Popconfirm,
  Typography,
  Avatar,
  Badge,
  Tooltip,
  Progress
} from 'antd';
import { 
  UserOutlined, 
  EnvironmentOutlined, 
  ClockCircleOutlined,
  DeleteOutlined,
  PlusOutlined,
  SearchOutlined,
  TeamOutlined,
  DashboardOutlined,
  TrophyOutlined,
  RiseOutlined,
  DownloadOutlined,
  SettingOutlined
} from '@ant-design/icons';
import { gql } from 'graphql-tag';
import { useApp } from '../context/AppContext';
import AnalyticsChart from './AnalyticsChart';

const { Title, Text } = Typography;
const { Search } = Input;

const GET_ADMIN_DATA = gql`
  query GetAdminData($search: String, $limit: Int, $offset: Int) {
    getAllUsers(search: $search, limit: $limit, offset: $offset) {
      id
      name
      email
      role
      createdAt
    }
    getAllClockEvents(limit: 20) {
      id
      userId
      clockType
      timestamp
      lat
      lng
      user {
        name
        email
      }
    }
    getCurrentPerimeter {
      id
      lat
      lng
      radius
      createdAt
      creator {
        name
      }
    }
  }
`;

const CREATE_PERIMETER = gql`
  mutation CreatePerimeter($lat: Float!, $lng: Float!, $radius: Float!) {
    createPerimeter(lat: $lat, lng: $lng, radius: $radius) {
      id
      lat
      lng
      radius
      createdAt
    }
  }
`;

const REMOVE_USER = gql`
  mutation RemoveUser($userId: String!) {
    removeUser(userId: $userId)
  }
`;

export default function AdminDashboard() {
  const { location, addNotification } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [perimeterModalVisible, setPerimeterModalVisible] = useState(false);
  const [form] = Form.useForm();

  const { data, loading, refetch } = useQuery(GET_ADMIN_DATA, {
    variables: { search: searchTerm, limit: 50, offset: 0 },
    pollInterval: 30000, // Poll every 30 seconds
  });

  const [createPerimeter, { loading: creatingPerimeter }] = useMutation(CREATE_PERIMETER, {
    onCompleted: () => {
      message.success('Perimeter created successfully');
      setPerimeterModalVisible(false);
      form.resetFields();
      refetch();
    },
    onError: (error) => {
      message.error(`Error creating perimeter: ${error.message}`);
    },
  });

  const [removeUser, { loading: removingUser }] = useMutation(REMOVE_USER, {
    onCompleted: () => {
      message.success('User removed successfully');
      refetch();
    },
    onError: (error) => {
      message.error(`Error removing user: ${error.message}`);
    },
  });

  const handleCreatePerimeter = async (values) => {
    const { lat, lng, radius } = values;
    await createPerimeter({
      variables: { lat, lng, radius },
    });
  };

  const handleAutoDetectLocation = () => {
    if (location) {
      form.setFieldsValue({
        lat: location.lat,
        lng: location.lng,
      });
      addNotification({
        type: 'success',
        message: 'Location detected',
        description: `Lat: ${location.lat.toFixed(6)}, Lng: ${location.lng.toFixed(6)}`,
      });
    } else {
      message.warning('Location not available. Please enable location services.');
    }
  };

  const handleRemoveUser = async (userId) => {
    await removeUser({ variables: { userId } });
  };

  const userColumns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (name, record) => name || record.email,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role) => (
        <Tag color={role === 'ADMIN' ? 'red' : 'blue'}>
          {role}
        </Tag>
      ),
    },
    {
      title: 'Joined',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Popconfirm
          title="Are you sure you want to remove this user?"
          onConfirm={() => handleRemoveUser(record.id)}
          okText="Yes"
          cancelText="No"
        >
          <Button 
            type="text" 
            danger 
            icon={<DeleteOutlined />}
            loading={removingUser}
          >
            Remove
          </Button>
        </Popconfirm>
      ),
    },
  ];

  const clockEventColumns = [
    {
      title: 'Employee',
      dataIndex: ['user', 'name'],
      key: 'employee',
      render: (name, record) => name || record.user.email,
    },
    {
      title: 'Action',
      dataIndex: 'clockType',
      key: 'clockType',
      render: (type) => (
        <Tag color={type === 'IN' ? 'green' : 'red'}>
          {type === 'IN' ? 'Clock In' : 'Clock Out'}
        </Tag>
      ),
    },
    {
      title: 'Time',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (timestamp) => new Date(timestamp).toLocaleString(),
    },
    {
      title: 'Location',
      key: 'location',
      render: (_, record) => {
        if (record.lat && record.lng) {
          return (
            <span className="location-indicator location-inside">
              <EnvironmentOutlined className="mr-1" />
              {record.lat.toFixed(4)}, {record.lng.toFixed(4)}
            </span>
          );
        }
        return <span className="text-gray-400">No location</span>;
      },
    },
  ];

  // Calculate statistics
  const totalUsers = data?.getAllUsers?.length || 0;
  const clockedInUsers = data?.getAllClockEvents?.filter(
    (event, index, arr) => {
      const userEvents = arr.filter(e => e.userId === event.userId);
      const lastEvent = userEvents.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0];
      return lastEvent?.clockType === 'IN';
    }
  ).length || 0;

  const todayEvents = data?.getAllClockEvents?.filter(
    event => new Date(event.timestamp).toDateString() === new Date().toDateString()
  ).length || 0;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <Title level={2}>Admin Dashboard</Title>
      </div>

      {/* Statistics Cards */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Total Employees"
              value={totalUsers}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Currently Clocked In"
              value={clockedInUsers}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Today's Events"
              value={todayEvents}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Perimeter Management */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24}>
          <Card
            title="Work Perimeter"
            extra={
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setPerimeterModalVisible(true)}
              >
                Set Perimeter
              </Button>
            }
          >
            {data?.getCurrentPerimeter ? (
              <div>
                <p><strong>Location:</strong> {data.getCurrentPerimeter.lat.toFixed(6)}, {data.getCurrentPerimeter.lng.toFixed(6)}</p>
                <p><strong>Radius:</strong> {data.getCurrentPerimeter.radius} meters</p>
                <p><strong>Created by:</strong> {data.getCurrentPerimeter.creator.name}</p>
                <p><strong>Created:</strong> {new Date(data.getCurrentPerimeter.createdAt).toLocaleString()}</p>
              </div>
            ) : (
              <p className="text-gray-500">No perimeter set</p>
            )}
          </Card>
        </Col>
      </Row>

      {/* Analytics Chart */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24}>
          <Card title="Analytics Overview">
            <AnalyticsChart />
          </Card>
        </Col>
      </Row>

      {/* Employee Management */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24}>
          <Card
            title="Employee Management"
            extra={
              <Search
                placeholder="Search employees..."
                allowClear
                onSearch={setSearchTerm}
                style={{ width: 200 }}
              />
            }
          >
            <Table
              columns={userColumns}
              dataSource={data?.getAllUsers || []}
              rowKey="id"
              loading={loading}
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </Col>
      </Row>

      {/* Recent Clock Events */}
      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card title="Recent Clock Events">
            <Table
              columns={clockEventColumns}
              dataSource={data?.getAllClockEvents || []}
              rowKey="id"
              loading={loading}
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </Col>
      </Row>

      {/* Perimeter Modal */}
      <Modal
        title="Set Work Perimeter"
        open={perimeterModalVisible}
        onCancel={() => setPerimeterModalVisible(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreatePerimeter}
        >
          <Form.Item
            name="lat"
            label="Latitude"
            rules={[{ required: true, message: 'Please enter latitude' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="e.g., 40.7128"
              precision={6}
            />
          </Form.Item>

          <Form.Item
            name="lng"
            label="Longitude"
            rules={[{ required: true, message: 'Please enter longitude' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="e.g., -74.0060"
              precision={6}
            />
          </Form.Item>

          <Form.Item
            name="radius"
            label="Radius (meters)"
            rules={[{ required: true, message: 'Please enter radius' }]}
            initialValue={100}
          >
            <InputNumber
              style={{ width: '100%' }}
              min={10}
              max={10000}
              placeholder="e.g., 100"
            />
          </Form.Item>

          <div className="mb-4">
            <Button
              type="dashed"
              icon={<EnvironmentOutlined />}
              onClick={handleAutoDetectLocation}
              block
            >
              Auto-detect Current Location
            </Button>
          </div>

          <Space className="w-full justify-end">
            <Button onClick={() => setPerimeterModalVisible(false)}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={creatingPerimeter}
            >
              Create Perimeter
            </Button>
          </Space>
        </Form>
      </Modal>
    </div>
  );
}