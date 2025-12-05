const CURL = 'curl';

const URL = 'https://localhost:2345';
const COOKIE_JAR = 'cookie-jar';

export default [
  { comment: `
      # Assume server started earlier with chat-data preloaded using command:
      # ./dist/index.js config.mjs data/chat-data.json 
    `,
  },

  { comment: `
      # show contents of data/chat-data.json file which was loaded
      # into server on startup.
    `,
    command: 'cat',
    args: [ [ 'data/chat-data.json' ] ],
    fakeJson: false,
  },

  { comment: `
      # get user with chatName "joe"
      #
      # curl options:
      #  -s:  silent, avoids progress indicators
      #  -k:  accept self-signed certificates
      #  -D /dev/stderr: print response headers on stderr
      #  -H HEADER: send HTTP request header HEADER
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/api/users?chatName=joe` ],
    ],
    setEnv: { userId: 'result/id' },
  },

  { comment: `
      # get user with with id $[userId] from previous result
      #
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/api/users/$[userId]` ],
    ],
  },

  { comment: `
      # get room with roomName "typescript"
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/api/chat-rooms?roomName=typescript` ],
    ],
    setEnv: { roomId: 'result/id' },
  },

  { comment: `
      # get room with with id $[roomId] from previous result
      #
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/api/chat-rooms/$[roomId]` ],
    ],
  },

  { comment: `
      # add chat-msg for user with chatName joe in roomName "typescript"
      #
      # curl options:
      #  -d @PATH: sends contents of @PATH as request body
      #  -H HEADER: send HTTP request header HEADER
    `,
    command: CURL,
    args: [
      `-s -k -X POST -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json',
       '-d', '@data/msg-joe-typescript-1.json',
      ],
      [ `${URL}/api/chat-msgs` ],
    ],
  },

  { comment: `
      # update first and last name of user joe having id $[userId]
    `,
    command: CURL,
    args: [
      `-s -k -X PATCH -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json',
       '-d', '{"firstName": "Joe", "lastName": "Doe"}',
      ],
      [ `${URL}/api/users/$[userId]` ],
    ],
  },

  { comment: `
      # add user bill from @data/user-bill.json
    `,
    command: CURL,
    args: [
      `-s -k -X POST -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json',
       '-d', '@data/user-bill.json',
      ],
      [ `${URL}/api/users` ],
    ],
  },

  { comment: `
      # add room js from @data/room-js.json
    `,
    command: CURL,
    args: [
      `-s -k -X POST -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json',
       '-d', '@data/room-js.json',
      ],
      [ `${URL}/api/chat-rooms` ],
    ],
  },

  { comment: `
      # add chat-msg for user with chatName bill in roomName "js"
    `,
    command: CURL,
    args: [
      `-s -k -X POST -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json',
       '-d', '@data/msg-bill-js-1.json',
      ],
      [ `${URL}/api/chat-msgs` ],
    ],
  },

  
  { comment: `
      # add chat-msg for user with chatName joe in roomName "js"
    `,
    command: CURL,
    args: [
      `-s -k -X POST -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json',
       '-d', '@data/msg-joe-js-2.json',
      ],
      [ `${URL}/api/chat-msgs` ],
    ],
  },

  { comment: `
      # get chat-msgs for roomName "js"
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/api/chat-msgs/js` ],
    ],
  },

  { comment: `
      # get chat-msgs for roomName "typescript" (should have 5 + next link)
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/api/chat-msgs/typescript` ],
    ],
    setEnv: { nextHref: '_links/next/href' },
  },

  
  { comment: `
      # use next link from previous output (should have 1 + prev link)
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}$[nextHref]` ],
    ],
    setEnv: { prevHref: '_links/prev/href' },
  },

  { comment: `
      # use prec link from previous output (should again have 5 + next link)
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}$[prevHref]` ],
    ],
  },

  { comment: `
      # get chat-msgs for with offset 2 limit 2
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/api/chat-msgs/typescript?offset=2&limit=2` ],
    ],
    setEnv: { prevHref: '_links/prev/href' },
  },

  { comment: `
      # use next link from previous output (should have 1 + prev link)
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}$[nextHref]` ],
    ],
  },

  { comment: `
      # get chat-msgs for roomName "typescript" and chatName "joe"
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/api/chat-msgs/typescript?chatName=joe` ],
    ],
  },

  { comment: `  # *** ERRORS **** `, },

  { comment: `
      # Add user with duplicate chat-name
    `,
    command: CURL,
    args: [
      `-s -k -X POST -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json',
       '-d', '@data/user-bill.json',
      ],
      [ `${URL}/api/users` ],
    ],
  },

  { comment: `
      # Add user with missing chat-name
    `,
    command: CURL,
    args: [
      `-s -k -X POST -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json',
       '-d', '{ "email": "a@a.com", "firstName": "sue", "lastName": "yeh" }',
      ],
      [ `${URL}/api/users` ],
    ],
  },

  { comment: `
      # Add user with bad email
    `,
    command: CURL,
    args: [
      `-s -k -X POST -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json',
       '-d', `{ "email": "aa", "chatName": "x",
                "firstName": "sue", "lastName": "yeh" }`,
      ],
      [ `${URL}/api/users` ],
    ],
  },
 
  { comment: `
      # Add user with forbidden creation-time field
    `,
    command: CURL,
    args: [
      `-s -k -X POST -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json',
       '-d', `{ "email": "a@a.com", "chatName": "x", "creationTime": "2025",
                "firstName": "sue", "lastName": "yeh" }`,
      ],
      [ `${URL}/api/users` ],
    ],
  },
 
 { comment: `
      # add room with duplicate room-name
    `,
    command: CURL,
    args: [
      `-s -k -X POST -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json',
       '-d', '@data/room-js.json',
      ],
      [ `${URL}/api/chat-rooms` ],
    ],
  },
    
  { comment: `
      # add room with missing room-name
    `,
    command: CURL,
    args: [
      `-s -k -X POST -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json',
       '-d', '{"descr": "missing room-name"}',
      ],
      [ `${URL}/api/chat-rooms` ],
    ],
  },

  { comment: `
      # add room with forbidden id field
    `,
    command: CURL,
    args: [
      `-s -k -X POST -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json',
       '-d', '{"roomName": "id", "id": "1.23", "descr": "forbidden id"}',
      ],
      [ `${URL}/api/chat-rooms` ],
    ],
  },

  { comment: `
      # add chat-msg with missing msg
    `,
    command: CURL,
    args: [
      `-s -k -X POST -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json',
       '-d', '{ "chatName": "joe", "roomName": "js" }', 
      ],
      [ `${URL}/api/chat-msgs` ],
    ],
  },
    
  { comment: `
      # add chat-msg with unknown chat-name
    `,
    command: CURL,
    args: [
      `-s -k -X POST -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json',
       '-d', '{ "chatName": "joex", "roomName": "js", "msg": "hello" }', 
      ],
      [ `${URL}/api/chat-msgs` ],
    ],
  },
    
  { comment: `
      # add chat-msg with unknown room-name
    `,
    command: CURL,
    args: [
      `-s -k -X POST -D -`.split(/\s+/),
      ['-H', 'Content-Type: application/json',
       '-d', '{ "chatName": "joe", "roomName": "jsx", "msg": "hello" }', 
      ],
      [ `${URL}/api/chat-msgs` ],
    ],
  },

  
  { comment: `
      # get chat-msgs with bad offset
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/api/chat-msgs/js?offset=2x` ],
    ],
  },

  
  { comment: `
      # get chat-msgs with bad limit
    `,
    command: CURL,
    args: [
      `-s -k -D -`.split(/\s+/),
      [ `${URL}/api/chat-msgs/js?limit=2x` ],
    ],
  },

  
  
  
];
