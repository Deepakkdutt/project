import { ApolloServer } from '@apollo/server';
import { gql } from 'graphql-tag';
import { prisma } from '../../lib/prisma';
import { getDistance } from 'geolib';

const typeDefs = gql`
  type User {
    id: ID!
    name: String
    email: String!
    role: Role!
    createdAt: String!
    clockEvents: [ClockEvent!]!
    analytics: [Analytics!]!
  }

  type Perimeter {
    id: ID!
    lat: Float!
    lng: Float!
    radius: Float!
    createdBy: String!
    createdAt: String!
    creator: User!
  }

  type ClockEvent {
    id: ID!
    userId: String!
    clockType: ClockType!
    lat: Float
    lng: Float
    note: String
    timestamp: String!
    user: User!
  }

  type Analytics {
    id: ID!
    userId: String!
    date: String!
    totalHours: Float!
    clockIns: Int!
    clockOuts: Int!
    weeklyHours: Float!
    monthlyHours: Float!
    user: User!
  }

  enum Role {
    ADMIN
    WORKER
  }

  enum ClockType {
    IN
    OUT
  }

  type Query {
    hello: String!
    getAllClockEvents(limit: Int, offset: Int): [ClockEvent!]!
    getUserAnalytics(userId: String, startDate: String, endDate: String): [Analytics!]!
    getAllUsers(search: String, limit: Int, offset: Int): [User!]!
    getCurrentPerimeter: Perimeter
    getCurrentUser: User
    getClockEventsForUser(userId: String!): [ClockEvent!]!
  }

  type Mutation {
    createPerimeter(lat: Float!, lng: Float!, radius: Float!): Perimeter!
    removeUser(userId: String!): Boolean!
    clockIn(lat: Float, lng: Float, note: String): ClockEvent!
    clockOut(lat: Float, lng: Float, note: String): ClockEvent!
    updateUserRole(userId: String!, role: Role!): User!
  }
`;

const resolvers = {
  Query: {
    hello: () => 'Hello from GraphQL API!',
    
    getAllClockEvents: async (_, { limit = 50, offset = 0 }, { user }) => {
      if (!user) throw new Error('Not authenticated');
      
      const where = user.role === 'ADMIN' ? {} : { userId: user.sub };
      
      return await prisma.clockEvent.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { timestamp: 'desc' },
        include: { user: true },
      });
    },

    getUserAnalytics: async (_, { userId, startDate, endDate }, { user }) => {
      if (!user) throw new Error('Not authenticated');
      
      const targetUserId = userId || user.sub;
      if (user.role !== 'ADMIN' && targetUserId !== user.sub) {
        throw new Error('Not authorized');
      }

      const where = {
        userId: targetUserId,
        ...(startDate && endDate && {
          date: {
            gte: new Date(startDate),
            lte: new Date(endDate),
          },
        }),
      };

      return await prisma.analytics.findMany({
        where,
        orderBy: { date: 'desc' },
        include: { user: true },
      });
    },

    getAllUsers: async (_, { search, limit = 50, offset = 0 }, { user }) => {
      if (!user || user.role !== 'ADMIN') {
        throw new Error('Not authorized');
      }

      const where = search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {};

      return await prisma.user.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { createdAt: 'desc' },
      });
    },

    getCurrentPerimeter: async (_, __, { user }) => {
      if (!user) throw new Error('Not authenticated');

      return await prisma.perimeter.findFirst({
        orderBy: { createdAt: 'desc' },
        include: { creator: true },
      });
    },

    getCurrentUser: async (_, __, { user }) => {
      if (!user) throw new Error('Not authenticated');

      return await prisma.user.findUnique({
        where: { email: user.email },
        include: { clockEvents: true, analytics: true },
      });
    },

    getClockEventsForUser: async (_, { userId }, { user }) => {
      if (!user) throw new Error('Not authenticated');
      
      if (user.role !== 'ADMIN' && userId !== user.sub) {
        throw new Error('Not authorized');
      }

      return await prisma.clockEvent.findMany({
        where: { userId },
        orderBy: { timestamp: 'desc' },
        include: { user: true },
      });
    },
  },

  Mutation: {
    createPerimeter: async (_, { lat, lng, radius }, { user }) => {
      if (!user || user.role !== 'ADMIN') {
        throw new Error('Not authorized');
      }

      const dbUser = await prisma.user.findUnique({
        where: { email: user.email },
      });

      if (!dbUser) throw new Error('User not found');

      return await prisma.perimeter.create({
        data: {
          lat,
          lng,
          radius,
          createdBy: dbUser.id,
        },
        include: { creator: true },
      });
    },

    removeUser: async (_, { userId }, { user }) => {
      if (!user || user.role !== 'ADMIN') {
        throw new Error('Not authorized');
      }

      await prisma.user.delete({
        where: { id: userId },
      });

      return true;
    },

    clockIn: async (_, { lat, lng, note }, { user }) => {
      if (!user) throw new Error('Not authenticated');

      const dbUser = await prisma.user.findUnique({
        where: { email: user.email },
      });

      if (!dbUser) throw new Error('User not found');

      // Check if user is already clocked in
      const lastEvent = await prisma.clockEvent.findFirst({
        where: { userId: dbUser.id },
        orderBy: { timestamp: 'desc' },
      });

      if (lastEvent && lastEvent.clockType === 'IN') {
        throw new Error('Already clocked in');
      }

      // Validate location if perimeter exists
      if (lat && lng) {
        const perimeter = await prisma.perimeter.findFirst({
          orderBy: { createdAt: 'desc' },
        });

        if (perimeter) {
          const distance = getDistance(
            { latitude: lat, longitude: lng },
            { latitude: perimeter.lat, longitude: perimeter.lng }
          );

          if (distance > perimeter.radius) {
            throw new Error('Outside of work perimeter');
          }
        }
      }

      const clockEvent = await prisma.clockEvent.create({
        data: {
          userId: dbUser.id,
          clockType: 'IN',
          lat,
          lng,
          note,
        },
        include: { user: true },
      });

      // Update analytics
      await updateAnalytics(dbUser.id);

      return clockEvent;
    },

    clockOut: async (_, { lat, lng, note }, { user }) => {
      if (!user) throw new Error('Not authenticated');

      const dbUser = await prisma.user.findUnique({
        where: { email: user.email },
      });

      if (!dbUser) throw new Error('User not found');

      // Check if user is clocked in
      const lastEvent = await prisma.clockEvent.findFirst({
        where: { userId: dbUser.id },
        orderBy: { timestamp: 'desc' },
      });

      if (!lastEvent || lastEvent.clockType === 'OUT') {
        throw new Error('Not clocked in');
      }

      const clockEvent = await prisma.clockEvent.create({
        data: {
          userId: dbUser.id,
          clockType: 'OUT',
          lat,
          lng,
          note,
        },
        include: { user: true },
      });

      // Update analytics
      await updateAnalytics(dbUser.id);

      return clockEvent;
    },

    updateUserRole: async (_, { userId, role }, { user }) => {
      if (!user || user.role !== 'ADMIN') {
        throw new Error('Not authorized');
      }

      return await prisma.user.update({
        where: { id: userId },
        data: { role },
      });
    },
  },
};

