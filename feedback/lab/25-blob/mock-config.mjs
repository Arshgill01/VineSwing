export function getDevvitConfig() {
  return {
    use() {
      return {
        async GetConfig() {
          return {
            bucket: 'reddit-owned-bucket',
            region: 'us-east-1',
            pathPrefix: 'install-prefix',
            credentials: {
              accessKey: 'breaklab-access',
              secretKey: 'breaklab-secret',
              sessionToken: 'breaklab-token',
            },
          };
        },
      };
    },
  };
}
