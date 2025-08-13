import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { 
  Row, 
  Col, 
  Card, 
  Button, 
  Statistic, 
  Timeline, 
  message, 
  Modal, 
  Input, 
  Typography,
  Tag,
  Space
} from 'antd';
import { 
  ClockCircleOutlined, 
  EnvironmentOutlined, 
  PlayCircleOutlined,
  PauseCircleOutlined,
  HistoryOutlined
} from '@ant-design/icons';
import { gql } from 'graphql-tag';
import { useApp } from '../context/AppContext';
import { getDistance } from 'geolib';
import AnalyticsChart from './AnalyticsChart';

const { Title, Text } = Typography;
const { TextArea } = Input;

const GET_WORKER_DATA = gql`
  query GetWorkerData {
    getCurrentUser {
      id
      name
      email
      role
    }
    getClockEventsForUser(userId: "") {
      id
      clockType
      timestamp
      lat
      lng
      note
    }
    getCurrentPerimeter {
      id
      lat
      lng
      radius
    }
    getUserAnalytics {
      id
      date
      totalHours
      clockIns
      clockOuts
      weeklyHours
      monthlyHours
    }
  }
`;

const CLOCK_IN = gql`
  mutation ClockIn($lat: Float, $lng: Float, $note: String) {
    clockIn(lat: $lat, lng: $lng, note: $note) {
      id
      clockType
      timestamp
      lat
      lng
      note
    }
  }
`;

const CLOCK_OUT = gql`
  mutation ClockOut($lat: Float, $lng: Float, $note: String) {
    clockOut(lat: $lat, lng: $lng, note: $note) {
      id
      clockType
      timestamp
      lat
      lng
      note
    }
  }
`;

