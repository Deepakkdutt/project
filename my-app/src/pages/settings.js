import { withPageAuthRequired } from '@auth0/nextjs-auth0';
import { Layout, Typography, Card, Switch, Row, Col, Divider } from 'antd';
import { useState } from 'react';
import Head from 'next/head';
import NavBar from '../components/NavBar';

const { Content } = Layout;
const { Title, Text } = Typography;

function Settings() {
  const [notifications, setNotifications] = useState(true);
  const [locationTracking, setLocationTracking] = useState(true);
  const [autoClockIn, setAutoClockIn] = useState(false);

  return (
    <>
      <Head>
        <title>Settings - ClockApp</title>
      </Head>
      
      <Layout className="min-h-screen">
        <NavBar />
        <Content className="p-6">
          <div className="max-w-4xl mx-auto">
            <div className="mb-6">
              <Title level={2}>Settings</Title>
            </div>

            <Row gutter={[16, 16]}>
              <Col xs={24}>
                <Card title="Preferences">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <Text strong>Push Notifications</Text>
                        <br />
                        <Text type="secondary">
                          Receive notifications for clock reminders and location alerts
                        </Text>
                      </div>
                      <Switch 
                        checked={notifications} 
                        onChange={setNotifications}
                      />
                    </div>

                    <Divider />

                    <div className="flex justify-between items-center">
                      <div>
                        <Text strong>Location Tracking</Text>
                        <br />
                        <Text type="secondary">
                          Allow the app to track your location for automatic clock in/out
                        </Text>
                      </div>
                      <Switch 
                        checked={locationTracking} 
                        onChange={setLocationTracking}
                      />
                    </div>

                    <Divider />

                    <div className="flex justify-between items-center">
                      <div>
                        <Text strong>Auto Clock In/Out</Text>
                        <br />
                        <Text type="secondary">
                          Automatically clock in when entering work perimeter
                        </Text>
                      </div>
                      <Switch 
                        checked={autoClockIn} 
                        onChange={setAutoClockIn}
                      />
                    </div>
                  </div>
                </Card>
              </Col>

              <Col xs={24}>
                <Card title="About">
                  <div className="space-y-2">
                    <Text><strong>Version:</strong> 1.0.0</Text>
                    <br />
                    <Text><strong>Built with:</strong> Next.js, GraphQL, Prisma, Auth0</Text>
                    <br />
                    <Text><strong>Features:</strong> PWA, Offline Support, Location Tracking</Text>
                  </div>
                </Card>
              </Col>
            </Row>
          </div>
        </Content>
      </Layout>
    </>
  );
}

export default withPageAuthRequired(Settings);