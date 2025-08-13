import { Auth0Provider } from '@auth0/nextjs-auth0';
import { ApolloProvider } from '@apollo/client';
import { ConfigProvider } from 'antd';
import client from '../lib/apollo-client';
import { AppProvider } from '../context/AppContext';
import '../styles/globals.css';

const theme = {
  token: {
    colorPrimary: '#1890ff',
    borderRadius: 8,
  },
};

export default function App({ Component, pageProps }) {
  return (
    <Auth0Provider>
      <ApolloProvider client={client}>
        <ConfigProvider theme={theme}>
          <AppProvider>
            <Component {...pageProps} />
          </AppProvider>
        </ConfigProvider>
      </ApolloProvider>
    </Auth0Provider>
  );
}