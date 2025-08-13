import { withPageAuthRequired, useUser } from '@auth0/nextjs-auth0';
import { useState, useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { Layout, Typography, Spin } from 'antd';
import { gql } from 'graphql-tag';
import Head from 'next/head';
import NavBar from '../components/NavBar';
import AdminDashboard from '../components/AdminDashboard';
import WorkerDashboard from '../components/WorkerDashboard';
import { useApp } from '../context/AppContext';

const { Content } = Layout;
const { Title } = Typography;

const GET_CURRENT_USER = gql`
  query GetCurrentUser {
    getCurrentUser {
      id
      name
      email
      role
      createdAt
    }
  }
`;

function Dashboard() {
  const { user: auth0User, isLoading: auth0Loading } = useUser();
  const { dispatch } = useApp();
  const [userRole, setUserRole] = useState(null);

  const { data, loading, error } = useQuery(GET_CURRENT_USER, {
    skip: !auth0User,
    onCompleted: (data) => {
      if (data?.getCurrentUser) {
        setUserRole(data.getCurrentUser.role);
        dispatch({ type: 'SET_USER', payload: data.getCurrentUser });
      }
    },
  });

  if (auth0Loading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <Layout className="min-h-screen">
        <NavBar />
        <Content className="flex items-center justify-center">
          <div className="text-center">
            <Title level={3} type="danger">Error loading dashboard</Title>
            <p>{error.message}</p>
          </div>
        </Content>
      </Layout>
    );
  }

  return (
    <>
      <Head>
        <title>Dashboard - ClockApp</title>
      </Head>
      
      <Layout className="min-h-screen">
        <NavBar />
        <Content>
          {userRole === 'ADMIN' ? <AdminDashboard /> : <WorkerDashboard />}
        </Content>
      </Layout>
    </>
  );
}

export default withPageAuthRequired(Dashboard);