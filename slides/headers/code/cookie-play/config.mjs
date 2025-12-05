const CERT_BASE = `${process.env.HOME}/tmp/localhost-certs`;

export default {

  /** name of cookie which will be played with */
  cookieName: 'cookie-play',

  /** serve GET path/index.html and POST path/set-cookie for each
   *  path in basePaths.
   */
  basePaths: [ '/', '/cookies', '/cookies/play', ],

  /** main server port */
  port: 2344,

  /** hosts to run auxiliary servers on (alias localhost) */
  hosts: [ 'local1.yoogle.com', 'local2.yoogle.com' ],

  /** parameters for auxiliary http servers */
  http: {
    /** run server on these paths */
    ports: [ 2345, 2346, ],
  },


  /** parameters for auxiliary https servers */
  https: {
    /** run server on these paths */
    ports: [ 3456, 3457, ],
    /** path to certificate */
    certPath: `${CERT_BASE}/localhost.crt`,

    /** path to private key */
    keyPath: `${CERT_BASE}/localhost.key`,
  },
  

};
