import { GradeTypes, makeLogLinesSuite } from 'gradescope-lib';

import Path from 'path';

const PRJ_ID = process.env['PRJ_ID'];
const SOL_DIR = `${PRJ_ID}-sol`;

const CODE_FILE = `${PRJ_ID}-sol.ts`;
const TEST_FILE = `${PRJ_ID}-tests.ts`;

const SUITE_OPTS: GradeTypes.TestSuiteOpts = {
  abortOnFail: false,
  visibility: 'visible',
  name: 'Run Individual Tests',
  timeoutMillis: 10_000,
  max_score: 0,
};

// cwd = /autograder/submission which is owned by student
// ./tmp exists

function makeTestSuite() {
  const srcDir0 = process.env.SRC;
  console.assert(srcDir0, 'no $SRC env var');
  const srcDir = srcDir0!;
  const testsPath = Path.join(srcDir!, 'grading-tests');
  const cmd = `
    cp ${SOL_DIR}/${CODE_FILE} tmp ;
    cp ${testsPath}/${TEST_FILE} tmp ; 
    cd tmp ;
    chmod 755 ${TEST_FILE} ;
    ./${TEST_FILE} -v 2>&1 ;
  `;
  //console.log('*** command =', cmd);
  const opts = {
    matchRe: /^\s+(ok|fail):/,
    nameRe: /^\s+(?:ok|fail):\s*(.+)/,
    okRe: /^\s+ok:/i,
    ...SUITE_OPTS,
  };
  return makeLogLinesSuite(cmd, opts);
}

const TEST_SUITE = makeTestSuite();

export default TEST_SUITE;



  



  


  
