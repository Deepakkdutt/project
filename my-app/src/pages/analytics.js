import { withPageAuthRequired } from '@auth0/nextjs-auth0';
import { Layout, Typography, Card, Row, Col } from 'antd';
import Head from 'next/head';
import NavBar from '../components/NavBar';
import AnalyticsChart from '../components/AnalyticsChart';

const { Content } = Layout;
const { Title } = Typography;

function Analytics() {
  return (
    <>
      <Head>
        <title>Analytics - ClockApp</title>
      </Head>
      
      <Layout className="min-h-screen">
        <NavBar />
        <Content className="p-6">
          <div className="max-w-7xl mx-auto">
            <div className="mb-6">
              <Title level={2}>Analytics</Title>
            </div>

            <Row gutter={[16, 16]}>
              <Col xs={24}>
                <Card title="Time Tracking Analytics">
                  <AnalyticsChart />
                </Card>
              </Col>
            </Row>
          </div>
        </Content>
      </Layout>
    </>
  );
}

export default withPageAuthRequired(Analytics);