import { useEffect, useRef } from 'react';
import { useQuery } from '@apollo/client';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, BarElement } from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { gql } from 'graphql-tag';
import { Spin, Empty, Tabs } from 'antd';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const GET_ANALYTICS = gql`
  query GetAnalytics($userId: String, $startDate: String, $endDate: String) {
    getUserAnalytics(userId: $userId, startDate: $startDate, endDate: $endDate) {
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

export default function AnalyticsChart({ userId }) {
  const chartRef = useRef();

  // Get last 30 days
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 30);

  const { data, loading, error } = useQuery(GET_ANALYTICS, {
    variables: {
      userId,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    },
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spin size="large" />
      </div>
    );
  }

  if (error || !data?.getUserAnalytics?.length) {
    return (
      <div className="flex justify-center items-center h-64">
        <Empty description="No analytics data available" />
      </div>
    );
  }

  const analytics = data.getUserAnalytics.sort((a, b) => new Date(a.date) - new Date(b.date));

  const labels = analytics.map(item => new Date(item.date).toLocaleDateString());
  
  const hoursData = {
    labels,
    datasets: [
      {
        label: 'Daily Hours',
        data: analytics.map(item => item.totalHours),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.1,
      },
      {
        label: 'Weekly Hours',
        data: analytics.map(item => item.weeklyHours),
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        tension: 0.1,
      },
    ],
  };

  const clockEventsData = {
    labels,
    datasets: [
      {
        label: 'Clock Ins',
        data: analytics.map(item => item.clockIns),
        backgroundColor: 'rgba(54, 162, 235, 0.8)',
      },
      {
        label: 'Clock Outs',
        data: analytics.map(item => item.clockOuts),
        backgroundColor: 'rgba(255, 206, 86, 0.8)',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  const tabItems = [
    {
      key: 'hours',
      label: 'Hours Worked',
      children: (
        <div className="chart-container">
          <Line ref={chartRef} data={hoursData} options={options} />
        </div>
      ),
    },
    {
      key: 'events',
      label: 'Clock Events',
      children: (
        <div className="chart-container">
          <Bar data={clockEventsData} options={options} />
        </div>
      ),
    },
  ];

  return <Tabs items={tabItems} />;
}