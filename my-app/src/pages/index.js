import { useUser } from '@auth0/nextjs-auth0';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { Button, Typography, Card, Row, Col, Space } from 'antd';
import { 
  ClockCircleOutlined, 
  BarChartOutlined, 
  EnvironmentOutlined,
  RocketOutlined,
  ShieldCheckOutlined,
  MobileOutlined,
  TeamOutlined,
  TrophyOutlined,
  PlayCircleOutlined
} from '@ant-design/icons';
import Head from 'next/head';

const { Title, Paragraph } = Typography;

export default function Home() {
  const { user, isLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
        <div className="relative">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <ClockCircleOutlined className="text-2xl text-white animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (user) {
    return null; // Will redirect to dashboard
  }

  return (
    <>
      <Head>
        <title>ClockApp - Modern Employee Time Tracking</title>
        <meta name="description" content="Transform your workforce management with AI-powered location tracking, real-time analytics, and seamless mobile experience" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
        {/* Navigation */}
        <nav className="relative z-10 bg-white/10 backdrop-blur-md border-b border-white/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                  <ClockCircleOutlined className="text-lg text-white" />
                </div>
                <Title level={3} className="m-0 text-white font-bold">ClockApp</Title>
              </div>
              <Space>
                <Button 
                  type="text" 
                  className="text-white hover:bg-white/10 border-0"
                >
                  Features
                </Button>
                <Button 
                  type="text" 
                  className="text-white hover:bg-white/10 border-0"
                >
                  Pricing
                </Button>
                <Button 
                  type="primary" 
                  href="/api/auth/login"
                  className="bg-white text-indigo-900 border-0 hover:bg-gray-100 font-semibold"
                >
                  Sign In
                </Button>
              </Space>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 bg-black/20"></div>
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}></div>
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
            <div className="text-center">
              <div className="mb-8">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full mb-6 shadow-2xl animate-pulse">
                  <ClockCircleOutlined className="text-3xl text-white" />
                </div>
              </div>
              <Title level={1} className="text-6xl font-bold text-white mb-6 leading-tight">
                Modern Time
                <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent"> Tracking</span>
              </Title>
              <Paragraph className="text-xl text-gray-200 mb-10 max-w-3xl mx-auto leading-relaxed">
                Transform your workforce management with AI-powered location tracking, 
                real-time analytics, and seamless mobile experience. Built for the modern workplace.
              </Paragraph>
              <Space size="large" className="flex-wrap justify-center">
                <Button 
                  type="primary" 
                  size="large" 
                  href="/api/auth/login"
                  className="px-10 py-6 h-auto text-lg font-semibold bg-gradient-to-r from-blue-500 to-purple-600 border-0 hover:from-blue-600 hover:to-purple-700 shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300"
                  icon={<RocketOutlined />}
                >
                  Get Started Free
                </Button>
                <Button 
                  size="large" 
                  className="px-10 py-6 h-auto text-lg font-semibold bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm"
                  icon={<PlayCircleOutlined />}
                >
                  Watch Demo
                </Button>
              </Space>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="relative bg-white py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <Title level={2} className="text-4xl font-bold text-gray-800 mb-4">
                Powerful Features
              </Title>
              <Paragraph className="text-xl text-gray-600 max-w-2xl mx-auto">
                Everything you need to manage your workforce efficiently and effectively
              </Paragraph>
            </div>

            <Row gutter={[32, 32]} className="mb-16">
              <Col xs={24} md={8}>
                <Card className="text-center h-full border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:transform hover:scale-105 bg-gradient-to-br from-blue-50 to-indigo-50 overflow-hidden">
                  <div className="relative">
                    <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                      <ClockCircleOutlined className="text-2xl text-white" />
                    </div>
                    <Title level={3} className="text-gray-800 mb-4">Smart Clock In/Out</Title>
                    <Paragraph className="text-gray-600 leading-relaxed">
                      Intelligent location detection with manual override options. 
                      AI-powered accuracy ensures perfect attendance tracking.
                    </Paragraph>
                  </div>
                </Card>
              </Col>
              <Col xs={24} md={8}>
                <Card className="text-center h-full border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:transform hover:scale-105 bg-gradient-to-br from-green-50 to-emerald-50 overflow-hidden">
                  <div className="relative">
                    <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                      <EnvironmentOutlined className="text-2xl text-white" />
                    </div>
                    <Title level={3} className="text-gray-800 mb-4">Smart Geofencing</Title>
                    <Paragraph className="text-gray-600 leading-relaxed">
                      Advanced perimeter controls with instant notifications. 
                      Know exactly when your team arrives and leaves work areas.
                    </Paragraph>
                  </div>
                </Card>
              </Col>
              <Col xs={24} md={8}>
                <Card className="text-center h-full border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:transform hover:scale-105 bg-gradient-to-br from-purple-50 to-pink-50 overflow-hidden">
                  <div className="relative">
                    <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                      <BarChartOutlined className="text-2xl text-white" />
                    </div>
                    <Title level={3} className="text-gray-800 mb-4">Real-time Analytics</Title>
                    <Paragraph className="text-gray-600 leading-relaxed">
                      Beautiful dashboards with actionable insights. 
                      Track productivity, patterns, and performance metrics effortlessly.
                    </Paragraph>
                  </div>
                </Card>
              </Col>
            </Row>

            {/* Additional Features */}
            <Row gutter={[32, 32]}>
              <Col xs={24} md={8}>
                <Card className="text-center h-full border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:transform hover:scale-105 bg-gradient-to-br from-orange-50 to-red-50 overflow-hidden">
                  <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <MobileOutlined className="text-2xl text-white" />
                  </div>
                  <Title level={3} className="text-gray-800 mb-4">Mobile First</Title>
                  <Paragraph className="text-gray-600 leading-relaxed">
                    PWA technology for native app experience. 
                    Works offline and installs on any device seamlessly.
                  </Paragraph>
                </Card>
              </Col>
              <Col xs={24} md={8}>
                <Card className="text-center h-full border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:transform hover:scale-105 bg-gradient-to-br from-teal-50 to-cyan-50 overflow-hidden">
                  <div className="w-16 h-16 bg-gradient-to-r from-teal-500 to-cyan-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <ShieldCheckOutlined className="text-2xl text-white" />
                  </div>
                  <Title level={3} className="text-gray-800 mb-4">Enterprise Security</Title>
                  <Paragraph className="text-gray-600 leading-relaxed">
                    Bank-level security with Auth0 integration. 
                    Role-based access and data encryption keep everything safe.
                  </Paragraph>
                </Card>
              </Col>
              <Col xs={24} md={8}>
                <Card className="text-center h-full border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:transform hover:scale-105 bg-gradient-to-br from-violet-50 to-purple-50 overflow-hidden">
                  <div className="w-16 h-16 bg-gradient-to-r from-violet-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <TrophyOutlined className="text-2xl text-white" />
                  </div>
                  <Title level={3} className="text-gray-800 mb-4">Performance Insights</Title>
                  <Paragraph className="text-gray-600 leading-relaxed">
                    Advanced analytics and reporting tools. 
                    Make data-driven decisions to optimize your workforce.
                  </Paragraph>
                </Card>
              </Col>
            </Row>
          </div>
        </div>

        {/* Benefits Section */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-3xl shadow-2xl p-12">
              <Title level={2} className="text-center text-4xl font-bold text-gray-800 mb-12">
                Why Choose ClockApp?
              </Title>
              <Row gutter={[64, 48]}>
                <Col xs={24} md={12}>
                  <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <TeamOutlined className="text-2xl text-white" />
                    </div>
                    <Title level={3} className="text-gray-800 mb-6">For Employees</Title>
                  </div>
                  <div className="space-y-4">
                    {[
                      'Intuitive mobile-first interface',
                      'Automatic location detection',
                      'Personal productivity insights',
                      'Offline capability & sync',
                      'Real-time notifications'
                    ].map((item, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"></div>
                        <span className="text-gray-700 font-medium">{item}</span>
                      </div>
                    ))}
                  </div>
                </Col>
                <Col xs={24} md={12}>
                  <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <BarChartOutlined className="text-2xl text-white" />
                    </div>
                    <Title level={3} className="text-gray-800 mb-6">For Managers</Title>
                  </div>
                  <div className="space-y-4">
                    {[
                      'Real-time employee dashboard',
                      'Advanced analytics & reports',
                      'Geofencing & location controls',
                      'Export & integration capabilities',
                      'Team performance metrics'
                    ].map((item, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-gradient-to-r from-green-500 to-teal-600 rounded-full"></div>
                        <span className="text-gray-700 font-medium">{item}</span>
                      </div>
                    ))}
                  </div>
                </Col>
              </Row>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-pink-900 py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Title level={2} className="text-4xl font-bold text-white mb-6">
              Ready to Transform Your Workforce?
            </Title>
            <Paragraph className="text-xl text-gray-200 mb-10 max-w-2xl mx-auto">
              Join thousands of companies already using ClockApp to streamline their time tracking and boost productivity.
            </Paragraph>
            <Button 
              type="primary" 
              size="large" 
              href="/api/auth/login"
              className="px-12 py-6 h-auto text-lg font-semibold bg-white text-indigo-900 border-0 hover:bg-gray-100 shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300"
              icon={<RocketOutlined />}
            >
              Start Your Free Trial
            </Button>
          </div>
        </div>

        {/* Footer */}
        <footer className="bg-gray-900 text-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full mb-4">
                <ClockCircleOutlined className="text-xl text-white" />
              </div>
              <Paragraph className="text-gray-400 mb-4">
                © 2024 ClockApp. Built with Next.js, GraphQL, and modern web technologies.
              </Paragraph>
              <Paragraph className="text-gray-500 text-sm">
                Empowering teams worldwide with intelligent time tracking solutions.
              </Paragraph>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}