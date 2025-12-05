const CURL = 'curl';

const URL = 'https://localhost:1234/auth';
const COOKIE_JAR = 'cookie-jar';

export default [
  { comment: `
      # Assume server started earlier with two users preloaded using command:
      # ./index.mjs config.mjs users/root.json users/user0.json 
    `,
  },
  
  { comment: `# clear cookie-jar file`,
    command: 'rm',
    args: [ '-f', COOKIE_JAR ],
    fakeJson: false,
  },

  { comment: `
      # login as regular user user0
      #
      # curl options:
      #  -s:  silent, avoids progress indicators
      #  -k:  accept self-signed certificates
      #  -D /dev/stderr: print response headers on stderr
      #  -H HEADER: send HTTP request header HEADER
      #  -d @FILE: send HTTP request body from FILE (induces POST method)
      #  -b COOKIE_JAR: send applicable cookies from COOKIE_JAR
      #  -c COOKIE_JAR: write response cookies to jar
    `,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ '-X', 'POST', '-H', 'Content-Type: application/json',
	'-d', '@users/user0-login.json', ],
      [ `${URL}/login` ],
    ],
    setEnv: { userId: 'result/userId' },
  },

  { comment: `# show contents of cookie-jar file`,
    command: 'cat',
    args: [ COOKIE_JAR ],
    fakeJson: false,
  },

  { comment: `# logout user`,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ '-X', 'POST', `${URL}/$[userId]/logout` ],
    ],
  },

  { comment: `# show contents of cookie-jar file`,
    command: 'cat',
    args: [ COOKIE_JAR ],
    fakeJson: false,
  },

  { comment: `# login as admin user root`,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ '-X', 'POST', '-H', 'Content-Type: application/json',
	'-d', '@users/root-login.json', ],
      [ `${URL}/login` ],
    ],
  },

  { comment: `# show contents of cookie-jar file`,
    command: 'cat',
    args: [ COOKIE_JAR ],
    fakeJson: false,
  },

  { comment: `# get user $[userId]`,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ `${URL}/$[userId]` ],
    ],
  },
  
  { comment: `# note expiry time changed in ${COOKIE_JAR} file`,
    command: 'cat',
    args: [ COOKIE_JAR ],
    fakeJson: false,
  },

  { comment: `access invalid user $[userId]x`,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ `${URL}/$[userId]x` ],
    ],
  },
  
  { comment: `# logout current root user $[userId]`,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ '-X', 'POST', `${URL}/$[userId]/logout` ],
    ],
  },

  { comment: `# cookie in ${COOKIE_JAR} has been deleted`,
    command: 'cat',
    args: [ COOKIE_JAR ],
    fakeJson: false,
  },

  { comment: `# cannot access user $[userId] without being logged in`,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ `${URL}/$[userId]` ],
    ],
  },
  
  { comment: `# create regular user user1; no login is required`,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ '-X', 'POST', '-H', 'Content-Type: application/json',
	'-d', '@users/user1.json', ],
      [ URL ],
    ],
    setEnv: { userId: 'result/userId' },
  },

  { comment: `# new cookie in ${COOKIE_JAR}`,
    command: 'cat',
    args: [ COOKIE_JAR ],
    fakeJson: false,
  },
  
  { comment: `# access user by userId $[userId]`,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ `${URL}/$[userId]` ],
    ],
  },
  
  { comment: `# delete user by userId $[userId]`,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ '-X',  'DELETE', `${URL}/$[userId]` ],
    ],
  },
  
  { comment: `# attempt access to user by userId $[userId] after deleting it`,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ `${URL}/$[userId]` ],
    ],
  },

  { comment: `# create regular user user2`,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ '-X', 'POST', '-H', 'Content-Type: application/json',
	'-d', '@users/user2.json', ],
      [ URL ],
    ],
    setEnv: { user2UserId: 'result/userId' },
  },

  { comment: `# logout current user user2 $[user2UserId]`,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ '-X', 'POST', `${URL}/$[user2UserId]/logout` ],
    ],
  },

  { comment: `
      # We are currently logged out.
      # In addition to initial users root and user0, we have created 
      # user2 (user1 was created, but deleted).
    `,
  },

  { comment: `# login as admin user admin1, but it does not exist`,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ '-X', 'POST', '-H', 'Content-Type: application/json',
	'-d', '@users/admin1-login.json', ],
      [ `${URL}/login` ],
    ],
  },

  { comment: `# login as admin user root`,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ '-X', 'POST', '-H', 'Content-Type: application/json',
	'-d', '@users/root-login.json', ],
      [ `${URL}/login` ],
    ],
    setEnv: { rootUserId: 'result/userId' },
  },

  { comment: `# create admin user admin1`,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ '-X', 'POST', '-H', 'Content-Type: application/json',
	'-d', '@users/admin1.json', ],
      [ URL ],
    ],
    setEnv: { admin1UserId: 'result/userId' },
  },

  { comment: `# logout current user root $[rootUserId]`,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ '-X', 'POST', `${URL}/$[userId]/logout` ],
    ],
  },

  { comment: `
      # We are currently logged out.
      # In addition to initial users root and user0, we have created 
      # admin1 and user2
    `,
  },

  { comment: `# now we can login as admin user admin1`,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ '-X', 'POST', '-H', 'Content-Type: application/json',
	'-d', '@users/admin1-login.json', ],
      [ `${URL}/login` ],
    ],
    setEnv: { admin1UserId: 'result/userId' },
  },

  { comment: `
      # since we are an admin user, we can access user2 
      # using userId $[user2UserId]
    `,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ `${URL}/$[user2UserId]` ],
    ],
  },
  
  
  { comment: `
      # since we are an admin user, we can even access root
      # using userId $[rootUserId]
    `,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ `${URL}/$[rootUserId]` ],
    ],
  },
  
  { comment: `
      # since we are an admin user, we can patch user2 
      # changing its lastName
    `,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ '-X', 'PATCH', '-H', 'Content-Type: application/json',
	'-d', '{"lastName":"changed"}' ],
      [ `${URL}/$[user2UserId]` ],
    ],
  },
  
  
  { comment: `# since we are an admin user, we can even delete user2`,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ '-X', 'DELETE', `${URL}/$[user2UserId]` ],
    ],
  },
  
  { comment: `
      # we can no longer access deleted user user2 by its 
      # userId $[user2UserId]
    `,
    command: CURL,
    args: [
      `-s -k -D - -b ${COOKIE_JAR} -c ${COOKIE_JAR}`.split(/\s+/),
      [ `${URL}/$[user2UserId]` ],
    ],
  },
  
  
  
];
