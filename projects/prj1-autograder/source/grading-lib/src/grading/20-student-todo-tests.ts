import { GradeTypes, makeNodeTestSuite } from 'gradescope-lib';

// cwd = prj1-sol directory in student submit directory


const SUITE_OPTS = {
  abortOnFail: false,
  visibility: 'visible' as GradeTypes.Visibility,
  name: 'Student TODO Tests',
  timeoutMillis: 10_000,
  max_score: 0,
  testPatterns: [
    'created room can be retrieved',
    'cannot retrieve room with bad id',
    'cannot insert room with duplicate',
  ],
};

function makeTestSuite() {
  const projectBaseDir = '.';
  const testPath = 'dist/test/tst-chat.js';
  return makeNodeTestSuite(projectBaseDir, testPath, SUITE_OPTS);
}

const TEST_SUITE = makeTestSuite();

export default TEST_SUITE;



  



  


  
