const CURL = 'curl';

const URL = 'https://localhost:1234';
const COOKIE_JAR = 'cookie-jar';

export default [
  { comment: `
      # Assume server started earlier with many users preloaded using command:
      # ./dist/index.js config.mjs users/users.json 
    `,
  },

  { comment: `
      # show contents of users/users.json file which was loaded
      # into server on startup.
    `,
    command: 'cat',
    args: [ [ 'users/users.json' ] ],
    fakeJson: false,
  },

  { comment: `
      # search for user having email 'zerksis@example.com'
      #
      # curl options:
      #  -s:  silent, avoids progress indicators
      #  -k:  accept self-signed certificates
      #  -D /dev/stderr: print response headers on stderr
      #  -H HEADER: send HTTP request header HEADER
      #  -d @FILE: send HTTP request body from FILE (induces POST method)
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/users?email=zerksis@example.com` ],
    ],
    setEnv: { userId: 'result/0/id' },
  },

  { comment: `
      # Use userId '$[userId]' from previous result to directly access
      # same user without doing a search.
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/users/$[userId]` ],
    ],
  },

  { comment: `
      # Use invalid userId '$[userId]x' from to show result when accessing
      # a non-existent user.
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/users/$[userId]x` ],
    ],
  },

  { comment: `
      # search for users having lastName 'umrigar' (should return 2 users)
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/users?lastName=umrigar` ],
    ],
  },

  { comment: `
      # search for users having lastName 'user' (should return no users)
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/users?lastName=user` ],
    ],
  },

  { comment: `
      # show contents of users/user1.json file.
    `,
    command: 'cat',
    args: [ [ 'users/user1.json' ] ],
    fakeJson: false,
  },

  { comment: `
      # create user using data from users/user1.json
      #
      # curl options:
      #  -H HEADER: send HTTP request header HEADER
      #  -d @FILE: send HTTP request body from FILE (induces POST method)
    `,
    command: CURL,
    args: [
      `-s -k -X POST -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json', '-d', '@users/user1.json', ],
      [ `${URL}/users` ],
    ],
  },
  
  { comment: `
      # search again for users having lastName 'user' 
      # (should return newly added user)
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/users?lastName=user` ],
    ],
    setEnv: { userId: 'result/0/id' },
  },

  { comment: `
      # Use userId '$[userId]' from previous result to directly access
      # same user without doing a search.
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/users/$[userId]` ],
    ],
  },

  { comment: `
      # attempt to add user using data from users/user1.json once again
      # (expect attempt to fail with a CONFLICT error)
      #
      # curl options:
      #  -H HEADER: send HTTP request header HEADER
      #  -d @FILE: send HTTP request body from FILE (induces POST method)
    `,
    command: CURL,
    args: [
      `-s -k -X POST -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json', '-d', '@users/user1.json', ],
      [ `${URL}/users` ],
    ],
  },
  
  { comment: `
      # change last name of user with userId '$[userId] from 
      # 'user' to 'User'.
      #
      # curl options:
      #  -d DATA: send HTTP request body DATA
    `,
    command: CURL,
    args: [
      `-s -k -X PATCH -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json', '-d', '{"lastName": "User"}', ],
      [ `${URL}/users/$[userId]` ],
    ],
  },
  
  { comment: `
      # Retrieve user with userId '$[userId]' again to verify change
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/users/$[userId]` ],
    ],
  },

  { comment: `
      # Delete user with userId '$[userId]'
    `,
    command: CURL,
    args: [
      `-s -k -X DELETE -D -`.split(/\s+/),
      [ `${URL}/users/$[userId]` ],
    ],
  },

  { comment: `
      # Retrieve user with userId '$[userId]' again; expect NOT_FOUND
      # (database should be back to what is was when server started).
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/users/$[userId]` ],
    ],
  },

  { comment: `
      # Retrieve all users having lastName 'smith'
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/users?lastName=smith&limit=999999` ],
    ],
  },

  { comment: `
      # Retrieve first page of users having lastName 'smith'
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/users?lastName=smith` ],
    ],
    setEnv: { next1: '_links/next/href' },
  },

  { comment: `
      # use next link '$[next1]'
      # from previous command to retrieve next page of results
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}$[next1]` ],
    ],
    setEnv: { prev1: '_links/prev/href' },
  },

  { comment: `
      # use prev link '$[prev1]'
      # from previous command to retrieve previous page of results
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}$[prev1]` ],
    ],
  },
  
  { comment: `
      # Retrieve intermediate page of users having lastName 'smith'
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/users?lastName=smith&offset=2&limit=2` ],
    ],
    setEnv: { next1: '_links/next/href' },
  },

  { comment: `
      #### Various errors ####
    `,
  },

  { comment: `
      # show contents of users/missing-required.json file.
    `,
    command: 'cat',
    args: [ [ 'users/missing-required.json' ] ],
    fakeJson: false,
  },

  { comment: `
      # attempt to create user using data from users/missing-required.json
      # (expect BAD_REQUEST)
    `,
    command: CURL,
    args: [
      `-s -k -X POST -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json',
       '-d', '@users/missing-required.json', ],
      [ `${URL}/users` ],
    ],
  },
  
  { comment: `
      # show contents of users/weak-pw.json file.
    `,
    command: 'cat',
    args: [ [ 'users/weak-pw.json' ] ],
    fakeJson: false,
  },

  { comment: `
      # attempt to create user using data from users/weak-pw.json
      # (expect BAD_REQUEST)
    `,
    command: CURL,
    args: [
      `-s -k -X POST -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json',
       '-d', '@users/weak-pw.json', ],
      [ `${URL}/users` ],
    ],
  },
  
  { comment: `
      # attempt to create user using json with syntax error
      # (expect BAD_REQUEST)
    `,
    command: CURL,
    args: [
      `-s -k -X POST -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json',
       '-d', '{"email":}', ],
      [ `${URL}/users` ],
    ],
  },
  
  
];