async function updateAnalytics(userId) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const events = await prisma.clockEvent.findMany({
    where: {
      userId,
      timestamp: {
        gte: today,
      },
    },
    orderBy: { timestamp: 'asc' },
  });

  let totalHours = 0;
  let clockIns = 0;
  let clockOuts = 0;

  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    if (event.clockType === 'IN') {
      clockIns++;
      const nextEvent = events[i + 1];
      if (nextEvent && nextEvent.clockType === 'OUT') {
        const hours = (nextEvent.timestamp - event.timestamp) / (1000 * 60 * 60);
        totalHours += hours;
      }
    } else {
      clockOuts++;
    }
  }

  // Calculate weekly and monthly hours
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay());
  
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  const weeklyEvents = await prisma.clockEvent.findMany({
    where: {
      userId,
      timestamp: { gte: weekStart },
    },
    orderBy: { timestamp: 'asc' },
  });

  const monthlyEvents = await prisma.clockEvent.findMany({
    where: {
      userId,
      timestamp: { gte: monthStart },
    },
    orderBy: { timestamp: 'asc' },
  });

  let weeklyHours = 0;
  let monthlyHours = 0;

  // Calculate weekly hours
  for (let i = 0; i < weeklyEvents.length; i++) {
    const event = weeklyEvents[i];
    if (event.clockType === 'IN') {
      const nextEvent = weeklyEvents[i + 1];
      if (nextEvent && nextEvent.clockType === 'OUT') {
        const hours = (nextEvent.timestamp - event.timestamp) / (1000 * 60 * 60);
        weeklyHours += hours;
      }
    }
  }

  // Calculate monthly hours
  for (let i = 0; i < monthlyEvents.length; i++) {
    const event = monthlyEvents[i];
    if (event.clockType === 'IN') {
      const nextEvent = monthlyEvents[i + 1];
      if (nextEvent && nextEvent.clockType === 'OUT') {
        const hours = (nextEvent.timestamp - event.timestamp) / (1000 * 60 * 60);
        monthlyHours += hours;
      }
    }
  }

  await prisma.analytics.upsert({
    where: {
      userId_date: {
        userId,
        date: today,
      },
    },
    update: {
      totalHours,
      clockIns,
      clockOuts,
      weeklyHours,
      monthlyHours,
    },
    create: {
      userId,
      date: today,
      totalHours,
      clockIns,
      clockOuts,
      weeklyHours,
      monthlyHours,
    },
  });
}

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

let serverStarted = false;

export default async function handler(req, res) {
  if (!serverStarted) {
    await server.start();
    serverStarted = true;
  }

  if (req.method === 'POST') {
    try {
      const { query, variables } = req.body;
      const result = await server.executeOperation({
        query,
        variables,
      }, {
        contextValue: {
          user: null, // Simplified for now
        },
      });

      res.status(200).json(result);
    } catch (error) {
      console.error('GraphQL Error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  } else if (req.method === 'GET') {
    // GraphQL Playground or introspection
    res.status(200).json({
      message: 'GraphQL API is running',
      endpoint: '/api/graphql',
    });
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}