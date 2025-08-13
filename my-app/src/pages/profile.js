import { withPageAuthRequired, useUser } from '@auth0/nextjs-auth0';
import { Layout, Typography, Card, Avatar, Descriptions, Row, Col } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import Head from 'next/head';
import NavBar from '../components/NavBar';

const { Content } = Layout;
const { Title } = Typography;

function Profile() {
  const { user } = useUser();

  return (
    <>
      <Head>
        <title>Profile - ClockApp</title>
      </Head>
      
      <Layout className="min-h-screen">
        <NavBar />
        <Content className="p-6">
          <div className="max-w-4xl mx-auto">
            <div className="mb-6">
              <Title level={2}>Profile</Title>
            </div>

            <Row gutter={[16, 16]}>
              <Col xs={24} md={8}>
                <Card className="text-center">
                  <Avatar 
                    size={120} 
                    src={user?.picture} 
                    icon={<UserOutlined />}
                    className="mb-4"
                  />
                  <Title level={4}>{user?.name || 'User'}</Title>
                  <p className="text-gray-500">{user?.email}</p>
                </Card>
              </Col>

              <Col xs={24} md={16}>
                <Card title="Account Information">
                  <Descriptions column={1} bordered>
                    <Descriptions.Item label="Name">
                      {user?.name || 'Not provided'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Email">
                      {user?.email}
                    </Descriptions.Item>
                    <Descriptions.Item label="Email Verified">
                      {user?.email_verified ? 'Yes' : 'No'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Last Updated">
                      {user?.updated_at ? new Date(user.updated_at).toLocaleString() : 'Unknown'}
                    </Descriptions.Item>
                    <Descriptions.Item label="User ID">
                      {user?.sub}
                    </Descriptions.Item>
                  </Descriptions>
                </Card>
              </Col>
            </Row>
          </div>
        </Content>
      </Layout>
    </>
  );
}

export default withPageAuthRequired(Profile);