export default function WorkerDashboard() {
  const { location, addNotification } = useApp();
  const [clockModalVisible, setClockModalVisible] = useState(false);
  const [clockAction, setClockAction] = useState(null);
  const [note, setNote] = useState('');
  const [isWithinPerimeter, setIsWithinPerimeter] = useState(null);

  const { data, loading, refetch } = useQuery(GET_WORKER_DATA, {
    pollInterval: 30000, // Poll every 30 seconds
  });

  const [clockIn, { loading: clockingIn }] = useMutation(CLOCK_IN, {
    onCompleted: () => {
      message.success('Clocked in successfully');
      setClockModalVisible(false);
      setNote('');
      refetch();
    },
    onError: (error) => {
      message.error(`Error clocking in: ${error.message}`);
    },
  });

  const [clockOut, { loading: clockingOut }] = useMutation(CLOCK_OUT, {
    onCompleted: () => {
      message.success('Clocked out successfully');
      setClockModalVisible(false);
      setNote('');
      refetch();
    },
    onError: (error) => {
      message.error(`Error clocking out: ${error.message}`);
    },
  });

  // Check if user is within perimeter
  useEffect(() => {
    if (location && data?.getCurrentPerimeter) {
      const perimeter = data.getCurrentPerimeter;
      const distance = getDistance(
        { latitude: location.lat, longitude: location.lng },
        { latitude: perimeter.lat, longitude: perimeter.lng }
      );
      
      const withinPerimeter = distance <= perimeter.radius;
      setIsWithinPerimeter(withinPerimeter);

      // Show notification when entering/leaving perimeter
      if (withinPerimeter && isWithinPerimeter === false) {
        addNotification({
          type: 'success',
          message: 'Entered work area',
          description: 'You are now within the work perimeter',
        });
      } else if (!withinPerimeter && isWithinPerimeter === true) {
        addNotification({
          type: 'warning',
          message: 'Left work area',
          description: 'You have left the work perimeter',
        });
      }
    }
  }, [location, data?.getCurrentPerimeter, isWithinPerimeter, addNotification]);

  // Determine if user is currently clocked in
  const clockEvents = data?.getClockEventsForUser || [];
  const lastEvent = clockEvents.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0];
  const isClockedIn = lastEvent?.clockType === 'IN';

  // Calculate today's hours
  const today = new Date().toDateString();
  const todayEvents = clockEvents.filter(
    event => new Date(event.timestamp).toDateString() === today
  );

  let todayHours = 0;
  for (let i = 0; i < todayEvents.length; i++) {
    const event = todayEvents[i];
    if (event.clockType === 'IN') {
      const nextEvent = todayEvents[i + 1];
      if (nextEvent && nextEvent.clockType === 'OUT') {
        const hours = (new Date(nextEvent.timestamp) - new Date(event.timestamp)) / (1000 * 60 * 60);
        todayHours += hours;
      } else if (event === lastEvent && isClockedIn) {
        // Currently clocked in, calculate partial hours
        const hours = (new Date() - new Date(event.timestamp)) / (1000 * 60 * 60);
        todayHours += hours;
      }
    }
  }

  const handleClockAction = (action) => {
    setClockAction(action);
    setClockModalVisible(true);
  };

  const handleConfirmClock = async () => {
    const variables = {
      lat: location?.lat,
      lng: location?.lng,
      note: note || undefined,
    };

    if (clockAction === 'IN') {
      await clockIn({ variables });
    } else {
      await clockOut({ variables });
    }
  };

  const getLocationStatus = () => {
    if (!location) return { status: 'unknown', text: 'Location unavailable' };
    if (isWithinPerimeter === null) return { status: 'unknown', text: 'Checking location...' };
    if (isWithinPerimeter) return { status: 'inside', text: 'Inside work area' };
    return { status: 'outside', text: 'Outside work area' };
  };

  const locationStatus = getLocationStatus();

  // Get recent analytics
  const analytics = data?.getUserAnalytics?.[0];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <Title level={2}>Worker Dashboard</Title>
        <Text type="secondary">Welcome back, {data?.getCurrentUser?.name || 'Worker'}!</Text>
      </div>

      {/* Clock In/Out Section */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} md={12}>
          <Card className="text-center">
            <div className="mb-4">
              <div className={`location-indicator location-${locationStatus.status} mb-2`}>
                <EnvironmentOutlined className="mr-1" />
                {locationStatus.text}
              </div>
              {location && (
                <Text type="secondary" className="text-xs">
                  {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                </Text>
              )}
            </div>

            <div className="mb-6">
              <Button
                type="primary"
                size="large"
                className={`clock-button ${isClockedIn ? 'clock-out-button' : 'clock-in-button'}`}
                icon={isClockedIn ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
                onClick={() => handleClockAction(isClockedIn ? 'OUT' : 'IN')}
                loading={clockingIn || clockingOut}
              >
                {isClockedIn ? 'Clock Out' : 'Clock In'}
              </Button>
            </div>

            {isClockedIn && lastEvent && (
              <div>
                <Text type="secondary">
                  Clocked in at {new Date(lastEvent.timestamp).toLocaleTimeString()}
                </Text>
              </div>
            )}
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card>
            <Row gutter={16}>
              <Col span={12}>
                <Statistic
                  title="Today's Hours"
                  value={todayHours}
                  precision={2}
                  suffix="hrs"
                  valueStyle={{ color: '#1890ff' }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="This Week"
                  value={analytics?.weeklyHours || 0}
                  precision={2}
                  suffix="hrs"
                  valueStyle={{ color: '#52c41a' }}
                />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* Analytics Chart */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24}>
          <Card title="Your Analytics">
            <AnalyticsChart userId={data?.getCurrentUser?.id} />
          </Card>
        </Col>
      </Row>

      {/* Recent Activity */}
      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card title="Recent Activity" extra={<HistoryOutlined />}>
            <Timeline>
              {clockEvents.slice(0, 10).map((event) => (
                <Timeline.Item
                  key={event.id}
                  color={event.clockType === 'IN' ? 'green' : 'red'}
                  dot={
                    event.clockType === 'IN' ? 
                    <PlayCircleOutlined style={{ fontSize: '16px' }} /> : 
                    <PauseCircleOutlined style={{ fontSize: '16px' }} />
                  }
                >
                  <div>
                    <Space>
                      <Tag color={event.clockType === 'IN' ? 'green' : 'red'}>
                        {event.clockType === 'IN' ? 'Clock In' : 'Clock Out'}
                      </Tag>
                      <Text>{new Date(event.timestamp).toLocaleString()}</Text>
                    </Space>
                    {event.note && (
                      <div className="mt-1">
                        <Text type="secondary" className="text-sm">
                          Note: {event.note}
                        </Text>
                      </div>
                    )}
                    {event.lat && event.lng && (
                      <div className="mt-1">
                        <Text type="secondary" className="text-xs">
                          Location: {event.lat.toFixed(4)}, {event.lng.toFixed(4)}
                        </Text>
                      </div>
                    )}
                  </div>
                </Timeline.Item>
              ))}
            </Timeline>
          </Card>
        </Col>
      </Row>

      {/* Clock Action Modal */}
      <Modal
        title={`Clock ${clockAction}`}
        open={clockModalVisible}
        onCancel={() => setClockModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setClockModalVisible(false)}>
            Cancel
          </Button>,
          <Button
            key="confirm"
            type="primary"
            loading={clockingIn || clockingOut}
            onClick={handleConfirmClock}
          >
            Confirm Clock {clockAction}
          </Button>,
        ]}
      >
        <div className="mb-4">
          <Text>
            Are you sure you want to clock {clockAction?.toLowerCase()}?
          </Text>
        </div>

        {location && (
          <div className="mb-4">
            <Text type="secondary">
              Location: {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
            </Text>
            <br />
            <span className={`location-indicator location-${locationStatus.status}`}>
              <EnvironmentOutlined className="mr-1" />
              {locationStatus.text}
            </span>
          </div>
        )}

        <div>
          <Text>Add a note (optional):</Text>
          <TextArea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Enter any additional notes..."
            className="mt-2"
          />
        </div>
      </Modal>
    </div>
  );
}